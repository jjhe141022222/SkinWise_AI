from datetime import datetime, timezone
from typing import Any, Dict, List

from sqlalchemy.orm import Session

from app.models.tables import Product, RoutineItem, SkincareRoutine
from app.services.routines.routine_step_engine import evaluate_manual_order_warnings
from app.services.routines.safety.routine_safety_engine import RoutineSafetyEngine
from app.services.routines.safety.safety_constants import SAFETY_DISCLAIMER_ID


class RoutineService:
    """Routine serialization, step management, activation, and safety orchestration."""

    def __init__(self, db: Session):
        self.db = db

    def serialize_routine(self, routine: SkincareRoutine) -> Dict[str, Any]:
        products = {p.id: p for p in self.db.query(Product).all()}
        ordered_items = sorted(routine.items, key=lambda x: (x.routine_period, x.step_order))
        steps = []
        for item in ordered_items:
            prod = products.get(item.product_id)
            steps.append(
                {
                    "id": item.id,
                    "product_id": item.product_id,
                    "product_name": prod.name if prod else "Unknown Product",
                    "brand": prod.brand if prod else "",
                    "routine_period": item.routine_period,
                    "step_order": item.step_order,
                    "category": item.category,
                    "frequency": item.frequency,
                    "notes": item.notes,
                    "is_enabled": item.is_enabled,
                    "custom_schedule": item.custom_schedule_json,
                    "selection_reason": item.selection_reason,
                    "layering_reason": item.layering_reason,
                }
            )

        layering_warnings = evaluate_manual_order_warnings(steps)
        findings = [
            {
                "id": f.id,
                "rule_id": f.rule_id,
                "severity": f.severity,
                "affected_products": f.affected_products_json,
                "affected_ingredients": f.affected_ingredients_json,
                "explanation": f.explanation,
                "evidence_status": f.evidence_status,
                "recommended_action": f.recommended_action,
                "is_resolved": f.is_resolved,
            }
            for f in routine.safety_findings
        ]

        return {
            "id": routine.id,
            "user_id": routine.user_id,
            "skin_profile_id": routine.skin_profile_id,
            "name": routine.name,
            "description": routine.description,
            "time_of_day": routine.time_of_day,
            "is_active": routine.is_active,
            "routine_status": routine.routine_status,
            "routine_version": routine.routine_version,
            "source_type": routine.source_type,
            "explanation": routine.explanation_json,
            "activated_at": routine.activated_at.isoformat() if routine.activated_at else None,
            "created_at": routine.created_at.isoformat() if routine.created_at else None,
            "updated_at": routine.updated_at.isoformat() if routine.updated_at else None,
            "steps": steps,
            "layering_warnings": layering_warnings,
            "safety_findings": findings,
            "disclaimer": SAFETY_DISCLAIMER_ID,
        }

    def replace_steps(
        self, routine: SkincareRoutine, steps_payload: List[Dict[str, Any]]
    ) -> SkincareRoutine:
        # Increment version without touching historical RoutineStepLogs (which use ON DELETE SET NULL)
        routine.routine_version = (routine.routine_version or 1) + 1
        self.db.query(RoutineItem).filter(RoutineItem.routine_id == routine.id).delete()
        for idx, s in enumerate(steps_payload, start=1):
            self.db.add(
                RoutineItem(
                    routine_id=routine.id,
                    product_id=s["product_id"],
                    routine_period=s.get("routine_period", routine.time_of_day),
                    step_order=s.get("step_order", idx),
                    category=s.get("category", "Other"),
                    frequency=s.get("frequency", "Daily"),
                    notes=s.get("notes"),
                    is_enabled=s.get("is_enabled", True),
                    custom_schedule_json=s.get("custom_schedule", {}),
                    selection_reason=s.get("selection_reason"),
                    layering_reason=s.get("layering_reason"),
                )
            )
        self.db.flush()
        self.db.refresh(routine)
        RoutineSafetyEngine(self.db).analyze_routine(routine, persist=True)
        self.db.commit()
        self.db.refresh(routine)
        return routine

    def set_active_state(self, routine: SkincareRoutine, active: bool) -> SkincareRoutine:
        routine.is_active = active
        routine.routine_status = "active" if active else "inactive"
        if active:
            routine.activated_at = datetime.now(timezone.utc)
        self.db.commit()
        self.db.refresh(routine)
        return routine
