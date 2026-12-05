from typing import Any, Dict, List, Optional

from sqlalchemy.orm import Session

from app.models.tables import Product, ProductIngredient, RoutineSafetyFinding, SkincareRoutine, SkinProfile
from app.services.routines.safety.frequency_validator import check_frequency_and_schedule
from app.services.routines.safety.ingredient_conflict_checker import check_ingredient_conflicts
from app.services.routines.safety.irritation_risk_checker import check_irritation_risk
from app.services.routines.safety.safety_constants import SAFETY_DISCLAIMER_ID
from app.services.routines.safety.sensitivity_checker import check_user_sensitivities


class RoutineSafetyEngine:
    """Whole-routine safety engine evaluating conflicts, sensitivities, irritation load, and frequencies."""

    def __init__(self, db: Session):
        self.db = db

    def build_product_entries(self, routine: SkincareRoutine) -> List[Dict[str, Any]]:
        entries: List[Dict[str, Any]] = []
        for item in sorted(routine.items, key=lambda x: (x.routine_period, x.step_order)):
            if not item.is_enabled:
                continue
            product = self.db.query(Product).filter(Product.id == item.product_id).first()
            if not product:
                continue
            prod_ings = (
                self.db.query(ProductIngredient)
                .filter(ProductIngredient.product_id == product.id)
                .order_by(ProductIngredient.ingredient_order.asc())
                .all()
            )
            tokens = [pi.normalized_inci_name or pi.raw_ocr_text for pi in prod_ings]
            entries.append(
                {
                    "step_id": item.id,
                    "product_id": product.id,
                    "product_name": product.name,
                    "brand": product.brand,
                    "category": item.category,
                    "routine_period": item.routine_period,
                    "frequency": item.frequency,
                    "custom_schedule_json": item.custom_schedule_json,
                    "inci_tokens": tokens,
                }
            )
        return entries

    def analyze_routine(
        self,
        routine: SkincareRoutine,
        persist: bool = True,
    ) -> Dict[str, Any]:
        profile: Optional[SkinProfile] = None
        if routine.skin_profile_id:
            profile = self.db.query(SkinProfile).filter(SkinProfile.id == routine.skin_profile_id).first()
        if not profile:
            profile = (
                self.db.query(SkinProfile)
                .filter(SkinProfile.user_id == routine.user_id)
                .order_by(SkinProfile.generated_at.desc())
                .first()
            )

        entries = self.build_product_entries(routine)
        findings: List[Dict[str, Any]] = []
        findings.extend(check_ingredient_conflicts(entries))
        findings.extend(check_user_sensitivities(entries, profile))
        findings.extend(check_frequency_and_schedule(entries))
        findings.extend(check_irritation_risk(entries, profile))

        if persist:
            self.db.query(RoutineSafetyFinding).filter(
                RoutineSafetyFinding.routine_id == routine.id
            ).delete()
            for f in findings:
                self.db.add(
                    RoutineSafetyFinding(
                        routine_id=routine.id,
                        user_id=routine.user_id,
                        rule_id=f["rule_id"],
                        severity=f["severity"],
                        affected_products_json=f["affected_products"],
                        affected_ingredients_json=f["affected_ingredients"],
                        explanation=f["explanation"],
                        evidence_status=f["evidence_status"],
                        recommended_action=f["recommended_action"],
                    )
                )
            self.db.commit()

        return {
            "routine_id": routine.id,
            "total_findings": len(findings),
            "findings": findings,
            "disclaimer": SAFETY_DISCLAIMER_ID,
        }
