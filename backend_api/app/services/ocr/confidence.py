import re
from difflib import SequenceMatcher
from typing import Any, Dict, List, Optional
from sqlalchemy.orm import Session

from app.models.tables import Ingredient
from app.services.ingredients.ingredient_normalizer import (
    KNOWN_SYNONYMS,
    lookup_synonym,
    normalize_inci_name,
    strip_parens,
)

# Backwards-compatible alias for any callers importing normalize_candidate / SYNONYM_MAP
SYNONYM_MAP = KNOWN_SYNONYMS
normalize_candidate = normalize_inci_name


class InciNormalizerAndMatcher:
    """
    Matches extracted OCR tokens against the database Ingredient table and verified synonyms.
    Strictly separates OCR confidence from Matching confidence.
    """

    def __init__(self, db: Optional[Session] = None):
        self.db_by_inci: Dict[str, Ingredient] = {}
        self.db_by_common: Dict[str, Ingredient] = {}
        if db is not None:
            for ing in db.query(Ingredient).all():
                self.db_by_inci[ing.inci_name.upper()] = ing
                self.db_by_common[ing.common_name.lower()] = ing

    def match_token(
        self,
        raw_ocr_text: str,
        ocr_confidence: Optional[float],
        sequence_order: int,
        is_duplicate: bool = False,
    ) -> Dict[str, Any]:
        candidate = normalize_inci_name(raw_ocr_text)
        base_name = strip_parens(candidate)
        synonym_target = lookup_synonym(raw_ocr_text)

        matched_id: Optional[str] = None
        match_method = "none"
        matching_conf = 0.0
        status = "UNKNOWN"

        if candidate in self.db_by_inci:
            ing = self.db_by_inci[candidate]
            matched_id = ing.ingredient_id
            match_method = "exact_inci"
            matching_conf = 1.0
            status = "EXACT_MATCH"
        elif base_name in self.db_by_inci:
            ing = self.db_by_inci[base_name]
            matched_id = ing.ingredient_id
            match_method = "exact_inci_stripped_parens"
            matching_conf = 0.98
            status = "EXACT_MATCH"
        elif synonym_target is not None:
            ing = self.db_by_inci.get(synonym_target)
            candidate = synonym_target
            if ing is not None:
                matched_id = ing.ingredient_id
                match_method = "verified_synonym"
                matching_conf = 0.95
                status = "VERIFIED_SYNONYM"
            else:
                # Linguistic synonym recognized, but target INCI is not in DB: never assign VERIFIED_SYNONYM
                matched_id = None
                match_method = "unresolved_synonym"
                matching_conf = 0.0
                status = "UNKNOWN"
        elif base_name.lower() in self.db_by_common:
            ing = self.db_by_common[base_name.lower()]
            matched_id = ing.ingredient_id
            match_method = "common_name"
            matching_conf = 0.92
            candidate = ing.inci_name
            status = "VERIFIED_SYNONYM"
        else:
            # Constrained fuzzy match: never auto-confirm; surface as PROBABLE_MATCH or AMBIGUOUS
            best_score = 0.0
            best_ing: Optional[Ingredient] = None
            second_score = 0.0
            for inci_key, ing in self.db_by_inci.items():
                score = SequenceMatcher(None, base_name, inci_key).ratio()
                if score > best_score:
                    second_score = best_score
                    best_score = score
                    best_ing = ing
                elif score > second_score:
                    second_score = score

            if best_ing is not None and best_score >= 0.84:
                matched_id = best_ing.ingredient_id
                matching_conf = round(best_score, 4)
                match_method = "fuzzy_candidate"
                if best_score - second_score < 0.04:
                    status = "AMBIGUOUS"
                else:
                    status = "PROBABLE_MATCH"

        low_ocr = ocr_confidence is not None and ocr_confidence < 0.78
        suspicious_segmentation = (
            ". " in raw_ocr_text
            or len(raw_ocr_text) > 60
            or len(raw_ocr_text.split()) > 6
        )
        return {
            "sequence": sequence_order,
            "original_ocr_text": raw_ocr_text,
            "normalized_candidate": candidate,
            "matched_ingredient_id": matched_id,
            "match_method": match_method,
            "ocr_confidence": round(ocr_confidence, 4) if ocr_confidence is not None else None,
            "matching_confidence": round(matching_conf, 4),
            "verification_status": status,
            "needs_review": bool(
                low_ocr
                or suspicious_segmentation
                or status in ("PROBABLE_MATCH", "AMBIGUOUS", "UNKNOWN")
            ),
            "is_duplicate": is_duplicate,
        }


def compare_engine_tokens(primary: List[str], secondary: List[str]) -> List[Dict[str, Any]]:
    """Preserve engine disagreements rather than silently merging or discarding."""
    disputed: List[Dict[str, Any]] = []
    if not secondary:
        return disputed
    max_len = max(len(primary), len(secondary))
    for idx in range(min(len(primary), len(secondary))):
        a = primary[idx].strip()
        b = secondary[idx].strip()
        if a.lower() != b.lower():
            ratio = SequenceMatcher(None, a.lower(), b.lower()).ratio()
            disputed.append({
                "sequence": idx + 1,
                "primary_reading": a,
                "secondary_reading": b,
                "similarity": round(ratio, 3),
                "requires_confirmation": True,
            })
    if len(primary) != len(secondary):
        disputed.append({
            "sequence": max_len,
            "primary_count": len(primary),
            "secondary_count": len(secondary),
            "requires_confirmation": True,
        })
    return disputed
