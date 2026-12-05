from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from datetime import datetime
from typing import List, Optional

from app.services.bpom.schemas import BpomCategoryCode, NormalizedBpomRecord


@dataclass
class BpomProviderResponse:
    provider_name: str
    available: bool
    records: List[NormalizedBpomRecord] = field(default_factory=list)
    is_stale: bool = False
    source_updated_at: Optional[datetime] = None
    official_portal_url: str = "https://cekbpom.pom.go.id/"
    error: Optional[str] = None


class BpomProvider(ABC):
    provider_name: str = "base"

    @abstractmethod
    def is_available(self) -> bool:
        """Return True if this provider is configured and ready."""

    @abstractmethod
    def lookup_by_registration(
        self, registration_number: str, category: BpomCategoryCode
    ) -> BpomProviderResponse:
        """Query official records by exact NIE / registration number."""

    @abstractmethod
    def search_records(
        self,
        product_name: Optional[str],
        brand: Optional[str],
        manufacturer: Optional[str],
        category: BpomCategoryCode,
    ) -> BpomProviderResponse:
        """Search official records by product identity fields."""
