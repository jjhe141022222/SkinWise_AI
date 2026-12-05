from typing import Any, Dict, List, Optional
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models.tables import EvidenceReference, Ingredient
from app.services.ingredients.ingredient_classifier import classify_multi_categories
from app.services.ingredients.ingredient_normalizer import KNOWN_SYNONYMS, normalize_inci_name, resolve_synonym


class IngredientIntelligenceService:
    """Centralized ingredient identification, multi-category classification, and provenance service."""

    def __init__(self, db: Session):
        self.db = db

    def search(self, q: Optional[str] = None, category: Optional[str] = None, limit: int = 50, offset: int = 0) -> List[Dict[str, Any]]:
        query = self.db.query(Ingredient)
        if q and q.strip():
            like = f"%{q.strip()}%"
            resolved = resolve_synonym(q)
            query = query.filter(
                or_(
                    Ingredient.inci_name.ilike(like),
                    Ingredient.inci_name == resolved,
                    Ingredient.common_name.ilike(like),
                    Ingredient.cosmetic_function.ilike(like),
                    Ingredient.ingredient_category.ilike(like),
                )
            )
        if category and category.strip():
            query = query.filter(Ingredient.ingredient_category.ilike(f"%{category.strip()}%"))
        rows = query.order_by(Ingredient.inci_name.asc()).offset(offset).limit(limit).all()
        return [self.serialize_monograph(r) for r in rows]

    def get_detail(self, ingredient_id: str) -> Optional[Dict[str, Any]]:
        row = self.db.query(Ingredient).filter(Ingredient.ingredient_id == ingredient_id).first()
        if not row:
            return None
        return self.serialize_monograph(row)

    def identify_token(self, raw_name: str) -> Dict[str, Any]:
        norm = normalize_inci_name(raw_name)
        canon = resolve_synonym(raw_name)
        row = self.db.query(Ingredient).filter(Ingredient.inci_name == norm).first()
        match_method = "exact_inci"
        if not row and canon != norm:
            row = self.db.query(Ingredient).filter(Ingredient.inci_name == canon).first()
            match_method = "verified_synonym"
        if not row:
            return {
                "original_text": raw_name,
                "normalized_inci": norm,
                "matched": False,
                "match_method": "unknown",
                "verification_status": "UNKNOWN",
                "categories": classify_multi_categories(norm),
                "knowledge_quality": "Unavailable in verified monograph database",
                "monograph": None,
            }
        return {
            "original_text": raw_name,
            "normalized_inci": row.inci_name,
            "matched": True,
            "match_method": match_method,
            "verification_status": "VERIFIED_DATABASE_MONOGRAPH",
            "categories": classify_multi_categories(row.inci_name, row.cosmetic_function),
            "knowledge_quality": "Database-derived & Literature-referenced",
            "monograph": self.serialize_monograph(row),
        }

    def serialize_monograph(self, ing: Ingredient) -> Dict[str, Any]:
        refs = (
            self.db.query(EvidenceReference)
            .filter(EvidenceReference.ingredient_id == ing.ingredient_id)
            .all()
        )
        syns = [k.title() for k, v in KNOWN_SYNONYMS.items() if v == ing.inci_name]
        return {
            "ingredient_id": ing.ingredient_id,
            "inci_name": ing.inci_name,
            "common_name": ing.common_name,
            "recognized_synonyms": syns,
            "ingredient_category": ing.ingredient_category,
            "categories": classify_multi_categories(ing.inci_name, ing.cosmetic_function),
            "cosmetic_function": ing.cosmetic_function,
            "benefits": ing.benefits,
            "mechanism_of_action": ing.mechanism_of_action,
            "potential_concerns": ing.potential_concerns,
            "concentration_information": ing.concentration_information or "Unavailable (not disclosed on standard INCI labels)",
            "ph_information": ing.ph_information or "Unavailable",
            "solubility_information": ing.solubility_information or "Unavailable",
            "evidence_level": ing.evidence_level,
            "data_source": ing.data_source,
            "last_verified_at": ing.last_verified_at,
            "provenance": {
                "data_source": ing.data_source,
                "last_verified_at": ing.last_verified_at,
                "knowledge_quality": "Verified database record with scientific/regulatory citations" if refs else "Database-derived monograph",
            },
            "evidence_references": [
                {
                    "id": r.id,
                    "title": r.source_title,
                    "authors_or_institution": r.author_or_institution,
                    "publication_date": r.publication_date,
                    "doi": r.doi,
                    "source_url": r.source_url,
                    "evidence_category": r.evidence_category,
                    "last_reviewed_at": r.last_reviewed_at,
                }
                for r in refs
            ],
        }
