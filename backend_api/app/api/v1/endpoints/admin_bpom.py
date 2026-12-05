from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import require_admin
from app.db.session import get_db
from app.models.tables import User
from app.services.bpom.schemas import BpomSyncRequest
from app.services.bpom.sync_service import BpomSyncService

router = APIRouter(prefix="/admin/bpom", tags=["admin-bpom"])


@router.post("/sync")
def trigger_bpom_dataset_sync(
    payload: BpomSyncRequest,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    job = BpomSyncService.run_sync(payload, actor_user_id=admin_user.id, db=db)
    return {
        "job_id": job.id,
        "status": job.status,
        "sync_mode": job.sync_mode,
        "dataset_version": job.dataset_version,
        "records_processed": job.records_processed,
        "records_inserted": job.records_inserted,
        "records_updated": job.records_updated,
        "error_message": job.error_message,
        "completed_at": job.completed_at,
    }
