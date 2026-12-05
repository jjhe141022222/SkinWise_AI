from typing import Any, Dict, List

import httpx
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.tables import (
    Ingredient,
    Product,
    SkincareRoutine,
    SkinAnalysis,
    SkinProfile,
    SkinProgressRecord,
    User,
)

router = APIRouter(prefix="/assistant", tags=["assistant"])


class AssistantChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1500)


@router.post("/chat")
def assistant_chat(
    payload: AssistantChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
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

    # Check if user's question mentions any verified ingredient in DB
    q_lower = payload.message.lower()
    matched_monographs: List[str] = []
    for ing in db.query(Ingredient).all():
        if ing.inci_name.lower() in q_lower or ing.common_name.lower() in q_lower:
            matched_monographs.append(f"{ing.inci_name} ({ing.ingredient_category}): {ing.benefits}")

    context_summary: Dict[str, Any] = {
        "skin_profile": profile.primary_skin_type if profile else None,
        "latest_skin_analysis_status": latest_analysis.status if latest_analysis else None,
        "active_routines_count": len(active_routines),
        "progress_records_count": progress_count,
        "catalog_products_available": catalog_count,
        "matched_ingredients": matched_monographs[:4],
    }

    settings = get_settings()
    if settings.OPENAI_API_KEY and settings.OPENAI_API_KEY.strip():
        try:
            with httpx.Client(timeout=20.0) as client:
                resp = client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {settings.OPENAI_API_KEY.strip()}"},
                    json={
                        "model": "gpt-4o-mini",
                        "messages": [
                            {
                                "role": "system",
                                "content": (
                                    "You are SkinWise AI Skincare Assistant. Answer concisely using ONLY the provided user context and never fabricate clinical diagnoses or citations. "
                                    f"Context: {context_summary}"
                                ),
                            },
                            {"role": "user", "content": payload.message.strip()},
                        ],
                        "max_tokens": 450,
                    },
                )
                resp.raise_for_status()
                reply = resp.json()["choices"][0]["message"]["content"]
                return {
                    "provider_status": "connected",
                    "provider_name": "openai",
                    "reply": reply,
                    "context_attached": context_summary,
                }
        except Exception:
            return {
                "provider_status": "unavailable",
                "provider_name": "openai",
                "reply": (
                    "External AI assistant provider is currently unreachable. Your workspace context is attached, and no synthetic LLM response was generated."
                ),
                "context_attached": context_summary,
            }

    return {
        "provider_status": "unavailable",
        "provider_name": "unconfigured",
        "reply": (
            "External LLM provider is not configured on this server (OPENAI_API_KEY unset). "
            "No fabricated AI response was generated. Your live SkinWise context is attached below."
        ),
        "context_attached": context_summary,
    }
