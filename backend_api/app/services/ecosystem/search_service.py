import re
from typing import Dict, List
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models.tables import Brand, Ingredient, IngredientIdentifier, IngredientSynonym, Product


def normalize_brand_name(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", (name or "").strip().lower()).strip()


def normalize_synonym_text(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "").strip().lower())


def normalize_identifier_value(val: str) -> str:
    return re.sub(r"\s+", "", (val or "").strip().upper())


class EcosystemSearchService:
    """
    Dialect-aware search over products, brands, ingredients, synonyms, and chemical identifiers.
    Uses PostgreSQL pg_trgm GIN indexes via ILIKE when running on PostgreSQL/Supabase,
    and falls back cleanly to standard SQLite ILIKE in test/local environments.
    """

    @staticmethod
    def search_products(db: Session, query: str, limit: int = 20) -> List[Product]:
        q = (query or "").strip()
        if not q:
            return []
        pattern = f"%{q}%"
        return (
            db.query(Product)
            .outerjoin(Brand, Product.brand_id == Brand.id)
            .filter(
                or_(
                    Product.name.ilike(pattern),
                    Product.brand.ilike(pattern),
                    Brand.canonical_name.ilike(pattern),
                )
            )
            .limit(limit)
            .all()
        )

    @staticmethod
    def search_ingredients(db: Session, query: str, limit: int = 20) -> List[Ingredient]:
        q = (query or "").strip()
        if not q:
            return []
        pattern = f"%{q}%"
        norm_q = normalize_synonym_text(q)
        norm_id = normalize_identifier_value(q)
        return (
            db.query(Ingredient)
            .outerjoin(IngredientSynonym, Ingredient.ingredient_id == IngredientSynonym.ingredient_id)
            .outerjoin(IngredientIdentifier, Ingredient.ingredient_id == IngredientIdentifier.ingredient_id)
            .filter(
                or_(
                    Ingredient.inci_name.ilike(pattern),
                    Ingredient.common_name.ilike(pattern),
                    IngredientSynonym.normalized_text.ilike(f"%{norm_q}%"),
                    IngredientIdentifier.normalized_value == norm_id,
                )
            )
            .distinct()
            .limit(limit)
            .all()
        )

    @staticmethod
    def search_brands(db: Session, query: str, limit: int = 20) -> List[Brand]:
        q = (query or "").strip()
        if not q:
            return []
        pattern = f"%{q}%"
        return (
            db.query(Brand)
            .filter(
                or_(
                    Brand.canonical_name.ilike(pattern),
                    Brand.normalized_name.ilike(f"%{normalize_brand_name(q)}%"),
                )
            )
            .limit(limit)
            .all()
        )

    @staticmethod
    def summarize_counts(db: Session) -> Dict[str, int]:
        return {
            "products": db.query(Product).count(),
            "brands": db.query(Brand).count(),
            "ingredients": db.query(Ingredient).count(),
            "ingredient_synonyms": db.query(IngredientSynonym).count(),
            "ingredient_identifiers": db.query(IngredientIdentifier).count(),
        }
