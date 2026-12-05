from datetime import date, datetime, timedelta, timezone
from typing import Any, Dict, List, Optional

from sqlalchemy.orm import Session

from app.core.exceptions import forbidden_error, not_found_error
from app.models.tables import (
    Product,
    RoutineDailyLog,
    RoutineItem,
    RoutineStepLog,
    SkincareRoutine,
)

try:
    from zoneinfo import ZoneInfo
except ImportError:  # pragma: no cover
    ZoneInfo = None  # type: ignore


def resolve_local_date(timezone_name: str = "UTC", target_date: Optional[date] = None) -> date:
    if target_date is not None:
        return target_date
    now_utc = datetime.now(timezone.utc)
    if ZoneInfo is not None and timezone_name:
        try:
            return now_utc.astimezone(ZoneInfo(timezone_name)).date()
        except Exception:
            pass
    return now_utc.date()


class RoutineTrackingService:
    """Persisted daily AM/PM routine checklist, completion/undo/skip logging & weekly consistency."""

    def __init__(self, db: Session):
        self.db = db

    def get_today_checklist(
        self,
        user_id: str,
        timezone_name: str = "Asia/Jakarta",
        target_date: Optional[date] = None,
    ) -> Dict[str, Any]:
        scheduled_date = resolve_local_date(timezone_name, target_date)
        active_routines = (
            self.db.query(SkincareRoutine)
            .filter(SkincareRoutine.user_id == user_id, SkincareRoutine.is_active.is_(True))
            .order_by(SkincareRoutine.updated_at.desc())
            .all()
        )
        products = {p.id: p for p in self.db.query(Product).all()}

        existing_logs = (
            self.db.query(RoutineStepLog)
            .filter(
                RoutineStepLog.user_id == user_id,
                RoutineStepLog.scheduled_date == scheduled_date,
            )
            .all()
        )
        logs_by_step = {lg.routine_step_id: lg for lg in existing_logs if lg.routine_step_id}

        am_steps: List[Dict[str, Any]] = []
        pm_steps: List[Dict[str, Any]] = []

        for routine in active_routines:
            for item in sorted(routine.items, key=lambda x: (x.routine_period, x.step_order)):
                if not item.is_enabled:
                    continue
                prod = products.get(item.product_id)
                log = logs_by_step.get(item.id)
                entry = {
                    "routine_id": routine.id,
                    "routine_name": routine.name,
                    "step_id": item.id,
                    "product_id": item.product_id,
                    "product_name": prod.name if prod else "Unknown Product",
                    "brand": prod.brand if prod else "",
                    "category": item.category,
                    "routine_period": item.routine_period,
                    "step_order": item.step_order,
                    "frequency": item.frequency,
                    "log_id": log.id if log else None,
                    "completion_status": log.completion_status if log else "pending",
                    "completed_at": log.completed_at.isoformat() if (log and log.completed_at) else None,
                    "user_notes": log.user_notes if log else None,
                }
                if item.routine_period == "PM":
                    pm_steps.append(entry)
                else:
                    am_steps.append(entry)

        all_steps = am_steps + pm_steps
        total = len(all_steps)
        completed = sum(1 for s in all_steps if s["completion_status"] == "completed")
        skipped = sum(1 for s in all_steps if s["completion_status"] == "skipped")
        pct = round((completed / total) * 100.0, 1) if total > 0 else 0.0

        # Weekly consistency from persisted logs only (last 7 days)
        week_start = scheduled_date - timedelta(days=6)
        week_logs = (
            self.db.query(RoutineDailyLog)
            .filter(
                RoutineDailyLog.user_id == user_id,
                RoutineDailyLog.scheduled_date >= week_start,
                RoutineDailyLog.scheduled_date <= scheduled_date,
            )
            .order_by(RoutineDailyLog.scheduled_date.desc())
            .all()
        )
        avg_weekly = (
            round(sum(w.completion_percentage for w in week_logs) / len(week_logs), 1)
            if week_logs
            else 0.0
        )

        return {
            "scheduled_date": scheduled_date.isoformat(),
            "timezone_name": timezone_name,
            "active_routine_count": len(active_routines),
            "am_steps": am_steps,
            "pm_steps": pm_steps,
            "summary": {
                "total_steps": total,
                "completed_steps": completed,
                "skipped_steps": skipped,
                "completion_percentage": pct,
                "weekly_logged_days": len({w.scheduled_date for w in week_logs}),
                "weekly_average_completion": avg_weekly,
            },
        }

    def log_step(
        self,
        user_id: str,
        routine_id: str,
        step_id: str,
        completion_status: str,
        scheduled_date: Optional[date] = None,
        timezone_name: str = "Asia/Jakarta",
        user_notes: Optional[str] = None,
    ) -> Dict[str, Any]:
        routine = self.db.query(SkincareRoutine).filter(SkincareRoutine.id == routine_id).first()
        if not routine:
            raise not_found_error("Routine")
        if routine.user_id != user_id:
            raise forbidden_error("Cannot log steps for another user's routine")

        step = (
            self.db.query(RoutineItem)
            .filter(RoutineItem.id == step_id, RoutineItem.routine_id == routine_id)
            .first()
        )
        if not step:
            raise not_found_error("Routine step")

        target_date = resolve_local_date(timezone_name, scheduled_date)
        daily_log = (
            self.db.query(RoutineDailyLog)
            .filter(
                RoutineDailyLog.user_id == user_id,
                RoutineDailyLog.routine_id == routine_id,
                RoutineDailyLog.scheduled_date == target_date,
            )
            .first()
        )
        if not daily_log:
            daily_log = RoutineDailyLog(
                user_id=user_id,
                routine_id=routine_id,
                routine_name_snapshot=routine.name,
                scheduled_date=target_date,
                timezone_name=timezone_name,
                total_steps=len([i for i in routine.items if i.is_enabled]),
            )
            self.db.add(daily_log)
            self.db.flush()

        prod = self.db.query(Product).filter(Product.id == step.product_id).first()
        step_log = (
            self.db.query(RoutineStepLog)
            .filter(
                RoutineStepLog.daily_log_id == daily_log.id,
                RoutineStepLog.routine_step_id == step_id,
            )
            .first()
        )
        now_utc = datetime.now(timezone.utc)
        if not step_log:
            step_log = RoutineStepLog(
                daily_log_id=daily_log.id,
                user_id=user_id,
                routine_id=routine_id,
                routine_step_id=step.id,
                product_id=step.product_id,
                product_name_snapshot=prod.name if prod else "Unknown Product",
                category_snapshot=step.category,
                routine_period=step.routine_period,
                scheduled_date=target_date,
                completion_status=completion_status,
                completed_at=now_utc if completion_status == "completed" else None,
                user_notes=user_notes,
            )
            self.db.add(step_log)
        else:
            step_log.completion_status = completion_status
            step_log.completed_at = now_utc if completion_status == "completed" else None
            if user_notes is not None:
                step_log.user_notes = user_notes

        self.db.flush()
        self._recalculate_daily_log(daily_log, routine)
        self.db.commit()
        self.db.refresh(step_log)
        self.db.refresh(daily_log)
        return self._serialize_step_log(step_log, daily_log)

    def update_step_log(
        self,
        user_id: str,
        log_id: str,
        completion_status: str,
        user_notes: Optional[str] = None,
    ) -> Dict[str, Any]:
        step_log = self.db.query(RoutineStepLog).filter(RoutineStepLog.id == log_id).first()
        if not step_log:
            raise not_found_error("Routine step log")
        if step_log.user_id != user_id:
            raise forbidden_error("Cannot modify another user's routine log")

        step_log.completion_status = completion_status
        step_log.completed_at = datetime.now(timezone.utc) if completion_status == "completed" else None
        if user_notes is not None:
            step_log.user_notes = user_notes

        daily_log = self.db.query(RoutineDailyLog).filter(RoutineDailyLog.id == step_log.daily_log_id).first()
        routine = (
            self.db.query(SkincareRoutine).filter(SkincareRoutine.id == step_log.routine_id).first()
            if step_log.routine_id
            else None
        )
        if daily_log:
            self._recalculate_daily_log(daily_log, routine)
        self.db.commit()
        self.db.refresh(step_log)
        return self._serialize_step_log(step_log, daily_log)

    def get_history(self, user_id: str, routine_id: str, limit: int = 30) -> List[Dict[str, Any]]:
        routine = self.db.query(SkincareRoutine).filter(SkincareRoutine.id == routine_id).first()
        if not routine:
            raise not_found_error("Routine")
        if routine.user_id != user_id:
            raise forbidden_error("Cannot access another user's routine logs")

        logs = (
            self.db.query(RoutineDailyLog)
            .filter(RoutineDailyLog.user_id == user_id, RoutineDailyLog.routine_id == routine_id)
            .order_by(RoutineDailyLog.scheduled_date.desc())
            .limit(limit)
            .all()
        )
        return [
            {
                "id": d.id,
                "routine_id": d.routine_id,
                "routine_name_snapshot": d.routine_name_snapshot,
                "scheduled_date": d.scheduled_date.isoformat(),
                "timezone_name": d.timezone_name,
                "total_steps": d.total_steps,
                "completed_steps": d.completed_steps,
                "skipped_steps": d.skipped_steps,
                "completion_percentage": d.completion_percentage,
                "step_logs": [self._serialize_step_log(sl, None) for sl in d.step_logs],
            }
            for d in logs
        ]

    def _recalculate_daily_log(
        self, daily_log: RoutineDailyLog, routine: Optional[SkincareRoutine]
    ) -> None:
        total = len([i for i in routine.items if i.is_enabled]) if routine else len(daily_log.step_logs)
        completed = sum(1 for s in daily_log.step_logs if s.completion_status == "completed")
        skipped = sum(1 for s in daily_log.step_logs if s.completion_status == "skipped")
        daily_log.total_steps = max(total, len(daily_log.step_logs))
        daily_log.completed_steps = completed
        daily_log.skipped_steps = skipped
        daily_log.completion_percentage = (
            round((completed / daily_log.total_steps) * 100.0, 1) if daily_log.total_steps > 0 else 0.0
        )

    def _serialize_step_log(
        self, sl: RoutineStepLog, daily_log: Optional[RoutineDailyLog]
    ) -> Dict[str, Any]:
        out: Dict[str, Any] = {
            "id": sl.id,
            "daily_log_id": sl.daily_log_id,
            "routine_id": sl.routine_id,
            "routine_step_id": sl.routine_step_id,
            "product_id": sl.product_id,
            "product_name_snapshot": sl.product_name_snapshot,
            "category_snapshot": sl.category_snapshot,
            "routine_period": sl.routine_period,
            "scheduled_date": sl.scheduled_date.isoformat(),
            "completion_status": sl.completion_status,
            "completed_at": sl.completed_at.isoformat() if sl.completed_at else None,
            "user_notes": sl.user_notes,
        }
        if daily_log:
            out["daily_completion_percentage"] = daily_log.completion_percentage
        return out
