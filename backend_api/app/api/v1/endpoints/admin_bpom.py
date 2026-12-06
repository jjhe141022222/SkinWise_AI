from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.dependencies import require_admin
from app.db.session import get_db
from app.models.tables import User
from app.services.bpom.satudata_importer import SatuDataMasterProdukImporter
from app.services.bpom.schemas import BpomSyncRequest
from app.services.bpom.sync_service import BpomSyncService

router = APIRouter(prefix="/admin/bpom", tags=["admin-bpom"])


class SatuDataImportRequest(BaseModel):
    source_url: str = Field(default="https://satudata.pom.go.id/", max_length=255)
    file_format: str = Field(default="csv", pattern="^(csv|json)$")
    content: str = Field(..., min_length=1)
    sync_mode: str = Field(default="incremental", pattern="^(incremental|full)$")
    dataset_version: str = Field(default="satudata-master-produk", max_length=64)
    cosmetics_only: bool = True
    source_updated_at: Optional[datetime] = None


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


@router.post("/import-satudata")
def import_satudata_master_produk(
    payload: SatuDataImportRequest,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    try:
        sync_req, stats = SatuDataMasterProdukImporter.parse_and_build_sync_request(
            content=payload.content,
            file_format=payload.file_format,
            source_url=payload.source_url,
            dataset_version=payload.dataset_version,
            sync_mode=payload.sync_mode,
            cosmetics_only=payload.cosmetics_only,
            source_updated_at=payload.source_updated_at,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    job = BpomSyncService.run_sync(sync_req, actor_user_id=admin_user.id, db=db)
    return {
        "job_id": job.id,
        "status": job.status,
        "source_url": sync_req.official_source_url,
        "dataset_version": job.dataset_version,
        "import_stats": stats,
        "records_processed": job.records_processed,
        "records_inserted": job.records_inserted,
        "records_updated": job.records_updated,
        "error_message": job.error_message,
        "completed_at": job.completed_at,
    }
