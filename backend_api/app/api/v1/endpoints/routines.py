from datetime import date
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.exceptions import forbidden_error, not_found_error
from app.db.session import get_db
from app.models.tables import Product, RoutineSafetyFinding, SkincareRoutine, User
from app.services.routines import (
    ROUTINE_CATEGORIES,
    RoutineGenerator,
    RoutineService,
    RoutineTrackingService,
)
from app.services.routines.safety.frequency_validator import validate_schedule_payload
from app.services.routines.safety.routine_safety_engine import RoutineSafetyEngine
from app.services.routines.safety.safety_constants import SAFETY_DISCLAIMER_ID

router = APIRouter(prefix="/routines", tags=["routines"])


class RoutineStepInput(BaseModel):
    product_id: str = Field(..., min_length=1, max_length=36)
    routine_period: str = Field(default="AM", pattern="^(AM|PM)$")
    step_order: int = Field(default=1, ge=1, le=50)
    category: str = Field(default="Other", max_length=60)
    frequency: str = Field(default="Daily", max_length=40)
    notes: Optional[str] = Field(default=None, max_length=1000)
    is_enabled: bool = True
    custom_schedule: Dict[str, Any] = Field(default_factory=dict)

    @field_validator("category")
    @classmethod
    def validate_category(cls, v: str) -> str:
        if v not in ROUTINE_CATEGORIES:
            raise ValueError(f"Invalid category '{v}'. Allowed: {', '.join(ROUTINE_CATEGORIES)}")
        return v

    @field_validator("frequency")
    @classmethod
    def validate_freq(cls, v: str) -> str:
        validate_schedule_payload(v, {})
        return v


class RoutineCreatePayload(BaseModel):
    name: str = Field(..., min_length=1, max_length=140)
    time_of_day: str = Field(default="AM", pattern="^(AM|PM)$")
    description: Optional[str] = Field(default=None, max_length=1000)
    steps: Optional[List[RoutineStepInput]] = Field(default=None, max_length=30)


class RoutineUpdatePayload(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=140)
    description: Optional[str] = Field(default=None, max_length=1000)
    time_of_day: Optional[str] = Field(default=None, pattern="^(AM|PM)$")
    steps: Optional[List[RoutineStepInput]] = Field(default=None, max_length=30)


class RoutineGeneratePayload(BaseModel):
    routine_name: Optional[str] = Field(default=None, max_length=140)
    save_routine: bool = True
    max_steps_per_period: int = Field(default=4, ge=1, le=8)


class RoutineStepLogCreatePayload(BaseModel):
    step_id: str = Field(..., min_length=1, max_length=36)
    completion_status: str = Field(..., pattern="^(pending|completed|skipped)$")
    scheduled_date: Optional[date] = None
    timezone_name: str = Field(default="Asia/Jakarta", max_length=64)
    user_notes: Optional[str] = Field(default=None, max_length=1000)


class RoutineStepLogUpdatePayload(BaseModel):
    completion_status: str = Field(..., pattern="^(pending|completed|skipped)$")
    user_notes: Optional[str] = Field(default=None, max_length=1000)


def _get_owned_routine(db: Session, routine_id: str, current_user: User) -> SkincareRoutine:
    routine = db.query(SkincareRoutine).filter(SkincareRoutine.id == routine_id).first()
    if not routine:
        raise not_found_error("Routine")
    if routine.user_id != current_user.id and current_user.role != "ADMIN":
        raise forbidden_error("Cannot access another user's routine")
    return routine


def _validate_steps(db: Session, steps: List[RoutineStepInput]) -> List[Dict[str, Any]]:
    validated: List[Dict[str, Any]] = []
    for s in steps:
        try:
            validate_schedule_payload(s.frequency, s.custom_schedule)
        except ValueError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc
        prod = db.query(Product).filter(Product.id == s.product_id).first()
        if not prod:
            raise HTTPException(status_code=404, detail=f"Product '{s.product_id}' not found")
        validated.append(s.model_dump())
    return validated


