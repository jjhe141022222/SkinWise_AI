from typing import Any, Dict, List, Optional

from sqlalchemy.orm import Session

from app.models.tables import Product, RoutineItem, SkincareRoutine, SkinProfile
from app.services.recommendations.recommendation_service import RecommendationService
from app.services.routines.routine_explainer import build_routine_explanation
from app.services.routines.routine_step_engine import compute_layer_priority, explain_step_position
from app.services.routines.safety.routine_safety_engine import RoutineSafetyEngine
from app.services.routines.safety.safety_constants import SAFETY_DISCLAIMER_ID


class RoutineGenerator:
    """Personalized AM/PM routine generator grounded in Phase 5 SkinProfile & Phase 6 Recommendations."""

    def __init__(self, db: Session):
        self.db = db

    def generate_for_user(
        self,
        user_id: str,
        routine_name: Optional[str] = None,
        save_routine: bool = True,
        max_steps_per_period: int = 4,
    ) -> Dict[str, Any]:
        profile: Optional[SkinProfile] = (
            self.db.query(SkinProfile)
            .filter(SkinProfile.user_id == user_id)
            .order_by(SkinProfile.generated_at.desc())
            .first()
        )
        if not profile:
            return {
                "status": "insufficient_profile",
                "routine": None,
                "message": (
                    "Lengkapi Skin Assessment (Phase 5) terlebih dahulu sebelum membuat rutinitas personal."
                ),
            }

        rec_run = RecommendationService(self.db).generate_for_user(user_id=user_id, max_limit=12)
        candidates = rec_run.get("results", [])

        products_by_id = {p.id: p for p in self.db.query(Product).all()}
        am_selected: List[Dict[str, Any]] = []
        pm_selected: List[Dict[str, Any]] = []
        missing_notes: List[str] = []

        if rec_run.get("missing_profile_or_data_note"):
            missing_notes.append(rec_run["missing_profile_or_data_note"])

        used_am_cats: set[str] = set()
        used_pm_cats: set[str] = set()

        for cand in candidates:
            prod = products_by_id.get(cand["product_id"])
            if not prod:
                continue
            cat = prod.category or "Other"
            has_exf_or_ret = any(
                "exfoliant" in " ".join(mi.get("categories", [])).lower()
                or "retinol" in mi.get("inci_name", "").lower()
                for mi in cand.get("matched_ingredients", [])
            )
            reason = (
                cand["why_recommended"][0]
                if cand.get("why_recommended")
                else "Dipilih karena relevan dengan profil dan tujuan perawatan kulit Anda."
            )

            # Assign to AM (avoid exfoliants/retinoids & duplicate categories)
            if (
                len(am_selected) < max_steps_per_period
                and not has_exf_or_ret
                and cat not in {"Sleeping Mask", "Exfoliant"}
                and cat not in used_am_cats
            ):
                freq = "Every morning" if cat == "Sunscreen" else "Daily"
                layer_info = explain_step_position(cat, has_instructions=bool(prod.estimated_ph_window))
                if layer_info["instructions_status"] == "unknown":
                    missing_notes.append(f"{prod.name}: instruksi pemakaian spesifik tidak tersedia.")
                am_selected.append({
                    "product": prod,
                    "category": cat,
                    "routine_period": "AM",
                    "frequency": freq,
                    "priority": compute_layer_priority(cat, prod.estimated_ph_window),
                    "selection_reason": reason,
                    "layering_reason": layer_info["layering_reason"],
                })
                used_am_cats.add(cat)

            # Assign to PM (skip Sunscreen, conservative frequency for Exfoliant/Retinol)
            if (
                len(pm_selected) < max_steps_per_period
                and cat != "Sunscreen"
                and cat not in used_pm_cats
            ):
                freq = "2 times per week" if (has_exf_or_ret or cat == "Exfoliant") else "Every evening"
                layer_info = explain_step_position(cat, has_instructions=bool(prod.estimated_ph_window))
                pm_selected.append({
                    "product": prod,
                    "category": cat,
                    "routine_period": "PM",
                    "frequency": freq,
                    "priority": compute_layer_priority(cat, prod.estimated_ph_window),
                    "selection_reason": reason,
                    "layering_reason": layer_info["layering_reason"],
                })
                used_pm_cats.add(cat)

        am_selected.sort(key=lambda x: x["priority"])
        pm_selected.sort(key=lambda x: x["priority"])

        # Build & persist routine if requested
        title = (routine_name or f"Personalized {profile.primary_skin_type} Routine").strip()[:140]
        routine = SkincareRoutine(
            user_id=user_id,
            skin_profile_id=profile.id,
            name=title,
            description=(
                f"Rutinitas AM/PM personal berdasarkan profil {profile.primary_skin_type}."
            ),
            time_of_day="AM",
            is_active=True,
            routine_status="active",
            source_type="generated",
        )
        self.db.add(routine)
        self.db.flush()

        for period_list in (am_selected, pm_selected):
            for idx, entry in enumerate(period_list, start=1):
                self.db.add(
                    RoutineItem(
                        routine_id=routine.id,
                        product_id=entry["product"].id,
                        routine_period=entry["routine_period"],
                        step_order=idx,
                        category=entry["category"],
                        frequency=entry["frequency"],
                        is_enabled=True,
                        selection_reason=entry["selection_reason"],
                        layering_reason=entry["layering_reason"],
                    )
                )

        self.db.flush()
        self.db.refresh(routine)

        safety_result = RoutineSafetyEngine(self.db).analyze_routine(routine, persist=save_routine)
        explanation = build_routine_explanation(
            profile=profile,
            am_steps=am_selected,
            pm_steps=pm_selected,
            safety_findings=safety_result["findings"],
            missing_notes=sorted(set(missing_notes)),
        )
        routine.explanation_json = explanation

        if save_routine:
            self.db.commit()
            self.db.refresh(routine)
        else:
            self.db.rollback()

        return {
            "status": "generated",
            "routine_id": routine.id if save_routine else None,
            "name": title,
            "skin_profile_id": profile.id,
            "explanation": explanation,
            "safety": safety_result,
            "disclaimer": SAFETY_DISCLAIMER_ID,
            "am_steps": [
                {
                    "product_id": e["product"].id,
                    "product_name": e["product"].name,
                    "brand": e["product"].brand,
                    "category": e["category"],
                    "routine_period": "AM",
                    "step_order": i,
                    "frequency": e["frequency"],
                    "selection_reason": e["selection_reason"],
                    "layering_reason": e["layering_reason"],
                }
                for i, e in enumerate(am_selected, start=1)
            ],
            "pm_steps": [
                {
                    "product_id": e["product"].id,
                    "product_name": e["product"].name,
                    "brand": e["product"].brand,
                    "category": e["category"],
                    "routine_period": "PM",
                    "step_order": i,
                    "frequency": e["frequency"],
                    "selection_reason": e["selection_reason"],
                    "layering_reason": e["layering_reason"],
                }
                for i, e in enumerate(pm_selected, start=1)
            ],
        }
