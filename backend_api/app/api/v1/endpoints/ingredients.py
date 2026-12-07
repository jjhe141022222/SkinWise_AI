from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, Field
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.exceptions import not_found_error
from app.db.session import get_db
from app.models.tables import Ingredient
from app.schemas.schemas import IngredientResponse
from app.services.ingredients.ingredient_intelligence import IngredientIntelligenceService

router = APIRouter(prefix="/ingredients", tags=["ingredients"])


class IngredientAnalyzeRequest(BaseModel):
    tokens: List[str] = Field(default_factory=list, max_length=150)
    inci_name: Optional[str] = Field(default=None, max_length=300)


@router.get("", response_model=List[IngredientResponse])
def list_ingredients(
    q: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    query = db.query(Ingredient)
    if q:
        like = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Ingredient.inci_name.ilike(like),
                Ingredient.common_name.ilike(like),
                Ingredient.cosmetic_function.ilike(like),
            )
        )
    if category:
        query = query.filter(Ingredient.ingredient_category.ilike(f"%{category.strip()}%"))
    return query.order_by(Ingredient.inci_name.asc()).offset(offset).limit(limit).all()


@router.get("/autocomplete")
def autocomplete_ingredients(
    q: str = Query(..., min_length=1, max_length=120),
    limit: int = Query(default=10, ge=1, le=30),
    db: Session = Depends(get_db),
):
    svc = IngredientIntelligenceService(db)
    items = svc.search(q=q, limit=limit, offset=0)
    return {
        "items": [
            {
                "ingredient_id": it["ingredient_id"],
                "inci_name": it["inci_name"],
                "common_name": it["common_name"],
                "ingredient_category": it["ingredient_category"],
                "cosmetic_function": it["cosmetic_function"],
                "recognized_synonyms": it.get("recognized_synonyms", []),
            }
            for it in items
        ]
    }


@router.get("/search")
def search_ingredient_intelligence(
    q: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    svc = IngredientIntelligenceService(db)
    results = svc.search(q=q, category=category, limit=limit, offset=offset)
    return {"items": results, "count": len(results)}


@router.post("/analyze")
def analyze_ingredient_tokens(
    payload: IngredientAnalyzeRequest,
    db: Session = Depends(get_db),
):
    svc = IngredientIntelligenceService(db)
    raw_tokens = list(payload.tokens)
    if payload.inci_name and payload.inci_name.strip():
        raw_tokens.append(payload.inci_name.strip())
    results = [svc.identify_token(tok) for tok in raw_tokens if tok and tok.strip()]
    return {"items": results, "count": len(results)}


@router.get("/{ingredient_id}/intelligence")
def get_ingredient_intelligence(ingredient_id: str, db: Session = Depends(get_db)):
    svc = IngredientIntelligenceService(db)
    detail = svc.get_detail(ingredient_id)
    if not detail:
        raise not_found_error("Ingredient")
    return detail


@router.get("/{ingredient_id}", response_model=IngredientResponse)
def get_ingredient(ingredient_id: str, db: Session = Depends(get_db)):
    item = db.query(Ingredient).filter(Ingredient.ingredient_id == ingredient_id).first()
    if not item:
        raise not_found_error("Ingredient")
    return item
