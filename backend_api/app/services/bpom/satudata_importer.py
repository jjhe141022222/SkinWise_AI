import csv
import io
import json
from datetime import date, datetime, timezone
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import urlparse

from app.services.bpom.matching_service import normalize_nie
from app.services.bpom.schemas import BpomCategoryCode, BpomSyncRecordIn, BpomSyncRequest


def is_official_bpom_source_url(url: str) -> bool:
    if not url or not isinstance(url, str):
        return False
    parsed = urlparse(url.strip())
    host = (parsed.hostname or "").lower()
    return parsed.scheme == "https" and (host == "pom.go.id" or host.endswith(".pom.go.id"))


def parse_bpom_date(val: Any) -> Optional[date]:
    if not val:
        return None
    if isinstance(val, date) and not isinstance(val, datetime):
        return val
    text = str(val).strip()
    if not text or text.lower() in {"-", "null", "none", "n/a"}:
        return None
    for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%Y/%m/%d"):
        try:
            return datetime.strptime(text[:10], fmt).date()
        except ValueError:
            continue
    return None


def map_komoditi_to_category(komoditi: Optional[str], reg_no: str) -> BpomCategoryCode:
    k = (komoditi or "").strip().lower()
    if "kosmetik" in k:
        return BpomCategoryCode.KO
    if "tradisional" in k or "alam" in k:
        return BpomCategoryCode.OT
    if "suplemen" in k:
        return BpomCategoryCode.SK
    if "pangan" in k:
        return BpomCategoryCode.PO
    if "kuasi" in k:
        return BpomCategoryCode.OK
    if "obat" in k:
        return BpomCategoryCode.OB
    norm = normalize_nie(reg_no)
    if norm.startswith(("NA", "NB", "NC", "ND", "NE")):
        return BpomCategoryCode.KO
    return BpomCategoryCode.KO


def map_satudata_row_to_sync_record(raw: Dict[str, Any]) -> Tuple[Optional[BpomSyncRecordIn], Optional[str]]:
    """
    Map an official Satu Data BPOM 'APP - Master Produk' row into BpomSyncRecordIn.
    Official 12 columns:
      nama_produk, nie, tanggal_terbit, masa_berlaku, nama_komoditi,
      bentuk_sediaan, kemasan, pendaftar, negara_pendaftar,
      khasiat_produk, status_produk, nama_aplikasi
    Returns (record, skip_reason). Never fabricates missing NIE or product name.
    """
    norm_keys = {str(k).strip().lower(): v for k, v in raw.items()}

    raw_nie = norm_keys.get("nie") or norm_keys.get("registration_number") or norm_keys.get("nomor_registrasi")
    raw_name = norm_keys.get("nama_produk") or norm_keys.get("product_name")
    nie = normalize_nie(str(raw_nie or ""))
    product_name = str(raw_name or "").strip()

    if not nie or not product_name:
        return None, "missing_nie_or_product_name"

    komoditi = norm_keys.get("nama_komoditi") or norm_keys.get("komoditi")
    cat = map_komoditi_to_category(str(komoditi or ""), nie)

    status_val = str(
        norm_keys.get("status_produk")
        or norm_keys.get("status")
        or norm_keys.get("registration_status")
        or ""
    ).strip()
    if not status_val:
        return None, "missing_registration_status"

    issued_date = parse_bpom_date(norm_keys.get("tanggal_terbit") or norm_keys.get("issued_date"))
    exp_date = parse_bpom_date(norm_keys.get("masa_berlaku") or norm_keys.get("expiration_date"))
    applicant = str(norm_keys.get("pendaftar") or norm_keys.get("applicant") or "").strip() or None
    brand = str(norm_keys.get("merek") or norm_keys.get("brand") or "").strip() or None
    dosage = str(norm_keys.get("bentuk_sediaan") or norm_keys.get("dosage_form") or "").strip() or None
    packaging = str(norm_keys.get("kemasan") or norm_keys.get("packaging_info") or "").strip() or None
    source_id = str(norm_keys.get("id") or nie).strip()

    return (
        BpomSyncRecordIn(
            registration_number=nie,
            product_name=product_name,
            brand=brand,
            category_code=cat,
            registration_status=status_val,
            issued_date=issued_date,
            expiration_date=exp_date,
            applicant_name=applicant,
            manufacturer_name=applicant,
            dosage_form=dosage,
            packaging_info=packaging,
            source_record_id=source_id,
        ),
        None,
    )


class SatuDataMasterProdukImporter:
    """
    Imports official 'APP - Master Produk' CSV or JSON datasets exported from satudata.pom.go.id.
    Refuses non-official source URLs and incomplete records without fabricating status.
    """

    @staticmethod
    def parse_and_build_sync_request(
        *,
        content: str,
        file_format: str,
        source_url: str,
        dataset_version: str = "satudata-master-produk",
        sync_mode: str = "incremental",
        cosmetics_only: bool = True,
        source_updated_at: Optional[datetime] = None,
    ) -> Tuple[BpomSyncRequest, Dict[str, int]]:
        if not is_official_bpom_source_url(source_url):
            raise ValueError(
                "Dataset source_url must be an official BPOM HTTPS URL (*.pom.go.id), e.g. https://satudata.pom.go.id/."
            )

        fmt = file_format.strip().lower()
        rows: List[Dict[str, Any]] = []
        if fmt == "csv":
            reader = csv.DictReader(io.StringIO(content.lstrip("\ufeff")))
            rows = [dict(r) for r in reader]
        elif fmt == "json":
            parsed = json.loads(content)
            if isinstance(parsed, dict) and isinstance(parsed.get("data"), list):
                rows = [r for r in parsed["data"] if isinstance(r, dict)]
            elif isinstance(parsed, list):
                rows = [r for r in parsed if isinstance(r, dict)]
            else:
                raise ValueError("JSON dataset must be a list of objects or an object with a 'data' list.")
        else:
            raise ValueError("Unsupported dataset format. Only 'csv' and 'json' are supported.")

        records: List[BpomSyncRecordIn] = []
        skipped_non_cosmetic = 0
        skipped_incomplete = 0

        for row in rows:
            rec, reason = map_satudata_row_to_sync_record(row)
            if rec is None:
                skipped_incomplete += 1
                continue
            if cosmetics_only and rec.category_code != BpomCategoryCode.KO:
                skipped_non_cosmetic += 1
                continue
            records.append(rec)

        req = BpomSyncRequest(
            sync_mode=sync_mode,
            dataset_version=dataset_version,
            official_source_url=source_url.strip(),
            source_updated_at=source_updated_at or datetime.now(timezone.utc),
            records=records,
        )
        stats = {
            "total_rows": len(rows),
            "accepted_records": len(records),
            "skipped_non_cosmetic": skipped_non_cosmetic,
            "skipped_incomplete": skipped_incomplete,
        }
        return req, stats
