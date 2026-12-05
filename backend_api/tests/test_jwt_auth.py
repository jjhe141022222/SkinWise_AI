from datetime import datetime, timedelta, timezone
import jwt

from app.core.config import get_settings
from app.core.security import create_access_token, decode_access_token


def _register_and_login(client, email: str):
    r_reg = client.post(
        "/api/v1/auth/register",
        json={"email": email, "password": "StrongPass!2026", "full_name": "JWT Test User"},
    )
    assert r_reg.status_code == 201
    r_login = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "StrongPass!2026"},
    )
    assert r_login.status_code == 200
    return r_login.json()


def test_jwt_issuance_claims_and_immediate_verification():
    token = create_access_token(subject="user-123", role="USER")
    payload = decode_access_token(token)
    assert payload["sub"] == "user-123"
    assert payload["role"] == "USER"
    assert payload["type"] == "access"
    assert isinstance(payload["iat"], int)
    assert isinstance(payload["exp"], int)
    assert payload["exp"] > payload["iat"]


def test_auth_me_accepts_valid_bearer_and_rejects_invalid_tokens(client):
    tokens = _register_and_login(client, "jwt_valid@example.com")
    access_token = tokens["access_token"]
    refresh_token = tokens["refresh_token"]

    # 1. Valid access token accepted by /auth/me (including case-insensitive Bearer scheme)
    r_me = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {access_token}"})
    assert r_me.status_code == 200
    assert r_me.json()["email"] == "jwt_valid@example.com"

    r_me_lower = client.get("/api/v1/auth/me", headers={"Authorization": f"bearer {access_token}"})
    assert r_me_lower.status_code == 200

    # 2. Refresh token rejected when used as access token
    r_ref_as_acc = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {refresh_token}"})
    assert r_ref_as_acc.status_code == 401

    settings = get_settings()
    wrong_type_jwt = jwt.encode(
        {
            "sub": r_me.json()["id"],
            "role": "USER",
            "type": "refresh",
            "iat": int(datetime.now(timezone.utc).timestamp()),
            "exp": int((datetime.now(timezone.utc) + timedelta(minutes=15)).timestamp()),
        },
        settings.SECRET_KEY,
        algorithm="HS256",
    )
    r_wrong_type = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {wrong_type_jwt}"})
    assert r_wrong_type.status_code == 401

    # 3. Expired token rejected
    past = datetime.now(timezone.utc) - timedelta(minutes=5)
    expired_jwt = jwt.encode(
        {
            "sub": r_me.json()["id"],
            "role": "USER",
            "type": "access",
            "iat": int((past - timedelta(minutes=15)).timestamp()),
            "exp": int(past.timestamp()),
        },
        settings.SECRET_KEY,
        algorithm="HS256",
    )
    r_exp = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {expired_jwt}"})
    assert r_exp.status_code == 401
    assert r_exp.json()["detail"]["message"] == "Access token expired"

    # 4. Invalid signature rejected
    bad_sig_jwt = jwt.encode(
        {
            "sub": r_me.json()["id"],
            "role": "USER",
            "type": "access",
            "iat": int(datetime.now(timezone.utc).timestamp()),
            "exp": int((datetime.now(timezone.utc) + timedelta(minutes=15)).timestamp()),
        },
        "wrong-secret-key-not-matching-server-config",
        algorithm="HS256",
    )
    r_bad_sig = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {bad_sig_jwt}"})
    assert r_bad_sig.status_code == 401
    assert r_bad_sig.json()["detail"]["message"] == "Invalid access token"


def test_cross_user_token_cannot_access_other_user_data(client):
    tok_a = _register_and_login(client, "jwt_owner_a@example.com")["access_token"]
    tok_b = _register_and_login(client, "jwt_owner_b@example.com")["access_token"]

    r_rt = client.post(
        "/api/v1/routines",
        headers={"Authorization": f"Bearer {tok_a}"},
        json={"name": "Owner A Private Routine", "time_of_day": "AM"},
    )
    assert r_rt.status_code == 201
    rt_id = r_rt.json()["id"]

    r_idor = client.get(
        f"/api/v1/routines/{rt_id}",
        headers={"Authorization": f"Bearer {tok_b}"},
    )
    assert r_idor.status_code == 403
