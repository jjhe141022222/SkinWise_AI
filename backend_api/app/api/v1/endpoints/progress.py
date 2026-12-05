from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, Query, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.exceptions import forbidden_error, not_found_error
from app.db.session import get_db
from app.models.tables import SkinAnalysis, SkinProgressRecord, User

router = APIRouter(prefix="/progress", tags=["progress"])


class CreateProgressRecordRequest(BaseModel):
    self_reported_changes: str = Field(..., min_length=2, max_length=2000)
    notes: Optional[str] = Field(default=None, max_length=2000)
    recorded_date: Optional[date] = None
    assessment_id: Optional[str] = Field(default=None, max_length=36)


@router.get("")
def list_skin_progress(
    limit: int = Query(default=30, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    records = (
        db.query(SkinProgressRecord)
        .filter(SkinProgressRecord.user_id == current_user.id)
        .order_by(SkinProgressRecord.recorded_date.desc(), SkinProgressRecord.created_at.desc())
        .limit(limit)
        .all()
    )
    analyses = (
        db.query(SkinAnalysis)
        .filter(SkinAnalysis.user_id == current_user.id, SkinAnalysis.deleted_at.is_(None))
        .order_by(SkinAnalysis.created_at.desc())
        .limit(limit)
        .all()
    )
    return {
        "progress_records": [
            {
                "id": r.id,
                "recorded_date": r.recorded_date.isoformat(),
                "self_reported_changes": r.self_reported_changes,
                "notes": r.notes,
                "assessment_id": r.assessment_id,
                "created_at": r.created_at.isoformat() if r.created_at else None,
            }
            for r in records
        ],
        "skin_analyses": [
            {
                "analysis_id": a.id,
                "status": a.status,
                "provider_name": a.provider_name,
                "quality_metrics": a.quality_metrics_json,
                "findings_count": len(a.findings),
                "created_at": a.created_at.isoformat() if a.created_at else None,
            }
            for a in analyses
        ],
        "disclaimer": (
            "Catatan progres mencerminkan pengamatan pribadi dan riwayat analisis non-diagnostik; "
            "perbedaan pencahayaan/kamera bukan bukti perbaikan atau perburukan klinis."
        ),
    }


@router.post("", status_code=status.HTTP_201_CREATED)
def create_progress_record(
    payload: CreateProgressRecordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = SkinProgressRecord(
        user_id=current_user.id,
        assessment_id=payload.assessment_id,
        recorded_date=payload.recorded_date or date.today(),
        self_reported_changes=payload.self_reported_changes.strip(),
        notes=payload.notes.strip() if payload.notes else None,
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return {
        "id": rec.id,
        "recorded_date": rec.recorded_date.isoformat(),
        "self_reported_changes": rec.self_reported_changes,
        "notes": rec.notes,
        "created_at": rec.created_at.isoformat() if rec.created_at else None,
    }


@router.delete("/{record_id}")
def delete_progress_record(
    record_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = db.query(SkinProgressRecord).filter(SkinProgressRecord.id == record_id).first()
    if not rec:
        raise not_found_error("Progress record")
    if rec.user_id != current_user.id and current_user.role != "ADMIN":
        raise forbidden_error("Cannot delete another user's progress record")
    db.delete(rec)
    db.commit()
    return {"status": "deleted"}
