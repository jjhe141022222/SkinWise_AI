from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.exceptions import forbidden_error, not_found_error
from app.db.session import get_db
from app.models.tables import SkinProfile, User

router = APIRouter(prefix="/skin-profile", tags=["skin-profile"])


def _serialize_profile(p: SkinProfile) -> dict:
    return {
        "id": p.id,
        "user_id": p.user_id,
        "assessment_id": p.assessment_id,
        "primary_skin_type": p.primary_skin_type,
        "secondary_characteristics": p.secondary_characteristics_json,
        "main_concerns": p.main_concerns_json,
        "skincare_goals": p.skincare_goals_json,
        "skincare_priorities": p.skincare_priorities_json,
        "recommended_focus": p.recommended_focus_json,
        "ingredient_cautions": p.ingredient_cautions_json,
        "profile_explanation": p.profile_explanation_json,
        "profile_generation_version": p.profile_generation_version,
        "generated_at": p.generated_at,
        "disclaimer": (
            "Hasil ini merupakan profil perawatan kulit berdasarkan informasi yang Anda berikan, "
            "bukan diagnosis medis. Konsultasikan dengan dokter kulit untuk keluhan yang menetap, berat, atau memburuk."
        ),
    }


@router.get("")
def get_latest_skin_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = (
        db.query(SkinProfile)
        .filter(SkinProfile.user_id == current_user.id)
        .order_by(SkinProfile.generated_at.desc())
        .first()
    )
    if not profile:
        return {"profile": None}
    return {"profile": _serialize_profile(profile)}


@router.get("/{profile_id}")
def get_skin_profile_by_id(
    profile_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(SkinProfile).filter(SkinProfile.id == profile_id).first()
    if not profile:
        raise not_found_error("Skin profile")
    if profile.user_id != current_user.id and current_user.role != "ADMIN":
        raise forbidden_error("Cannot access another user's skin profile")
    return {"profile": _serialize_profile(profile)}
