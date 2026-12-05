import os
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, require_admin
from app.db.session import get_db
from app.models.tables import (
    FormulaAnalysis,
    PasswordResetToken,
    ProductRecommendationRun,
    ProductScan,
    ProductScanImage,
    RecommendationResult,
    RefreshToken,
    SkinAnalysis,
    SkinAssessment,
    SkinAssessmentImage,
    SkinProfile,
    SkinProgressRecord,
    SkincareRoutine,
    User,
    UserCollection,
    UserProfile,
)
from app.schemas.schemas import UserResponse, UserUpdateRequest
from app.services.ocr.preprocessing import resolve_private_storage_path

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserResponse)
def get_my_user(current_user: User = Depends(get_current_user)):
    return current_user


@router.patch("/me", response_model=UserResponse)
def update_my_user(
    payload: UserUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.full_name is not None:
        current_user.full_name = payload.full_name.strip()
        db.commit()
        db.refresh(current_user)
    return current_user


@router.delete("/me")
def delete_my_account(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Permanently delete the authenticated user's account, tokens, records, and private images."""
    uid = current_user.id

    # Delete user-owned private files from disk first.
    storage_keys: List[str] = []
    for row in db.query(SkinAnalysis.private_storage_key).filter(SkinAnalysis.user_id == uid).all():
        if row[0]:
            storage_keys.append(row[0])
    for row in db.query(SkinAssessmentImage.private_storage_key).filter(SkinAssessmentImage.user_id == uid).all():
        if row[0]:
            storage_keys.append(row[0])
    for row in db.query(ProductScanImage.private_storage_key).filter(ProductScanImage.user_id == uid).all():
        if row[0]:
            storage_keys.append(row[0])

    deleted_files = 0
    for key in storage_keys:
        safe_path = resolve_private_storage_path(key)
        if safe_path and os.path.exists(safe_path):
            try:
                os.remove(safe_path)
                deleted_files += 1
            except OSError:
                pass

    for model in (
        RefreshToken,
        PasswordResetToken,
        SkinAssessmentImage,
        SkinProfile,
        SkinAssessment,
        SkinAnalysis,
        ProductScanImage,
        ProductScan,
        SkincareRoutine,
        SkinProgressRecord,
        UserCollection,
        FormulaAnalysis,
        ProductRecommendationRun,
        RecommendationResult,
        UserProfile,
    ):
        db.query(model).filter(model.user_id == uid).delete(synchronize_session=False)

    db.delete(current_user)
    db.commit()
    return {"status": "account_deleted", "deleted_files": deleted_files}


@router.get("", response_model=List[UserResponse])
def list_users_admin(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return db.query(User).order_by(User.created_at.desc()).all()
