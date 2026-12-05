from typing import Optional
from sqlalchemy.orm import Session

from app.services.bpom.base import BpomProviderResponse
from app.services.bpom.dataset_provider import DatasetSyncProvider
from app.services.bpom.fallback_provider import OfficialFallbackProvider
from app.services.bpom.matching_service import normalize_nie
from app.services.bpom.official_provider import OfficialSatuDataProvider
from app.services.bpom.schemas import BpomCategoryCode


class BpomSearchService:
    """Selects active BPOM provider (Official Satu Data -> Synced Snapshot -> Honest Fallback)."""

    def __init__(self, db: Session, official_provider: Optional[OfficialSatuDataProvider] = None):
        self.db = db
        self.official = official_provider or OfficialSatuDataProvider()
        self.dataset = DatasetSyncProvider(db)
        self.fallback = OfficialFallbackProvider()

    def active_provider(self):
        if self.official.is_available():
            return self.official
        if self.dataset.is_available():
            return self.dataset
        return self.fallback

    def lookup(
        self,
        registration_number: Optional[str],
        product_name: Optional[str],
        brand: Optional[str],
        manufacturer: Optional[str],
        category: BpomCategoryCode,
    ) -> BpomProviderResponse:
        provider = self.active_provider()
        norm_nie = normalize_nie(registration_number)
        if norm_nie:
            resp = provider.lookup_by_registration(norm_nie, category)
            if resp.records or not (product_name or brand):
                return resp
        return provider.search_records(product_name, brand, manufacturer, category)