@router.post("/generate")
def generate_personalized_routine(
    payload: RoutineGeneratePayload,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return RoutineGenerator(db).generate_for_user(
        user_id=current_user.id,
        routine_name=payload.routine_name,
        save_routine=payload.save_routine,
        max_steps_per_period=payload.max_steps_per_period,
    )


@router.get("/today")
def get_today_routine_checklist(
    timezone_name: str = Query(default="Asia/Jakarta", max_length=64),
    scheduled_date: Optional[date] = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return RoutineTrackingService(db).get_today_checklist(
        user_id=current_user.id,
        timezone_name=timezone_name,
        target_date=scheduled_date,
    )


@router.put("/logs/{log_id}")
def update_routine_step_log(
    log_id: str,
    payload: RoutineStepLogUpdatePayload,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return RoutineTrackingService(db).update_step_log(
        user_id=current_user.id,
        log_id=log_id,
        completion_status=payload.completion_status,
        user_notes=payload.user_notes,
    )


@router.get("")
def list_my_routines(
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(SkincareRoutine)
        .filter(SkincareRoutine.user_id == current_user.id)
        .order_by(SkincareRoutine.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )
    svc = RoutineService(db)
    return [svc.serialize_routine(r) for r in rows]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_routine(
    payload: RoutineCreatePayload,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    validated_steps = _validate_steps(db, payload.steps) if payload.steps else []
    routine = SkincareRoutine(
        user_id=current_user.id,
        name=payload.name.strip(),
        description=payload.description.strip() if payload.description else None,
        time_of_day=payload.time_of_day,
        is_active=True,
        routine_status="active",
        source_type="manual",
    )
    db.add(routine)
    db.commit()
    db.refresh(routine)

    svc = RoutineService(db)
    if validated_steps:
        routine = svc.replace_steps(routine, validated_steps)
    return svc.serialize_routine(routine)


@router.get("/{routine_id}")
def get_routine_detail(
    routine_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    routine = _get_owned_routine(db, routine_id, current_user)
    return RoutineService(db).serialize_routine(routine)


@router.put("/{routine_id}")
def update_routine(
    routine_id: str,
    payload: RoutineUpdatePayload,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    routine = _get_owned_routine(db, routine_id, current_user)
    if payload.name is not None:
        routine.name = payload.name.strip()
    if payload.description is not None:
        routine.description = payload.description.strip() or None
    if payload.time_of_day is not None:
        routine.time_of_day = payload.time_of_day

    svc = RoutineService(db)
    if payload.steps is not None:
        validated = _validate_steps(db, payload.steps)
        routine = svc.replace_steps(routine, validated)
    else:
        db.commit()
        db.refresh(routine)
    return svc.serialize_routine(routine)


@router.delete("/{routine_id}")
def delete_routine(
    routine_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    routine = _get_owned_routine(db, routine_id, current_user)
    db.delete(routine)
    db.commit()
    return {"status": "deleted"}


@router.post("/{routine_id}/activate")
def activate_routine(
    routine_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    routine = _get_owned_routine(db, routine_id, current_user)
    svc = RoutineService(db)
    return svc.serialize_routine(svc.set_active_state(routine, True))


@router.post("/{routine_id}/deactivate")
def deactivate_routine(
    routine_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    routine = _get_owned_routine(db, routine_id, current_user)
    svc = RoutineService(db)
    return svc.serialize_routine(svc.set_active_state(routine, False))


@router.post("/{routine_id}/analyze")
def analyze_routine_safety(
    routine_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    routine = _get_owned_routine(db, routine_id, current_user)
    return RoutineSafetyEngine(db).analyze_routine(routine, persist=True)


@router.get("/{routine_id}/safety")
def get_routine_safety(
    routine_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    routine = _get_owned_routine(db, routine_id, current_user)
    findings = (
        db.query(RoutineSafetyFinding)
        .filter(RoutineSafetyFinding.routine_id == routine.id)
        .all()
    )
    return {
        "routine_id": routine.id,
        "total_findings": len(findings),
        "findings": [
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
            for f in findings
        ],
        "disclaimer": SAFETY_DISCLAIMER_ID,
    }


@router.post("/{routine_id}/logs", status_code=status.HTTP_201_CREATED)
def log_routine_step(
    routine_id: str,
    payload: RoutineStepLogCreatePayload,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return RoutineTrackingService(db).log_step(
        user_id=current_user.id,
        routine_id=routine_id,
        step_id=payload.step_id,
        completion_status=payload.completion_status,
        scheduled_date=payload.scheduled_date,
        timezone_name=payload.timezone_name,
        user_notes=payload.user_notes,
    )


@router.get("/{routine_id}/logs")
def get_routine_logs(
    routine_id: str,
    limit: int = Query(default=30, ge=1, le=90),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    logs = RoutineTrackingService(db).get_history(
        user_id=current_user.id,
        routine_id=routine_id,
        limit=limit,
    )
    return {"routine_id": routine_id, "items": logs, "count": len(logs)}
