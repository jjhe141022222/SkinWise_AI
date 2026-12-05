from typing import Optional
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.exceptions import forbidden_error, not_found_error
from app.db.session import get_db
from app.models.tables import ProductRecommendationRun, User
from app.services.recommendations.recommendation_service import RecommendationService

router = APIRouter(prefix="/recommendations", tags=["recommendations"])


class RecommendationGenerateRequest(BaseModel):
    category: Optional[str] = Field(default=None, max_length=80)
    brand: Optional[str] = Field(default=None, max_length=140)
    max_price: Optional[float] = Field(default=None, ge=0)
    include_demo: bool = True
    verified_only: bool = False
    exclude_active_routine_duplicates: bool = False
    max_limit: int = Field(default=10, ge=1, le=50)


@router.post("/generate")
def generate_recommendations(
    payload: RecommendationGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    svc = RecommendationService(db)
    return svc.generate_for_user(
        user_id=current_user.id,
        category=payload.category,
        brand=payload.brand,
        max_price=payload.max_price,
        include_demo=payload.include_demo,
        verified_only=payload.verified_only,
        exclude_active_routine_duplicates=payload.exclude_active_routine_duplicates,
        max_limit=payload.max_limit,
    )


@router.get("")
def list_recommendation_runs(
    limit: int = Query(default=10, ge=1, le=50),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    svc = RecommendationService(db)
    rows = (
        db.query(ProductRecommendationRun)
        .filter(ProductRecommendationRun.user_id == current_user.id)
        .order_by(ProductRecommendationRun.created_at.desc())
        .limit(limit)
        .all()
    )
    return {"items": [svc.serialize_run(r) for r in rows], "count": len(rows)}


@router.get("/{recommendation_id}")
def get_recommendation_run(
    recommendation_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = (
        db.query(ProductRecommendationRun)
        .filter(ProductRecommendationRun.id == recommendation_id)
        .first()
    )
    if not row:
        raise not_found_error("Recommendation run")
    if row.user_id != current_user.id and current_user.role != "ADMIN":
        raise forbidden_error("Cannot access another user's recommendation run")
    return RecommendationService(db).serialize_run(row)
