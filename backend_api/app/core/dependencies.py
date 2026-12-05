import logging
from typing import Optional

import jwt
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.exceptions import forbidden_error, unauthorized_error
from app.core.security import decode_access_token
from app.db.session import get_db
from app.models.tables import User

logger = logging.getLogger("skinwise_api")
_bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(_bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if not credentials or credentials.scheme.lower() != "bearer":
        raise unauthorized_error("Missing or invalid Bearer token")
    token = credentials.credentials.strip()
    if not token:
        raise unauthorized_error("Missing or invalid Bearer token")

    try:
        payload = decode_access_token(token)
    except jwt.ExpiredSignatureError:
        logger.warning("JWT validation failed: ExpiredSignatureError")
        raise unauthorized_error("Access token expired")
    except jwt.ImmatureSignatureError:
        logger.warning("JWT validation failed: ImmatureSignatureError")
        raise unauthorized_error("Access token not yet valid")
    except jwt.InvalidTokenError as exc:
        logger.warning("JWT validation failed: %s", type(exc).__name__)
        raise unauthorized_error("Invalid access token")

    user_id = payload.get("sub")
    if not user_id or not isinstance(user_id, str):
        raise unauthorized_error("Token subject missing")

    user = db.query(User).filter(User.id == user_id, User.is_active.is_(True)).first()
    if not user:
        raise unauthorized_error("User not found or inactive")
    return user


def get_optional_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(_bearer_scheme),
    db: Session = Depends(get_db),
) -> Optional[User]:
    if not credentials or credentials.scheme.lower() != "bearer":
        return None
    token = credentials.credentials.strip()
    if not token:
        return None
    try:
        payload = decode_access_token(token)
    except jwt.InvalidTokenError:
        return None
    user_id = payload.get("sub")
    if not user_id or not isinstance(user_id, str):
        return None
    return db.query(User).filter(User.id == user_id, User.is_active.is_(True)).first()


def require_admin(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role != "ADMIN":
        raise forbidden_error("Administrator role required")
    return current_user
