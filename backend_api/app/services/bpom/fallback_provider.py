from typing import Optional

from app.services.bpom.base import BpomProvider, BpomProviderResponse
from app.services.bpom.schemas import BpomCategoryCode


class OfficialFallbackProvider(BpomProvider):
    """
    Truthful fallback when no official BPOM API credentials or synchronized snapshots are active.
    Never fabricates a verified registration.
    """

    provider_name = "official_cekbpom_fallback"

    def is_available(self) -> bool:
        return False

    def lookup_by_registration(
        self, registration_number: str, category: BpomCategoryCode
    ) -> BpomProviderResponse:
        return BpomProviderResponse(
            provider_name=self.provider_name,
            available=False,
            official_portal_url="https://cekbpom.pom.go.id/",
            error=(
                f"Automated BPOM verification for {registration_number} ({category.value}) is unavailable "
                "without approved Satu Data BPOM credentials or a synchronized official snapshot. "
                "Verify manually at https://cekbpom.pom.go.id/."
            ),
        )

    def search_records(
        self,
        product_name: Optional[str],
        brand: Optional[str],
        manufacturer: Optional[str],
        category: BpomCategoryCode,
    ) -> BpomProviderResponse:
        return BpomProviderResponse(
            provider_name=self.provider_name,
            available=False,
            official_portal_url="https://cekbpom.pom.go.id/",
            error=(
                "Automated BPOM search is unavailable without approved Satu Data BPOM credentials "
                "or a synchronized official snapshot. Use https://cekbpom.pom.go.id/."
            ),
        )
