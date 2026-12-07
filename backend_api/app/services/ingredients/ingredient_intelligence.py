from difflib import get_close_matches
from typing import Any, Dict, List, Optional
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models.tables import EvidenceReference, Ingredient, IngredientSynonym
from app.services.ingredients.ingredient_classifier import classify_multi_categories
from app.services.ingredients.ingredient_normalizer import KNOWN_SYNONYMS, normalize_inci_name, resolve_synonym


class IngredientIntelligenceService:
    """Centralized ingredient identification, multi-category classification, and provenance service."""

    def __init__(self, db: Session):
        self.db = db

    def search(self, q: Optional[str] = None, category: Optional[str] = None, limit: int = 50, offset: int = 0) -> List[Dict[str, Any]]:
        query = self.db.query(Ingredient)
        if q and q.strip():
            raw_q = q.strip()
            like = f"%{raw_q}%"
            resolved = resolve_synonym(raw_q)
            syn_ing_ids = [
                row[0]
                for row in self.db.query(IngredientSynonym.ingredient_id)
                .filter(IngredientSynonym.normalized_text.ilike(like))
                .all()
            ]
            conds = [
                Ingredient.inci_name.ilike(like),
                Ingredient.inci_name == resolved,
                Ingredient.common_name.ilike(like),
                Ingredient.cosmetic_function.ilike(like),
                Ingredient.ingredient_category.ilike(like),
                Ingredient.benefits.ilike(like),
            ]
            if syn_ing_ids:
                conds.append(Ingredient.ingredient_id.in_(syn_ing_ids))
            query = query.filter(or_(*conds))
        if category and category.strip():
            query = query.filter(Ingredient.ingredient_category.ilike(f"%{category.strip()}%"))
        rows = query.order_by(Ingredient.inci_name.asc()).offset(offset).limit(limit).all()

        # Typo tolerance fallback when exact/LIKE search returns very few hits
        if q and len(q.strip()) >= 4 and len(rows) < 2 and offset == 0:
            all_ings = self.db.query(Ingredient).all()
            candidates: Dict[str, Ingredient] = {}
            for ing in all_ings:
                candidates[ing.inci_name.lower()] = ing
                candidates[ing.common_name.lower()] = ing
            for syn_norm, ing_id in self.db.query(
                IngredientSynonym.normalized_text, IngredientSynonym.ingredient_id
            ).all():
                match_ing = next((i for i in all_ings if i.ingredient_id == ing_id), None)
                if match_ing and syn_norm:
                    candidates[syn_norm.lower()] = match_ing
            close_keys = get_close_matches(q.strip().lower(), list(candidates.keys()), n=8, cutoff=0.64)
            seen_ids = {r.ingredient_id for r in rows}
            for k in close_keys:
                ing = candidates[k]
                if ing.ingredient_id not in seen_ids and (
                    not category or category.strip().lower() in (ing.ingredient_category or "").lower()
                ):
                    rows.append(ing)
                    seen_ids.add(ing.ingredient_id)
                    if len(rows) >= limit:
                        break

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
        db_syns = [
            s.synonym_text
            for s in self.db.query(IngredientSynonym)
            .filter(IngredientSynonym.ingredient_id == ing.ingredient_id)
            .all()
        ]
        syns = sorted({*[k.title() for k, v in KNOWN_SYNONYMS.items() if v == ing.inci_name], *db_syns})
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
