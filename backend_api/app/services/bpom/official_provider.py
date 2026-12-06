import time
from datetime import datetime, timezone
from typing import Optional
from urllib.parse import urlparse

import httpx

from app.core.config import get_settings
from app.services.bpom.base import BpomProvider, BpomProviderResponse
from app.services.bpom.satudata_importer import map_komoditi_to_category, parse_bpom_date
from app.services.bpom.schemas import BpomCategoryCode, NormalizedBpomRecord


class OfficialSatuDataProvider(BpomProvider):
    """
    Official BPOM Satu Data API adapter (satudata.pom.go.id).
    Requires approved credentials via BPOM_SATUDATA_API_URL & BPOM_SATUDATA_API_KEY.
    Enforces strict HTTPS *.pom.go.id allowlist, exponential backoff, and circuit breaker.
    """

    provider_name = "official_satudata_bpom"

    def __init__(self, timeout_sec: float = 8.0):
        self.timeout_sec = timeout_sec
        self._consecutive_failures = 0
        self._circuit_open_until = 0.0

    @staticmethod
    def _is_allowed_official_url(url: str) -> bool:
        if not url:
            return False
        parsed = urlparse(url)
        host = (parsed.hostname or "").lower()
        return parsed.scheme == "https" and (host == "pom.go.id" or host.endswith(".pom.go.id"))

    def is_available(self) -> bool:
        settings = get_settings()
        if time.monotonic() < self._circuit_open_until:
            return False
        return bool(
            settings.BPOM_SATUDATA_API_KEY
            and self._is_allowed_official_url(settings.BPOM_SATUDATA_API_URL)
        )

    def _request_with_backoff(self, params: dict) -> Optional[dict]:
        settings = get_settings()
        if not self.is_available():
            return None

        headers = {
            "Authorization": f"Bearer {settings.BPOM_SATUDATA_API_KEY}",
            "Accept": "application/json",
            "User-Agent": "SkinWiseAI/4.0",
        }
        delays = [0.25, 0.75]
        for attempt in range(len(delays) + 1):
            try:
                with httpx.Client(timeout=self.timeout_sec) as client:
                    resp = client.get(settings.BPOM_SATUDATA_API_URL, params=params, headers=headers)
                    resp.raise_for_status()
                    self._consecutive_failures = 0
                    return resp.json()
            except Exception:
                self._consecutive_failures += 1
                if self._consecutive_failures >= 3:
                    self._circuit_open_until = time.monotonic() + 60.0
                    return None
                if attempt < len(delays):
                    time.sleep(delays[attempt])
        return None

    def lookup_by_registration(
        self, registration_number: str, category: BpomCategoryCode
    ) -> BpomProviderResponse:
        if not self.is_available():
            return BpomProviderResponse(
                provider_name=self.provider_name,
                available=False,
                error="Official Satu Data BPOM API credentials are not configured.",
            )
        data = self._request_with_backoff(
            {"nie": registration_number, "category": category.value}
        )
        if data is None:
            return BpomProviderResponse(
                provider_name=self.provider_name,
                available=False,
                error="Official BPOM Satu Data API unreachable or circuit breaker open.",
            )
        rows = data.get("data") or []
        now = datetime.now(timezone.utc)
        records = []
        for r in rows:
            reg_no = str(r.get("nie") or registration_number)
            prod_name = str(r.get("nama_produk") or r.get("product_name") or "").strip()
            if not prod_name:
                continue
            status_val = str(r.get("status_produk") or r.get("status") or "").strip()
            if not status_val:
                continue
            applicant = r.get("pendaftar") or r.get("applicant")
            records.append(
                NormalizedBpomRecord(
                    registration_number=reg_no,
                    product_name=prod_name,
                    brand=r.get("merek") or r.get("brand"),
                    category_code=map_komoditi_to_category(r.get("nama_komoditi"), reg_no),
                    registration_status=status_val,
                    issued_date=parse_bpom_date(r.get("tanggal_terbit") or r.get("issued_date")),
                    expiration_date=parse_bpom_date(r.get("masa_berlaku") or r.get("expiration_date")),
                    applicant_name=applicant,
                    manufacturer_name=r.get("manufacturer") or applicant,
                    dosage_form=r.get("bentuk_sediaan") or r.get("dosage_form"),
                    packaging_info=r.get("kemasan") or r.get("packaging_info"),
                    official_source="Satu Data BPOM (https://satudata.pom.go.id/)",
                    official_record_url="https://cekbpom.pom.go.id/produk-kosmetika/",
                    source_record_id=str(r.get("id") or reg_no),
                    retrieved_at=now,
                    raw_payload=r,
                )
            )
        return BpomProviderResponse(
            provider_name=self.provider_name,
            available=True,
            records=records,
            source_updated_at=now,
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
                error="Official Satu Data BPOM API credentials are not configured.",
            )
        data = self._request_with_backoff(
            {
                "q": product_name or "",
                "brand": brand or "",
                "manufacturer": manufacturer or "",
                "category": category.value,
            }
        )
        if data is None:
            return BpomProviderResponse(
                provider_name=self.provider_name,
                available=False,
                error="Official BPOM Satu Data API unreachable.",
            )
        now = datetime.now(timezone.utc)
        rows = data.get("data") or []
        records = [
            NormalizedBpomRecord(
                registration_number=str(r.get("nie") or ""),
                product_name=str(r.get("product_name") or ""),
                brand=r.get("brand"),
                category_code=category,
                registration_status=str(r.get("status") or "Unknown"),
                applicant_name=r.get("applicant"),
                manufacturer_name=r.get("manufacturer"),
                official_source="Satu Data BPOM (satudata.pom.go.id)",
                source_record_id=str(r.get("id") or ""),
                retrieved_at=now,
                raw_payload=r,
            )
            for r in rows
            if r.get("nie") and r.get("product_name")
        ]
        return BpomProviderResponse(
            provider_name=self.provider_name,
            available=True,
            records=records,
            source_updated_at=now,
        )
