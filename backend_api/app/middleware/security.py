import ipaddress
import time
from collections import defaultdict, deque
from typing import Deque, Dict

from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.datastructures import Headers, MutableHeaders
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.core.config import get_settings

_NO_STORE_PREFIXES = (
    "/auth/",
    "/users/me",
    "/profiles/me",
    "/skin-assessment",
    "/skin-analysis",
    "/scans",
)


def _ip_in_trusted_proxies(ip_str: str, trusted: list[str]) -> bool:
    if not ip_str or not trusted:
        return False
    try:
        addr = ipaddress.ip_address(ip_str)
    except ValueError:
        return ip_str in trusted
    for entry in trusted:
        try:
            if "/" in entry:
                if addr in ipaddress.ip_network(entry, strict=False):
                    return True
            elif addr == ipaddress.ip_address(entry):
                return True
        except ValueError:
            if ip_str == entry:
                return True
    return False


def _extract_ip_parts(direct_ip: str, xff: str) -> str:
    trusted = get_settings().trusted_proxies
    if not trusted or not _ip_in_trusted_proxies(direct_ip, trusted):
        return direct_ip
    if not xff:
        return direct_ip
    hops = [h.strip() for h in xff.split(",") if h.strip()]
    for hop in reversed(hops):
        if not _ip_in_trusted_proxies(hop, trusted):
            return hop
    return hops[0] if hops else direct_ip


def extract_client_ip(request: Request) -> str:
    """Resolve client IP safely, trusting X-Forwarded-For only from configured proxies."""
    direct_ip = request.client.host if request.client else "unknown"
    return _extract_ip_parts(direct_ip, request.headers.get("x-forwarded-for", ""))


class SecurityHeadersMiddleware:
    """Pure ASGI security-headers middleware (avoids BaseHTTPMiddleware stream overhead)."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        settings = get_settings()
        path = scope.get("path", "")

        async def send_with_headers(message: Message) -> None:
            if message["type"] == "http.response.start":
                headers = MutableHeaders(scope=message)
                headers["X-Content-Type-Options"] = "nosniff"
                headers["X-Frame-Options"] = "DENY"
                headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
                headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"

                if path.startswith("/api/"):
                    if not path.endswith("/docs") and not path.endswith("/openapi.json"):
                        headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
                else:
                    headers["Content-Security-Policy"] = (
                        "default-src 'self'; "
                        "script-src 'self' 'unsafe-inline'; "
                        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
                        "img-src 'self' data: blob:; "
                        "font-src 'self' data: https://fonts.gstatic.com; "
                        "connect-src 'self'; "
                        "frame-ancestors 'none'"
                    )

                if settings.is_production:
                    headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"

                if any(prefix in path for prefix in _NO_STORE_PREFIXES):
                    headers["Cache-Control"] = "no-store"
                elif path.startswith("/assets/"):
                    headers["Cache-Control"] = "public, max-age=31536000, immutable"

            await send(message)

        await self.app(scope, receive, send_with_headers)


class RequestSizeLimitMiddleware:
    """Pure ASGI request size guard."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        max_bytes = get_settings().MAX_REQUEST_BYTES
        content_len = Headers(scope=scope).get("content-length")
        if content_len:
            try:
                if int(content_len) > max_bytes:
                    resp = JSONResponse(
                        status_code=413,
                        content={"detail": {"code": "PAYLOAD_TOO_LARGE", "message": "Request body exceeds allowed size limit."}},
                    )
                    await resp(scope, receive, send)
                    return
            except ValueError:
                pass
        await self.app(scope, receive, send)


class RateLimiterMiddleware:
    """Pure ASGI sliding-window rate limiter with trusted-proxy IP resolution."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app
        self._hits: Dict[str, Deque[float]] = defaultdict(deque)
        self._last_prune: float = 0.0

    def reset(self) -> None:
        self._hits.clear()

    def _prune_stale(self, now: float) -> None:
        if now - self._last_prune < 60.0 and len(self._hits) < 2048:
            return
        stale_keys = [k for k, dq in self._hits.items() if not dq or now - dq[-1] > 60.0]
        for k in stale_keys:
            del self._hits[k]
        self._last_prune = now

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        settings = get_settings()
        path = scope.get("path", "")
        is_auth = "/auth/" in path
        limit = settings.AUTH_RATE_LIMIT_PER_MINUTE if is_auth else settings.RATE_LIMIT_PER_MINUTE
        bucket_scope = "auth" if is_auth else "api"

        client = scope.get("client")
        direct_ip = client[0] if client else "unknown"
        xff = Headers(scope=scope).get("x-forwarded-for", "")
        client_ip = _extract_ip_parts(direct_ip, xff)
        key = f"{bucket_scope}:{client_ip}"

        now = time.monotonic()
        self._prune_stale(now)
        bucket = self._hits[key]
        while bucket and now - bucket[0] > 60.0:
            bucket.popleft()
        if len(bucket) >= limit:
            resp = JSONResponse(
                status_code=429,
                content={"detail": {"code": "RATE_LIMITED", "message": "Rate limit exceeded. Retry shortly."}},
            )
            await resp(scope, receive, send)
            return
        bucket.append(now)
        await self.app(scope, receive, send)
