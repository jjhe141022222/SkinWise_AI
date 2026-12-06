from typing import Any, Dict, List, Literal

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.tables import (
    Ingredient,
    IngredientSynonym,
    Product,
    SkincareRoutine,
    SkinAnalysis,
    SkinProfile,
    SkinProgressRecord,
    User,
)
from app.services.ai import AIChatRequest, get_ai_orchestrator
from app.services.ai.schemas import AIChatMessage

router = APIRouter(prefix="/assistant", tags=["assistant"])


class AssistantChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    history: List[AIChatMessage] = Field(default_factory=list, max_length=24)
    include_skin_profile: bool = Field(default=True)
    language: Literal["id", "en"] = Field(default="id")


@router.post("/chat")
def assistant_chat(
    payload: AssistantChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = None
    latest_analysis = None
    active_routines: List[SkincareRoutine] = []
    progress_count = 0

    if payload.include_skin_profile:
        profile = (
            db.query(SkinProfile)
            .filter(SkinProfile.user_id == current_user.id)
            .order_by(SkinProfile.generated_at.desc())
            .first()
        )
        latest_analysis = (
            db.query(SkinAnalysis)
            .filter(SkinAnalysis.user_id == current_user.id, SkinAnalysis.deleted_at.is_(None))
            .order_by(SkinAnalysis.created_at.desc())
            .first()
        )
        active_routines = (
            db.query(SkincareRoutine)
            .filter(SkincareRoutine.user_id == current_user.id, SkincareRoutine.is_active.is_(True))
            .all()
        )
        progress_count = (
            db.query(SkinProgressRecord).filter(SkinProgressRecord.user_id == current_user.id).count()
        )

    catalog_count = db.query(Product).filter(Product.is_public.is_(True)).count()

    # Check if user's question mentions any verified ingredient or synonym in DB
    q_lower = payload.message.lower()
    matched_monographs: List[str] = []
    matched_ids = set()
    ingredient_rows = db.query(
        Ingredient.ingredient_id,
        Ingredient.inci_name,
        Ingredient.common_name,
        Ingredient.ingredient_category,
        Ingredient.benefits,
    ).all()
    by_id = {}
    for ing_id, inci_name, common_name, category, benefits in ingredient_rows:
        by_id[ing_id] = f"{inci_name} ({category}): {benefits}"
        if inci_name.lower() in q_lower or common_name.lower() in q_lower:
            matched_ids.add(ing_id)
            matched_monographs.append(by_id[ing_id])

    syn_rows = db.query(IngredientSynonym.ingredient_id, IngredientSynonym.normalized_text).all()
    for ing_id, norm_syn in syn_rows:
        if ing_id not in matched_ids and norm_syn and norm_syn in q_lower and ing_id in by_id:
            matched_ids.add(ing_id)
            matched_monographs.append(by_id[ing_id])

    context_summary: Dict[str, Any] = {
        "skin_profile": profile.primary_skin_type if profile else None,
        "latest_skin_analysis_status": latest_analysis.status if latest_analysis else None,
        "active_routines_count": len(active_routines),
        "progress_records_count": progress_count,
        "catalog_products_available": catalog_count,
        "matched_ingredients": matched_monographs[:4],
    }

    orchestrator = get_ai_orchestrator()
    result = orchestrator.generate_chat_reply(
        AIChatRequest(
            user_id=str(current_user.id),
            message=payload.message,
            history=payload.history,
            language=payload.language,
            context_summary=context_summary,
        )
    )
    return {
        "provider_status": result.provider_status,
        "provider_name": result.provider_name,
        "model": result.model,
        "reply": result.reply,
        "latency_ms": result.latency_ms,
        "fallback_used": result.fallback_used,
        "error_code": result.error_code,
        "context_attached": context_summary,
    }
