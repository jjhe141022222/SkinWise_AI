from datetime import datetime, timezone
from sqlalchemy.orm import Session

from app.models.tables import BpomSourceSnapshot, BpomSyncJob
from app.services.bpom.matching_service import normalize_nie
from app.services.bpom.satudata_importer import is_official_bpom_source_url
from app.services.bpom.schemas import BpomSyncRequest


class BpomSyncService:
    """Controlled dataset synchronization with validation and safe rollback on failure."""

    @staticmethod
    def run_sync(payload: BpomSyncRequest, actor_user_id: str, db: Session) -> BpomSyncJob:
        job = BpomSyncJob(
            triggered_by_user_id=actor_user_id,
            provider_name="satudata_snapshot_sync",
            sync_mode=payload.sync_mode,
            dataset_version=payload.dataset_version,
            status="running",
        )
        db.add(job)
        db.flush()

        inserted = 0
        updated = 0
        try:
            source_url = (payload.official_source_url or "https://satudata.pom.go.id/").strip()
            if not is_official_bpom_source_url(source_url):
                raise ValueError("Refusing sync: official_source_url must be an HTTPS *.pom.go.id URL.")

            source_ts = payload.source_updated_at or datetime.now(timezone.utc)
            if payload.sync_mode == "full" and len(payload.records) == 0:
                raise ValueError("Refusing full sync with empty dataset to protect existing snapshots.")

            for rec in payload.records:
                norm_nie = normalize_nie(rec.registration_number)
                if not norm_nie or not rec.product_name.strip():
                    raise ValueError(f"Malformed BPOM record: {rec.registration_number}")

                payload_dict = rec.model_dump(mode="json")
                payload_dict["official_source_url"] = source_url
                official_label = f"Satu Data BPOM ({source_url})"[:160]

                existing = (
                    db.query(BpomSourceSnapshot)
                    .filter(BpomSourceSnapshot.registration_number == norm_nie)
                    .first()
                )
                if existing:
                    existing.category_code = rec.category_code.value
                    existing.product_name = rec.product_name.strip()
                    existing.brand = rec.brand
                    existing.registration_status = rec.registration_status
                    existing.issued_date = rec.issued_date
                    existing.expiration_date = rec.expiration_date
                    existing.applicant_name = rec.applicant_name
                    existing.manufacturer_name = rec.manufacturer_name
                    existing.dosage_form = rec.dosage_form
                    existing.packaging_info = rec.packaging_info
                    existing.composition_text = rec.composition_text
                    existing.official_source = official_label
                    existing.dataset_version = payload.dataset_version
                    existing.source_updated_at = source_ts
                    existing.retrieved_at = datetime.now(timezone.utc)
                    existing.raw_payload_json = payload_dict
                    updated += 1
                else:
                    db.add(
                        BpomSourceSnapshot(
                            registration_number=norm_nie,
                            category_code=rec.category_code.value,
                            product_name=rec.product_name.strip(),
                            brand=rec.brand,
                            registration_status=rec.registration_status,
                            issued_date=rec.issued_date,
                            expiration_date=rec.expiration_date,
                            applicant_name=rec.applicant_name,
                            manufacturer_name=rec.manufacturer_name,
                            dosage_form=rec.dosage_form,
                            packaging_info=rec.packaging_info,
                            composition_text=rec.composition_text,
                            official_source=official_label,
                            source_record_id=rec.source_record_id,
                            dataset_version=payload.dataset_version,
                            source_updated_at=source_ts,
                            raw_payload_json=payload_dict,
                        )
                    )
                    inserted += 1

            job.status = "completed"
            job.records_processed = len(payload.records)
            job.records_inserted = inserted
            job.records_updated = updated
            job.completed_at = datetime.now(timezone.utc)
            db.commit()
            db.refresh(job)
            return job
        except Exception as exc:
            db.rollback()
            failed_job = BpomSyncJob(
                triggered_by_user_id=actor_user_id,
                provider_name="satudata_snapshot_sync",
                sync_mode=payload.sync_mode,
                dataset_version=payload.dataset_version,
                status="failed",
                error_message=str(exc),
                completed_at=datetime.now(timezone.utc),
            )
            db.add(failed_job)
            db.commit()
            db.refresh(failed_job)
            return failed_job
