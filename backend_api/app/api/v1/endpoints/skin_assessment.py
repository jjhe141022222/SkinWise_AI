import os
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, File, Form, UploadFile, status
from fastapi.responses import Response
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.dependencies import get_current_user
from app.core.exceptions import AppException, forbidden_error, not_found_error
from app.db.session import get_db
from app.models.tables import (
    SkinAssessment,
    SkinAssessmentImage,
    SkinProfile,
    SkinQuestionnaireAnswer,
    User,
    UserProfile,
)
from app.services.assessment.profile_generator import PROFILE_ENGINE_VERSION, generate_explainable_profile
from app.services.assessment.questionnaire import (
    QUESTIONNAIRE_SCHEMA,
    QUESTIONNAIRE_VERSION,
    validate_complete_answers,
)
from app.services.ocr.preprocessing import (
    ImagePreprocessor,
    resolve_private_storage_path,
    sanitize_filename,
    validate_image_bytes,
)

router = APIRouter(prefix="/skin-assessment", tags=["skin-assessment"])
_preprocessor = ImagePreprocessor()


class SkinAssessmentDraftPayload(BaseModel):
    current_step: int = Field(default=1, ge=1, le=6)
    selected_skin_type: Optional[str] = Field(default=None, max_length=40)
    oiliness: Optional[str] = Field(default=None, max_length=30)
    dryness_tightness: Optional[str] = Field(default=None, max_length=30)
    reported_sensitivity: Optional[str] = Field(default=None, max_length=30)
    concerns: List[str] = Field(default_factory=list)
    goals: List[str] = Field(default_factory=list)
    habits: Dict[str, Any] = Field(default_factory=dict)
    sensitivities: List[str] = Field(default_factory=list)
    reaction_history: List[str] = Field(default_factory=list)
    consent_given: bool = False


def _get_owned_assessment(assessment_id: str, current_user: User, db: Session) -> SkinAssessment:
    rec = db.query(SkinAssessment).filter(SkinAssessment.id == assessment_id).first()
    if not rec:
        raise not_found_error("Skin assessment")
    if rec.user_id != current_user.id and current_user.role != "ADMIN":
        raise forbidden_error("Cannot access another user's skin assessment")
    return rec


def _serialize_assessment(rec: SkinAssessment, ans: Optional[SkinQuestionnaireAnswer]) -> Dict[str, Any]:
    return {
        "assessment_id": rec.id,
        "user_id": rec.user_id,
        "questionnaire_version": rec.questionnaire_version,
        "status": rec.status,
        "current_step": rec.current_step,
        "primary_skin_type": rec.primary_skin_type,
        "assessment_source": rec.assessment_source,
        "profile_generation_version": rec.profile_generation_version,
        "consent_given": rec.consent_given,
        "created_at": rec.created_at,
        "completed_at": rec.completed_at,
        "answers": {
            "selected_skin_type": ans.selected_skin_type if ans else None,
            "oiliness": ans.oiliness if ans else None,
            "dryness_tightness": ans.dryness_tightness if ans else None,
            "reported_sensitivity": ans.reported_sensitivity if ans else None,
            "concerns": ans.concerns_json if ans else [],
            "goals": ans.goals_json if ans else [],
            "habits": ans.habits_json if ans else {},
            "sensitivities": ans.sensitivities_json if ans else [],
            "reaction_history": ans.reaction_history_json if ans else [],
        },
        "visual_observations": rec.visual_observations_json,
        "limitations": rec.limitations_json,
    }


def _upsert_answers(assessment_id: str, payload: SkinAssessmentDraftPayload, db: Session) -> SkinQuestionnaireAnswer:
    ans = (
        db.query(SkinQuestionnaireAnswer)
        .filter(SkinQuestionnaireAnswer.assessment_id == assessment_id)
        .first()
    )
    if not ans:
        ans = SkinQuestionnaireAnswer(
            assessment_id=assessment_id,
            oiliness=payload.oiliness or "Uncertain",
            dryness_tightness=payload.dryness_tightness or "Uncertain",
            reported_sensitivity=payload.reported_sensitivity or "Uncertain",
        )
        db.add(ans)

    if payload.selected_skin_type is not None:
        ans.selected_skin_type = payload.selected_skin_type
    if payload.oiliness is not None:
        ans.oiliness = payload.oiliness
    if payload.dryness_tightness is not None:
        ans.dryness_tightness = payload.dryness_tightness
    if payload.reported_sensitivity is not None:
        ans.reported_sensitivity = payload.reported_sensitivity
    ans.concerns_json = payload.concerns
    ans.goals_json = payload.goals
    ans.habits_json = payload.habits
    ans.sensitivities_json = payload.sensitivities
    ans.reaction_history_json = payload.reaction_history
    ans.raw_answers_json = payload.model_dump()
    db.flush()
    return ans


