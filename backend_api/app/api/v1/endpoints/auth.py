from datetime import datetime, timedelta, timezone
from typing import Optional
from fastapi import APIRouter, Body, Depends, Request, Response, status
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.dependencies import get_current_user
from app.core.exceptions import conflict_error, unauthorized_error
from app.core.security import (
    create_access_token,
    generate_refresh_token,
    hash_password,
    hash_token,
    verify_password,
)
from app.db.session import get_db
from app.models.tables import PasswordResetToken, RefreshToken, User, UserProfile
from app.schemas.schemas import (
    PasswordResetConfirmRequest,
    PasswordResetRequest,
    RefreshTokenRequest,
    TokenResponse,
    UserLoginRequest,
    UserRegisterRequest,
    UserResponse,
)

router = APIRouter(prefix="/auth", tags=["auth"])
REFRESH_COOKIE_NAME = "skinwise_refresh_token"
REFRESH_COOKIE_PATH = "/api/v1/auth"


def _cookie_security_params(request: Optional[Request]) -> tuple[bool, str]:
    settings = get_settings()
    req_https = bool(
        request
        and (
            request.url.scheme == "https"
            or request.headers.get("x-forwarded-proto", "").lower() == "https"
        )
    )
    is_https = req_https or settings.is_production
    # SameSite=None is strictly reserved for HTTPS production cross-origin (e.g. Vercel -> FastAPI)
    samesite = "none" if (settings.is_production and is_https) else "lax"
    return is_https, samesite


def _set_refresh_cookie(response: Response, request: Request, raw_refresh: str) -> None:
    settings = get_settings()
    is_https, samesite = _cookie_security_params(request)
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=raw_refresh,
        httponly=True,
        secure=is_https,
        samesite=samesite,
        path=REFRESH_COOKIE_PATH,
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 86400,
    )


def _clear_refresh_cookie(response: Response, request: Optional[Request] = None) -> None:
    is_https, samesite = _cookie_security_params(request)
    response.delete_cookie(
        key=REFRESH_COOKIE_NAME,
        path=REFRESH_COOKIE_PATH,
        secure=is_https,
        samesite=samesite,
    )


