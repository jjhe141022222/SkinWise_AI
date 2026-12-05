import io
import logging
import os
from starlette.requests import Request

from app.core.config import get_settings
from app.core.logging import SensitiveDataFilter
from app.middleware.security import extract_client_ip
from app.services.ocr.preprocessing import resolve_private_storage_path


def _make_jpeg_bytes() -> bytes:
    import numpy as np
    import cv2

    img = np.full((64, 64, 3), 200, dtype=np.uint8)
    ok, buf = cv2.imencode(".jpg", img)
    assert ok
    return buf.tobytes()


def test_refresh_token_reuse_revokes_token_family(client):
    reg = client.post(
        "/api/v1/auth/register",
        json={"email": "reuse@example.com", "password": "StrongPass123!", "full_name": "Reuse User"},
    )
    assert reg.status_code == 201

    login = client.post(
        "/api/v1/auth/login",
        json={"email": "reuse@example.com", "password": "StrongPass123!"},
    )
    assert login.status_code == 200
    rt1 = login.json()["refresh_token"]

    rot = client.post("/api/v1/auth/refresh", json={"refresh_token": rt1})
    assert rot.status_code == 200
    rt2 = rot.json()["refresh_token"]
    assert rt2 != rt1

    # Attacker replays rt1 -> triggers reuse detection and revokes rt2 as well
    replay = client.post("/api/v1/auth/refresh", json={"refresh_token": rt1})
    assert replay.status_code == 401

    after = client.post("/api/v1/auth/refresh", json={"refresh_token": rt2})
    assert after.status_code == 401


def test_password_strength_enforced_on_register(client):
    weak = client.post(
        "/api/v1/auth/register",
        json={"email": "digitsonly@example.com", "password": "12345678", "full_name": "Digits Only"},
    )
    assert weak.status_code == 422


def test_account_deletion_removes_user_tokens_and_private_files(client):
    client.post(
        "/api/v1/auth/register",
        json={"email": "delete_me@example.com", "password": "StrongPass123!", "full_name": "Delete User"},
    )
    login = client.post(
        "/api/v1/auth/login",
        json={"email": "delete_me@example.com", "password": "StrongPass123!"},
    ).json()
    headers = {"Authorization": f"Bearer {login['access_token']}"}

    # Create assessment + upload private image
    assess = client.post("/api/v1/skin-assessment", headers=headers, json={"selected_skin_type": "Normal"})
    assert assess.status_code == 201
    aid = assess.json()["assessment_id"]

    up = client.post(
        f"/api/v1/skin-assessment/{aid}/images",
        headers=headers,
        data={"view_angle": "front", "consent_given": "true"},
        files={"file": ("face.jpg", io.BytesIO(_make_jpeg_bytes()), "image/jpeg")},
    )
    assert up.status_code == 201

    deleted = client.delete("/api/v1/users/me", headers=headers)
    assert deleted.status_code == 200
    assert deleted.json()["status"] == "account_deleted"
    assert deleted.json()["deleted_files"] >= 1

    # Token and refresh token no longer grant access
    assert client.get("/api/v1/users/me", headers=headers).status_code == 401
    assert client.post("/api/v1/auth/refresh", json={"refresh_token": login["refresh_token"]}).status_code == 401


def test_security_headers_present_and_no_store_on_auth(client):
    res = client.get("/api/v1/health")
    assert res.headers.get("X-Content-Type-Options") == "nosniff"
    assert res.headers.get("X-Frame-Options") == "DENY"
    assert res.headers.get("Referrer-Policy") == "strict-origin-when-cross-origin"
    assert "camera=()" in (res.headers.get("Permissions-Policy") or "")
    assert "frame-ancestors 'none'" in (res.headers.get("Content-Security-Policy") or "")

    unauth = client.get("/api/v1/auth/me")
    assert unauth.headers.get("Cache-Control") == "no-store"


def test_trusted_proxy_ip_extraction(monkeypatch):
    def _build_req(client_host: str, xff: str) -> Request:
        scope = {
            "type": "http",
            "method": "GET",
            "path": "/api/v1/health",
            "headers": [(b"x-forwarded-for", xff.encode("utf-8"))],
            "client": (client_host, 12345),
        }
        return Request(scope)

    settings = get_settings()
    monkeypatch.setattr(settings, "TRUSTED_PROXIES", "")
    assert extract_client_ip(_build_req("203.0.113.5", "198.51.100.99")) == "203.0.113.5"

    monkeypatch.setattr(settings, "TRUSTED_PROXIES", "127.0.0.1")
    assert extract_client_ip(_build_req("127.0.0.1", "198.51.100.99, 127.0.0.1")) == "198.51.100.99"


def test_private_storage_containment_blocks_traversal():
    assert resolve_private_storage_path("/etc/passwd") is None
    assert resolve_private_storage_path("../../outside.jpg") is None
    inside = os.path.join(get_settings().PRIVATE_STORAGE_DIR, "skin_analyses", "u1", "photo.jpg")
    assert resolve_private_storage_path(inside) is not None


def test_sensitive_log_filter_redacts_secrets():
    f = SensitiveDataFilter()
    rec = logging.LogRecord(
        name="skinwise_api",
        level=logging.WARNING,
        pathname=__file__,
        lineno=1,
        msg="Auth header Bearer eyJhbGciOiJIUzI1NiJ9.abc.xyz failed for ?key=AIzaSySecretKey123 and password=%s",
        args=("MySecretPass!",),
        exc_info=None,
    )
    assert f.filter(rec) is True
    assert "eyJhbGciOiJIUzI1NiJ9" not in rec.msg
    assert "AIzaSySecretKey123" not in rec.msg
    assert "MySecretPass!" not in rec.msg
    assert "[REDACTED]" in rec.msg


def test_unified_spa_serving_and_api_404_isolation(client):
    home = client.get("/")
    assert home.status_code == 200
    assert "text/html" in (home.headers.get("content-type") or "")
    assert "default-src 'self'" in (home.headers.get("Content-Security-Policy") or "")

    deep = client.get("/skin-profile")
    assert deep.status_code == 200
    assert "text/html" in (deep.headers.get("content-type") or "")

    api_missing = client.get("/api/v1/nonexistent-endpoint")
    assert api_missing.status_code == 404