@router.get("/questions")
def get_questionnaire():
    return QUESTIONNAIRE_SCHEMA


@router.post("", status_code=status.HTTP_201_CREATED)
def start_or_save_assessment(
    payload: SkinAssessmentDraftPayload,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = SkinAssessment(
        user_id=current_user.id,
        consent_given=payload.consent_given,
        consent_timestamp=datetime.now(timezone.utc) if payload.consent_given else None,
        status="in_progress",
        questionnaire_version=QUESTIONNAIRE_VERSION,
        current_step=payload.current_step,
        assessment_source="questionnaire",
        profile_generation_version=PROFILE_ENGINE_VERSION,
        limitations_json=[
            "Hasil ini merupakan profil perawatan kulit berdasarkan informasi yang Anda berikan, bukan diagnosis medis.",
            "Kamera smartphone tidak dapat mengukur sebum, hidrasi intraseluler, atau pH kulit secara langsung.",
        ],
    )
    db.add(rec)
    db.flush()
    ans = _upsert_answers(rec.id, payload, db)
    db.commit()
    db.refresh(rec)
    return _serialize_assessment(rec, ans)


@router.get("/current")
def get_current_incomplete_assessment(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = (
        db.query(SkinAssessment)
        .filter(SkinAssessment.user_id == current_user.id, SkinAssessment.status == "in_progress")
        .order_by(SkinAssessment.updated_at.desc())
        .first()
    )
    if not rec:
        return {"assessment": None}
    ans = (
        db.query(SkinQuestionnaireAnswer)
        .filter(SkinQuestionnaireAnswer.assessment_id == rec.id)
        .first()
    )
    return {"assessment": _serialize_assessment(rec, ans)}


@router.get("/history")
def list_assessment_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(SkinAssessment)
        .filter(SkinAssessment.user_id == current_user.id)
        .order_by(SkinAssessment.created_at.desc())
        .all()
    )
    out = []
    for r in rows:
        ans = db.query(SkinQuestionnaireAnswer).filter(SkinQuestionnaireAnswer.assessment_id == r.id).first()
        out.append(_serialize_assessment(r, ans))
    return out


@router.put("/{assessment_id}")
def update_draft_assessment(
    assessment_id: str,
    payload: SkinAssessmentDraftPayload,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = _get_owned_assessment(assessment_id, current_user, db)
    if rec.status == "completed":
        raise AppException(409, "ALREADY_COMPLETED", "Completed assessments are immutable; start a new assessment.")
    rec.current_step = payload.current_step
    if payload.consent_given and not rec.consent_given:
        rec.consent_given = True
        rec.consent_timestamp = datetime.now(timezone.utc)
    ans = _upsert_answers(rec.id, payload, db)
    db.commit()
    db.refresh(rec)
    return _serialize_assessment(rec, ans)


@router.post("/{assessment_id}/complete")
def complete_assessment(
    assessment_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = _get_owned_assessment(assessment_id, current_user, db)
    ans = (
        db.query(SkinQuestionnaireAnswer)
        .filter(SkinQuestionnaireAnswer.assessment_id == rec.id)
        .first()
    )
    if not ans:
        raise AppException(400, "INCOMPLETE_ASSESSMENT", "No questionnaire answers recorded.")

    answer_dict = {
        "selected_skin_type": ans.selected_skin_type,
        "oiliness": ans.oiliness,
        "dryness_tightness": ans.dryness_tightness,
        "reported_sensitivity": ans.reported_sensitivity,
        "concerns": ans.concerns_json,
        "goals": ans.goals_json,
        "habits": ans.habits_json,
        "sensitivities": ans.sensitivities_json,
        "reaction_history": ans.reaction_history_json,
    }
    errors = validate_complete_answers(answer_dict)
    if errors:
        raise AppException(422, "VALIDATION_ERROR", "; ".join(errors))

    generated = generate_explainable_profile(answer_dict)
    rec.status = "completed"
    rec.current_step = 6
    rec.primary_skin_type = generated["primary_skin_type"]
    rec.completed_at = datetime.now(timezone.utc)

    existing_profile = db.query(SkinProfile).filter(SkinProfile.assessment_id == rec.id).first()
    if not existing_profile:
        existing_profile = SkinProfile(
            user_id=current_user.id,
            assessment_id=rec.id,
            primary_skin_type=generated["primary_skin_type"],
            secondary_characteristics_json=generated["secondary_characteristics"],
            main_concerns_json=generated["main_concerns"],
            skincare_goals_json=generated["skincare_goals"],
            skincare_priorities_json=generated["skincare_priorities"],
            recommended_focus_json=generated["recommended_focus"],
            ingredient_cautions_json=generated["ingredient_cautions"],
            profile_explanation_json=generated["profile_explanation"],
            profile_generation_version=generated["profile_generation_version"],
        )
        db.add(existing_profile)

    # Sync latest preferences onto UserProfile
    up = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if up:
        up.skin_type = generated["primary_skin_type"][:40]
        up.concerns_json = generated["main_concerns"]
        up.sensitivities_json = ans.sensitivities_json

    db.commit()
    db.refresh(existing_profile)
    return {
        "assessment_id": rec.id,
        "profile_id": existing_profile.id,
        "disclaimer": (
            "Hasil ini merupakan profil perawatan kulit berdasarkan informasi yang Anda berikan, "
            "bukan diagnosis medis. Konsultasikan dengan dokter kulit untuk keluhan yang menetap, berat, atau memburuk."
        ),
        "profile": {
            "id": existing_profile.id,
            "primary_skin_type": existing_profile.primary_skin_type,
            "secondary_characteristics": existing_profile.secondary_characteristics_json,
            "main_concerns": existing_profile.main_concerns_json,
            "skincare_goals": existing_profile.skincare_goals_json,
            "skincare_priorities": existing_profile.skincare_priorities_json,
            "recommended_focus": existing_profile.recommended_focus_json,
            "ingredient_cautions": existing_profile.ingredient_cautions_json,
            "profile_explanation": existing_profile.profile_explanation_json,
            "generated_at": existing_profile.generated_at,
        },
    }


@router.post("/{assessment_id}/images", status_code=status.HTTP_201_CREATED)
async def upload_optional_skin_image(
    assessment_id: str,
    view_angle: str = Form(default="front"),
    consent_given: bool = Form(default=False),
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = _get_owned_assessment(assessment_id, current_user, db)
    if not (consent_given or rec.consent_given):
        raise AppException(400, "CONSENT_REQUIRED", "Explicit user consent is required before uploading facial images.")
    if view_angle not in {"front", "left", "right"}:
        raise AppException(400, "INVALID_ANGLE", "view_angle must be front, left, or right.")

    raw_bytes = await file.read()
    if len(raw_bytes) > get_settings().MAX_REQUEST_BYTES:
        raise AppException(413, "FILE_TOO_LARGE", "Image exceeds maximum allowed upload size.")

    try:
        mime, img_bgr = validate_image_bytes(raw_bytes)
    except ValueError as exc:
        raise AppException(400, "INVALID_IMAGE", str(exc))

    quality = _preprocessor.assess_quality(img_bgr).to_dict()
    user_dir = os.path.join(get_settings().PRIVATE_STORAGE_DIR, "skin_assessments", current_user.id, rec.id)
    os.makedirs(user_dir, exist_ok=True)
    safe_name = sanitize_filename(file.filename or f"{view_angle}.jpg")
    path = os.path.join(user_dir, f"{uuid.uuid4().hex}_{safe_name}")
    with open(path, "wb") as f:
        f.write(raw_bytes)

    img_row = SkinAssessmentImage(
        assessment_id=rec.id,
        user_id=current_user.id,
        view_angle=view_angle,
        private_storage_key=path,
        mime_type=mime,
        file_size_bytes=len(raw_bytes),
        quality_metrics_json=quality,
    )
    db.add(img_row)
    rec.visual_observations_json = {
        "image_analysis_status": "quality_check_only_no_diagnostic_model",
        "message": "Image captured and quality-checked safely. Automated clinical CV lesion/pigment inference is not enabled without a validated model.",
        "latest_quality": quality,
    }
    db.commit()
    db.refresh(img_row)
    return {
        "image_id": img_row.id,
        "view_angle": img_row.view_angle,
        "quality_metrics": quality,
        "image_analysis_status": "quality_check_only_no_diagnostic_model",
    }


@router.get("/{assessment_id}/images/{image_id}/content")
def get_private_skin_image(
    assessment_id: str,
    image_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _get_owned_assessment(assessment_id, current_user, db)
    row = (
        db.query(SkinAssessmentImage)
        .filter(
            SkinAssessmentImage.id == image_id,
            SkinAssessmentImage.assessment_id == assessment_id,
            SkinAssessmentImage.deleted_at.is_(None),
        )
        .first()
    )
    safe_path = resolve_private_storage_path(row.private_storage_key if row else None)
    if not row or not safe_path or not os.path.exists(safe_path):
        raise not_found_error("Skin assessment image")
    with open(safe_path, "rb") as f:
        return Response(content=f.read(), media_type=row.mime_type)
