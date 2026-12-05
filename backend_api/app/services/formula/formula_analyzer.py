from typing import Any, Dict, List, Optional
from sqlalchemy.orm import Session

from app.models.tables import FormulaAnalysis, SkinProfile
from app.services.formula.inci_parser import parse_formula_inci
from app.services.formula.ingredient_interactions import evaluate_formula_interactions
from app.services.ingredients.ingredient_intelligence import IngredientIntelligenceService


class FormulaAnalysisService:
    """Holistic cosmetic formulation analysis grounded in verified monographs & optional SkinProfile."""

    def __init__(self, db: Session):
        self.db = db
        self.ing_svc = IngredientIntelligenceService(db)

    def analyze(
        self,
        raw_inci_text: str,
        user_id: str,
        source_type: str = "manual",
        product_name: Optional[str] = None,
        product_id: Optional[str] = None,
        scan_id: Optional[str] = None,
        skin_profile: Optional[SkinProfile] = None,
    ) -> Dict[str, Any]:
        parsed = parse_formula_inci(raw_inci_text)
        breakdown: List[Dict[str, Any]] = []
        unknown_tokens: List[str] = []
        normalized_list: List[str] = []
        category_counts: Dict[str, int] = {}

        for item in parsed["items"]:
            ident = self.ing_svc.identify_token(item["original_text"])
            normalized_list.append(ident["normalized_inci"])
            for cat in ident["categories"]:
                category_counts[cat] = category_counts.get(cat, 0) + 1
            if not ident["matched"]:
                unknown_tokens.append(item["original_text"])

            breakdown.append({
                "sequence": item["sequence"],
                "original_text": item["original_text"],
                "normalized_inci": ident["normalized_inci"],
                "matched": ident["matched"],
                "match_method": ident["match_method"],
                "verification_status": ident["verification_status"],
                "is_duplicate": item["is_duplicate"],
                "categories": ident["categories"],
                "cosmetic_function": ident["monograph"]["cosmetic_function"] if ident["monograph"] else "Unavailable",
                "limitations": ident["monograph"]["concentration_information"] if ident["monograph"] else "Ingredient not in verified monograph DB.",
            })

        # Formula-level holistic characteristics
        formula_findings: List[str] = []
        if category_counts.get("Humectants", 0) >= 2:
            formula_findings.append("Hydration-supporting formulation (multiple humectants present)")
        if category_counts.get("Emollients", 0) >= 1 or category_counts.get("Occlusives", 0) >= 1:
            formula_findings.append("Emollient / barrier-conditioning support")
        if category_counts.get("Exfoliants", 0) >= 1:
            formula_findings.append("Exfoliating formulation (frequency & pH context important)")
        if category_counts.get("Antioxidants", 0) >= 1:
            formula_findings.append("Antioxidant-containing formulation")
        if category_counts.get("Fragrances", 0) >= 1:
            formula_findings.append("Fragrance-containing formulation")
        if not formula_findings:
            formula_findings.append("Formulation characteristics require additional ingredient/concentration context")

        interactions = evaluate_formula_interactions(normalized_list, skin_profile=skin_profile)

        # Personalized narrative notes grounded in Phase 5 SkinProfile
        personalized_notes: List[str] = []
        if skin_profile is not None:
            goals_str = " ".join(skin_profile.skincare_goals_json or []).lower()
            if ("hydration" in goals_str or "barrier" in goals_str) and category_counts.get("Humectants", 0) >= 1:
                personalized_notes.append("Relevan dengan prioritas hidrasi dan dukungan skin barrier Anda.")
            if category_counts.get("Skin-soothing agents", 0) >= 1 or "CERAMIDE NP" in normalized_list:
                personalized_notes.append("Mengandung bahan yang dapat mendukung perawatan skin barrier.")
            if unknown_tokens:
                personalized_notes.append(
                    "Kecocokan penuh belum dapat ditentukan karena terdapat bahan yang belum terindeks atau informasi konsentrasi tidak tersedia."
                )
        else:
            personalized_notes.append("Lengkapi Skin Assessment (Phase 5) untuk personalisasi profil kulit.")

        result_payload = {
            "product_name": product_name or "Custom INCI Formula",
            "source_type": source_type,
            "total_ingredients": len(breakdown),
            "recognized_count": len(breakdown) - len(unknown_tokens),
            "unknown_count": len(unknown_tokens),
            "unknown_ingredients": unknown_tokens,
            "formula_findings": formula_findings,
            "category_distribution": category_counts,
            "interactions": interactions,
            "personalized_notes": personalized_notes,
            "breakdown": breakdown,
            "limitations": [
                "INCI listing order does not disclose exact % concentrations of individual ingredients.",
                "Presence of a beneficial ingredient does not guarantee finished-product efficacy or tolerance.",
            ],
        }

        row = FormulaAnalysis(
            user_id=user_id,
            product_id=product_id,
            scan_id=scan_id,
            skin_profile_id=skin_profile.id if skin_profile else None,
            source_type=source_type,
            product_name=product_name,
            original_input_text=raw_inci_text,
            normalized_inci_list_json=normalized_list,
            analysis_result_json=result_payload,
        )
        self.db.add(row)
        self.db.commit()
        self.db.refresh(row)

        return {
            "analysis_id": row.id,
            "skin_profile_id": row.skin_profile_id,
            "analysis_version": row.analysis_version,
            "created_at": row.created_at,
            **result_payload,
        }
