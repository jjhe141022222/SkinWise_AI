import ipaddress
import time
from collections import defaultdict, deque
from typing import Deque, Dict

from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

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


def extract_client_ip(request: Request) -> str:
    """Resolve client IP safely, trusting X-Forwarded-For only from configured proxies."""
    direct_ip = request.client.host if request.client else "unknown"
    trusted = get_settings().trusted_proxies
    if not trusted or not _ip_in_trusted_proxies(direct_ip, trusted):
        return direct_ip

    xff = request.headers.get("x-forwarded-for", "")
    if not xff:
        return direct_ip
    hops = [h.strip() for h in xff.split(",") if h.strip()]
    for hop in reversed(hops):
        if not _ip_in_trusted_proxies(hop, trusted):
            return hop
    return hops[0] if hops else direct_ip


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        settings = get_settings()
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"

        path = request.url.path
        if path.startswith("/api/"):
            if not path.endswith("/docs") and not path.endswith("/openapi.json"):
                response.headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
        else:
            response.headers["Content-Security-Policy"] = (
                "default-src 'self'; "
                "script-src 'self' 'unsafe-inline'; "
                "style-src 'self' 'unsafe-inline'; "
                "img-src 'self' data: blob:; "
                "font-src 'self' data:; "
                "connect-src 'self'; "
                "frame-ancestors 'none'"
            )
        if settings.is_production:
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        if any(prefix in path for prefix in _NO_STORE_PREFIXES):
            response.headers["Cache-Control"] = "no-store"
        return response


class RequestSizeLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        max_bytes = get_settings().MAX_REQUEST_BYTES
        content_len = request.headers.get("content-length")
        if content_len:
            try:
                if int(content_len) > max_bytes:
                    return JSONResponse(
                        status_code=413,
                        content={"detail": {"code": "PAYLOAD_TOO_LARGE", "message": "Request body exceeds allowed size limit."}},
                    )
            except ValueError:
                pass
        return await call_next(request)


class RateLimiterMiddleware(BaseHTTPMiddleware):
    def __init__(self, app):
        super().__init__(app)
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

    async def dispatch(self, request: Request, call_next):
        settings = get_settings()
        is_auth = "/auth/" in request.url.path
        limit = settings.AUTH_RATE_LIMIT_PER_MINUTE if is_auth else settings.RATE_LIMIT_PER_MINUTE
        bucket_scope = "auth" if is_auth else "api"
        client_ip = extract_client_ip(request)
        key = f"{bucket_scope}:{client_ip}"

        now = time.monotonic()
        self._prune_stale(now)
        bucket = self._hits[key]
        while bucket and now - bucket[0] > 60.0:
            bucket.popleft()
        if len(bucket) >= limit:
            return JSONResponse(
                status_code=429,
                content={"detail": {"code": "RATE_LIMITED", "message": "Rate limit exceeded. Retry shortly."}},
            )
        bucket.append(now)
        return await call_next(request)