def _issue_tokens(db: Session, user: User) -> TokenResponse:
    settings = get_settings()
    access = create_access_token(subject=user.id, role=user.role)
    raw_refresh = generate_refresh_token()
    db.add(
        RefreshToken(
            user_id=user.id,
            token_hash=hash_token(raw_refresh),
            expires_at=datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
        )
    )
    db.commit()
    return TokenResponse(
        access_token=access,
        refresh_token=raw_refresh,
        expires_in_seconds=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(payload: UserRegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email.lower()).first()
    if existing:
        raise conflict_error("Email is already registered")
    user = User(
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
        full_name=payload.full_name.strip(),
        role="USER",
    )
    db.add(user)
    db.flush()
    db.add(UserProfile(user_id=user.id))
    db.commit()
    db.refresh(user)
    return user


@router.post("/login", response_model=TokenResponse)
def login(
    payload: UserLoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise unauthorized_error("Invalid email or password")
    if not user.is_active:
        raise unauthorized_error("Account is inactive")
    tokens = _issue_tokens(db, user)
    _set_refresh_cookie(response, request, tokens.refresh_token)
    return tokens


@router.post("/refresh", response_model=TokenResponse)
def refresh_access_token(
    request: Request,
    response: Response,
    payload: Optional[RefreshTokenRequest] = Body(default=None),
    db: Session = Depends(get_db),
):
    raw_refresh = (
        payload.refresh_token
        if payload and payload.refresh_token
        else request.cookies.get(REFRESH_COOKIE_NAME)
    )
    if not raw_refresh or len(raw_refresh) < 10:
        _clear_refresh_cookie(response, request)
        raise unauthorized_error("Refresh token is missing or invalid")
    hashed = hash_token(raw_refresh)
    rt = db.query(RefreshToken).filter(RefreshToken.token_hash == hashed).first()
    now = datetime.now(timezone.utc)
    if not rt:
        _clear_refresh_cookie(response, request)
        raise unauthorized_error("Refresh token is invalid or revoked")
    if rt.revoked_at is not None:
        # Refresh-token reuse detection: revoke the entire active token family for this user.
        db.query(RefreshToken).filter(
            RefreshToken.user_id == rt.user_id,
            RefreshToken.revoked_at.is_(None),
        ).update({"revoked_at": now}, synchronize_session=False)
        db.commit()
        _clear_refresh_cookie(response, request)
        raise unauthorized_error("Refresh token reuse detected; session revoked")
    exp = rt.expires_at if rt.expires_at.tzinfo else rt.expires_at.replace(tzinfo=timezone.utc)
    if exp < now:
        _clear_refresh_cookie(response, request)
        raise unauthorized_error("Refresh token expired")

    user = db.query(User).filter(User.id == rt.user_id, User.is_active.is_(True)).first()
    if not user:
        _clear_refresh_cookie(response, request)
        raise unauthorized_error("User inactive or not found")

    rt.revoked_at = now
    db.add(rt)
    tokens = _issue_tokens(db, user)
    _set_refresh_cookie(response, request, tokens.refresh_token)
    return tokens


@router.post("/logout")
def logout(
    request: Request,
    response: Response,
    payload: Optional[RefreshTokenRequest] = Body(default=None),
    db: Session = Depends(get_db),
):
    raw_refresh = (
        payload.refresh_token
        if payload and payload.refresh_token
        else request.cookies.get(REFRESH_COOKIE_NAME)
    )
    if raw_refresh:
        hashed = hash_token(raw_refresh)
        rt = db.query(RefreshToken).filter(RefreshToken.token_hash == hashed).first()
        if rt and rt.revoked_at is None:
            rt.revoked_at = datetime.now(timezone.utc)
            db.commit()
    _clear_refresh_cookie(response, request)
    return {"status": "logged_out"}


@router.post("/password-reset/request")
def request_password_reset(payload: PasswordResetRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    if user:
        raw_reset = generate_refresh_token()
        db.add(
            PasswordResetToken(
                user_id=user.id,
                token_hash=hash_token(raw_reset),
                expires_at=datetime.now(timezone.utc) + timedelta(hours=1),
            )
        )
        db.commit()
    return {"status": "ok", "message": "If the email exists, a reset flow has been initiated."}


@router.post("/password-reset/confirm")
def confirm_password_reset(payload: PasswordResetConfirmRequest, db: Session = Depends(get_db)):
    hashed = hash_token(payload.reset_token)
    prt = db.query(PasswordResetToken).filter(PasswordResetToken.token_hash == hashed).first()
    now = datetime.now(timezone.utc)
    if not prt or prt.used_at is not None:
        raise unauthorized_error("Invalid or used reset token")
    exp = prt.expires_at if prt.expires_at.tzinfo else prt.expires_at.replace(tzinfo=timezone.utc)
    if exp < now:
        raise unauthorized_error("Reset token expired")

    user = db.query(User).filter(User.id == prt.user_id).first()
    if not user:
        raise unauthorized_error("User not found")
    user.password_hash = hash_password(payload.new_password)
    prt.used_at = now
    db.query(RefreshToken).filter(
        RefreshToken.user_id == user.id,
        RefreshToken.revoked_at.is_(None),
    ).update({"revoked_at": now}, synchronize_session=False)
    db.commit()
    return {"status": "password_updated"}


@router.get("/me", response_model=UserResponse)
def auth_me(current_user: User = Depends(get_current_user)):
    return current_user


@router.get("/status")
def auth_status(current_user: User = Depends(get_current_user)):
    return {"authenticated": True, "user_id": current_user.id, "role": current_user.role}
