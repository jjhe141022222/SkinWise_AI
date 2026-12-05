from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.exceptions import AppException, forbidden_error, not_found_error
from app.db.session import get_db
from app.models.tables import SkinAssessment, SkinQuestionnaireAnswer, User
from app.schemas.schemas import AssessmentCreateRequest, AssessmentResponse

router = APIRouter(prefix="/assessments", tags=["assessments"])


@router.get("", response_model=List[AssessmentResponse])
def list_my_assessments(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(SkinAssessment)
        .filter(SkinAssessment.user_id == current_user.id)
        .order_by(SkinAssessment.created_at.desc())
        .all()
    )


@router.post("", response_model=AssessmentResponse, status_code=status.HTTP_201_CREATED)
def create_assessment(
    payload: AssessmentCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not payload.consent_given:
        raise AppException(400, "CONSENT_REQUIRED", "Explicit privacy consent is required before creating an assessment.")

    assessment = SkinAssessment(
        user_id=current_user.id,
        consent_given=True,
        consent_timestamp=datetime.now(timezone.utc),
        visual_observations_json={"note": "Awaiting Phase 5 OpenCV pipeline"},
        ai_interpretation_json={},
        confidence_metadata_json={"phase": "phase2_stub"},
        limitations_json=[
            "2D cameras cannot measure sebum secretion, hydration capacitance, or skin pH.",
            "Non-diagnostic cosmetic assessment only.",
        ],
        status="pending_cv",
    )
    db.add(assessment)
    db.flush()
    db.add(
        SkinQuestionnaireAnswer(
            assessment_id=assessment.id,
            oiliness=payload.oiliness,
            dryness_tightness=payload.dryness_tightness,
            reported_sensitivity=payload.reported_sensitivity,
            acne_history=payload.acne_history,
            irritation_history=payload.irritation_history,
            concerns_json=payload.concerns_json,
            reaction_history_json=payload.reaction_history_json,
        )
    )
    db.commit()
    db.refresh(assessment)
    return assessment


@router.get("/{assessment_id}", response_model=AssessmentResponse)
def get_assessment(
    assessment_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    record = db.query(SkinAssessment).filter(SkinAssessment.id == assessment_id).first()
    if not record:
        raise not_found_error("Assessment")
    if record.user_id != current_user.id and current_user.role != "ADMIN":
        raise forbidden_error("Cannot access another user's skin assessment")
    return record
