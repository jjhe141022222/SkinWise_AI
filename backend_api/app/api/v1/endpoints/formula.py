from typing import Optional
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.exceptions import forbidden_error, not_found_error
from app.db.session import get_db
from app.models.tables import FormulaAnalysis, SkinProfile, User
from app.services.formula.formula_analyzer import FormulaAnalysisService

router = APIRouter(prefix="/formula", tags=["formula"])


class FormulaAnalyzeRequest(BaseModel):
    raw_inci_text: str = Field(..., min_length=2, max_length=12000)
    product_name: Optional[str] = Field(default=None, max_length=255)
    source_type: str = Field(default="manual", max_length=30)
    product_id: Optional[str] = Field(default=None, max_length=36)
    scan_id: Optional[str] = Field(default=None, max_length=36)
    use_skin_profile: bool = True

    @field_validator("raw_inci_text")
    @classmethod
    def validate_non_blank(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("INCI ingredient list cannot be empty.")
        return cleaned


def _serialize_formula_row(row: FormulaAnalysis) -> dict:
    return {
        "analysis_id": row.id,
        "user_id": row.user_id,
        "product_id": row.product_id,
        "scan_id": row.scan_id,
        "skin_profile_id": row.skin_profile_id,
        "source_type": row.source_type,
        "product_name": row.product_name,
        "original_input_text": row.original_input_text,
        "normalized_inci_list": row.normalized_inci_list_json,
        "analysis_version": row.analysis_version,
        "created_at": row.created_at.isoformat() if row.created_at else None,
        **(row.analysis_result_json or {}),
    }


@router.post("/analyze")
def analyze_formula(
    payload: FormulaAnalyzeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile: Optional[SkinProfile] = None
    if payload.use_skin_profile:
        profile = (
            db.query(SkinProfile)
            .filter(SkinProfile.user_id == current_user.id)
            .order_by(SkinProfile.generated_at.desc())
            .first()
        )
    svc = FormulaAnalysisService(db)
    return svc.analyze(
        raw_inci_text=payload.raw_inci_text,
        user_id=current_user.id,
        source_type=payload.source_type,
        product_name=payload.product_name,
        product_id=payload.product_id,
        scan_id=payload.scan_id,
        skin_profile=profile,
    )


@router.get("/history")
def list_formula_history(
    limit: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(FormulaAnalysis)
        .filter(FormulaAnalysis.user_id == current_user.id)
        .order_by(FormulaAnalysis.created_at.desc())
        .limit(limit)
        .all()
    )
    return {"items": [_serialize_formula_row(r) for r in rows], "count": len(rows)}


@router.get("/{analysis_id}")
def get_formula_analysis(
    analysis_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = db.query(FormulaAnalysis).filter(FormulaAnalysis.id == analysis_id).first()
    if not row:
        raise not_found_error("Formula analysis")
    if row.user_id != current_user.id and current_user.role != "ADMIN":
        raise forbidden_error("Cannot access another user's formula analysis")
    return _serialize_formula_row(row)
