from datetime import datetime, timedelta, timezone
from typing import Optional
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.models.tables import BpomSourceSnapshot
from app.services.bpom.base import BpomProvider, BpomProviderResponse
from app.services.bpom.schemas import BpomCategoryCode, NormalizedBpomRecord


class DatasetSyncProvider(BpomProvider):
    """Queries synchronized official BPOM snapshots stored in bpom_source_snapshots."""

    provider_name = "synchronized_bpom_dataset"

    def __init__(self, db: Session):
        self.db = db

    def is_available(self) -> bool:
        return self.db.query(BpomSourceSnapshot).count() > 0

    @staticmethod
    def _is_snapshot_stale(ts: Optional[datetime]) -> bool:
        if ts is None:
            return True
        max_age = timedelta(days=get_settings().BPOM_DATASET_MAX_AGE_DAYS)
        aware_ts = ts if ts.tzinfo else ts.replace(tzinfo=timezone.utc)
        return (datetime.now(timezone.utc) - aware_ts) > max_age

    @staticmethod
    def _to_normalized(row: BpomSourceSnapshot) -> NormalizedBpomRecord:
        return NormalizedBpomRecord(
            registration_number=row.registration_number,
            product_name=row.product_name,
            brand=row.brand,
            category_code=BpomCategoryCode(row.category_code),
            registration_status=row.registration_status,
            issued_date=row.issued_date,
            expiration_date=row.expiration_date,
            applicant_name=row.applicant_name,
            manufacturer_name=row.manufacturer_name,
            dosage_form=row.dosage_form,
            packaging_info=row.packaging_info,
            composition_text=row.composition_text,
            official_source=row.official_source,
            official_record_url="https://cekbpom.pom.go.id/",
            source_record_id=row.source_record_id,
            retrieved_at=datetime.now(timezone.utc),
            source_updated_at=row.source_updated_at or row.retrieved_at,
            raw_payload=row.raw_payload_json,
        )

    def lookup_by_registration(
        self, registration_number: str, category: BpomCategoryCode
    ) -> BpomProviderResponse:
        if not self.is_available():
            return BpomProviderResponse(
                provider_name=self.provider_name,
                available=False,
                error="No synchronized BPOM official dataset snapshot loaded.",
            )
        row = (
            self.db.query(BpomSourceSnapshot)
            .filter(
                BpomSourceSnapshot.registration_number == registration_number,
                BpomSourceSnapshot.category_code == category.value,
            )
            .first()
        )
        if not row:
            return BpomProviderResponse(
                provider_name=self.provider_name,
                available=True,
                records=[],
            )
        stale = self._is_snapshot_stale(row.source_updated_at or row.retrieved_at)
        return BpomProviderResponse(
            provider_name=self.provider_name,
            available=True,
            records=[self._to_normalized(row)],
            is_stale=stale,
            source_updated_at=row.source_updated_at or row.retrieved_at,
        )

    def search_records(
        self,
        product_name: Optional[str],
        brand: Optional[str],
        manufacturer: Optional[str],
        category: BpomCategoryCode,
    ) -> BpomProviderResponse:
        if not self.is_available():
            return BpomProviderResponse(
                provider_name=self.provider_name,
                available=False,
                error="No synchronized BPOM official dataset snapshot loaded.",
            )
        q = self.db.query(BpomSourceSnapshot).filter(
            BpomSourceSnapshot.category_code == category.value
        )
        filters = []
        if product_name and product_name.strip():
            filters.append(BpomSourceSnapshot.product_name.ilike(f"%{product_name.strip()}%"))
        if brand and brand.strip():
            filters.append(BpomSourceSnapshot.brand.ilike(f"%{brand.strip()}%"))
        if manufacturer and manufacturer.strip():
            filters.append(BpomSourceSnapshot.manufacturer_name.ilike(f"%{manufacturer.strip()}%"))
        if filters:
            q = q.filter(or_(*filters))

        rows = q.limit(15).all()
        recs = [self._to_normalized(r) for r in rows]
        stale = any(self._is_snapshot_stale(r.source_updated_at or r.retrieved_at) for r in rows)
        latest_ts = max((r.source_updated_at or r.retrieved_at for r in rows), default=None)
        return BpomProviderResponse(
            provider_name=self.provider_name,
            available=True,
            records=recs,
            is_stale=stale,
            source_updated_at=latest_ts,
        )
