import csv
import io
import json
import re
from abc import ABC, abstractmethod
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from sqlalchemy.orm import Session

from app.models.tables import (
    CatalogIngestionJob,
    Product,
    ProductBarcode,
    ProductIngredient,
    ProductVerificationAudit,
)
from app.services.catalog.brand_taxonomy import (
    VERIFICATION_STATES,
    normalize_brand,
    normalize_category,
)
from app.services.formula.inci_parser import parse_formula_inci
from app.services.ocr.confidence import InciNormalizerAndMatcher


class CatalogSourceAdapter(ABC):
    """Extensible adapter interface for product catalog data sources."""

    source_type: str = "generic"

    @abstractmethod
    def load_records(self, raw_payload: Any) -> List[Dict[str, Any]]:
        raise NotImplementedError


class JsonCatalogAdapter(CatalogSourceAdapter):
    source_type = "json"

    def load_records(self, raw_payload: Any) -> List[Dict[str, Any]]:
        if isinstance(raw_payload, str):
            data = json.loads(raw_payload)
        else:
            data = raw_payload
        if isinstance(data, dict) and "items" in data:
            return list(data["items"])
        if isinstance(data, list):
            return list(data)
        raise ValueError("JSON catalog payload must be a list or an object with 'items'.")


class CsvCatalogAdapter(CatalogSourceAdapter):
    source_type = "csv"

    def load_records(self, raw_payload: Any) -> List[Dict[str, Any]]:
        if not isinstance(raw_payload, str):
            raise ValueError("CSV catalog payload must be a UTF-8 string.")
        reader = csv.DictReader(io.StringIO(raw_payload))
        items: List[Dict[str, Any]] = []
        for row in reader:
            cleaned = {k.strip(): (v.strip() if isinstance(v, str) else v) for k, v in row.items() if k}
            if cleaned.get("price_amount"):
                try:
                    cleaned["price_amount"] = float(cleaned["price_amount"])
                except ValueError:
                    cleaned["price_amount"] = None
            else:
                cleaned["price_amount"] = None
            for list_col in ("suitable_skin_types", "target_concerns"):
                if isinstance(cleaned.get(list_col), str):
                    cleaned[list_col] = [x.strip() for x in cleaned[list_col].split("|") if x.strip()]
            items.append(cleaned)
        return items


def compute_completeness_score(item: Dict[str, Any], inci_count: int) -> float:
    score = 0.0
    if item.get("name"):
        score += 15.0
    if item.get("brand"):
        score += 15.0
    if item.get("category"):
        score += 10.0
    if inci_count >= 5:
        score += 25.0
    elif inci_count >= 2:
        score += 15.0
    if item.get("description"):
        score += 10.0
    if item.get("size_volume"):
        score += 5.0
    if item.get("price_amount") or item.get("price_range_idr"):
        score += 10.0
    if item.get("country_or_market"):
        score += 5.0
    if item.get("source_url") or item.get("official_brand_url"):
        score += 5.0
    return round(min(100.0, score), 1)


def _make_slug(brand: str, name: str, explicit_slug: Optional[str] = None) -> str:
    if explicit_slug and explicit_slug.strip():
        return re.sub(r"[^a-z0-9-]+", "-", explicit_slug.strip().lower()).strip("-")[:120]
    raw = f"{brand}-{name}".lower()
    return re.sub(r"[^a-z0-9]+", "-", raw).strip("-")[:120]


class CatalogIngestionService:
    """Validates, normalizes, deduplicates, links INCI ingredients, and persists catalog products."""

    def __init__(self, db: Session):
        self.db = db

    def ingest_items(
        self,
        items: List[Dict[str, Any]],
        source_name: str,
        source_type: str = "json",
        actor_user_id: Optional[str] = None,
        update_existing: bool = False,
    ) -> Dict[str, Any]:
        matcher = InciNormalizerAndMatcher(db=self.db)
        inserted = 0
        updated = 0
        duplicates = 0
        review_required = 0
        errors: List[Dict[str, Any]] = []

        existing_by_slug = {p.slug: p for p in self.db.query(Product).all()}
        existing_by_brand_name = {
            ((p.normalized_brand or p.brand).lower(), p.name.strip().lower()): p
            for p in existing_by_slug.values()
        }
        existing_barcodes = {
            b.barcode_value: b.product_id for b in self.db.query(ProductBarcode).all()
        }

        for idx, raw_item in enumerate(items):
            try:
                raw_name = (raw_item.get("name") or "").strip()
                raw_brand = (raw_item.get("brand") or "").strip()
                raw_cat = (raw_item.get("category") or "").strip()
                if not raw_name or not raw_brand or not raw_cat:
                    raise ValueError("Missing required field(s): name, brand, or category.")

                norm_brand = normalize_brand(raw_brand)
                norm_cat = normalize_category(raw_cat)
                slug = _make_slug(norm_brand, raw_name, raw_item.get("slug"))
                barcode_val = (raw_item.get("barcode_value") or "").strip() or None

                # Duplicate detection by slug, barcode, or (normalized_brand, lower(name))
                existing_prod = (
                    existing_by_slug.get(slug)
                    or existing_by_brand_name.get((norm_brand.lower(), raw_name.lower()))
                    or (existing_by_slug.get(existing_barcodes[barcode_val]) if barcode_val and barcode_val in existing_barcodes else None)
                )
                # Also look up by product_id if barcode matched
                if existing_prod is None and barcode_val and barcode_val in existing_barcodes:
                    existing_prod = self.db.query(Product).filter(Product.id == existing_barcodes[barcode_val]).first()

                raw_inci = (raw_item.get("raw_inci_text") or "").strip()
                if not raw_inci and isinstance(raw_item.get("ingredients"), list):
                    raw_inci = ", ".join(str(x).strip() for x in raw_item["ingredients"] if str(x).strip())

                parsed = parse_formula_inci(raw_inci) if raw_inci else {"items": []}
                inci_tokens = [x["original_text"] for x in parsed["items"]]
                completeness = compute_completeness_score(raw_item, len(inci_tokens))

                requested_state = raw_item.get("verification_state") or "IMPORTED"
                if requested_state not in VERIFICATION_STATES:
                    requested_state = "IMPORTED"
                # Never auto-mark BPOM_VERIFIED without an explicit registration record
                if requested_state == "BPOM_VERIFIED" and not raw_item.get("bpom_registration_number"):
                    requested_state = "DATA_REVIEW_REQUIRED"
                if len(inci_tokens) <= 1 and requested_state in ("IMPORTED", "DISCOVERED"):
                    requested_state = "DATA_REVIEW_REQUIRED"
                if requested_state == "DATA_REVIEW_REQUIRED":
                    review_required += 1

                record_status = raw_item.get("record_status") or "UNVERIFIED"
                if record_status not in ("VERIFIED", "UNVERIFIED", "USER_SUBMITTED", "DEMO"):
                    record_status = "UNVERIFIED"

                if existing_prod is not None:
                    if not update_existing:
                        duplicates += 1
                        continue
                    existing_prod.description = raw_item.get("description") or existing_prod.description
                    existing_prod.size_volume = raw_item.get("size_volume") or existing_prod.size_volume
                    existing_prod.price_amount = raw_item.get("price_amount") if raw_item.get("price_amount") is not None else existing_prod.price_amount
                    existing_prod.currency = raw_item.get("currency") or existing_prod.currency
                    existing_prod.price_range_idr = raw_item.get("price_range_idr") or existing_prod.price_range_idr
                    existing_prod.source_url = raw_item.get("source_url") or existing_prod.source_url
                    existing_prod.official_brand_url = raw_item.get("official_brand_url") or existing_prod.official_brand_url
                    existing_prod.country_or_market = raw_item.get("country_or_market") or existing_prod.country_or_market
                    existing_prod.completeness_score = max(existing_prod.completeness_score, completeness)
                    if raw_inci and not existing_prod.raw_inci_text:
                        existing_prod.raw_inci_text = raw_inci
                        self._attach_ingredients(existing_prod, inci_tokens, matcher)
                    updated += 1
                    continue

                now = datetime.now(timezone.utc)
                prod = Product(
                    slug=slug,
                    name=raw_name,
                    brand=norm_brand,
                    normalized_brand=norm_brand,
                    category=norm_cat,
                    normalized_category=norm_cat,
                    description=raw_item.get("description"),
                    record_status=record_status,
                    verification_state=requested_state,
                    bpom_registration_number=raw_item.get("bpom_registration_number"),
                    size_volume=raw_item.get("size_volume"),
                    price_amount=raw_item.get("price_amount"),
                    currency=raw_item.get("currency"),
                    price_range_idr=raw_item.get("price_range_idr"),
                    estimated_ph_window=raw_item.get("estimated_ph_window"),
                    image_url=raw_item.get("image_url"),
                    source_url=raw_item.get("source_url"),
                    official_brand_url=raw_item.get("official_brand_url"),
                    country_or_market=raw_item.get("country_or_market"),
                    suitable_skin_types_json=raw_item.get("suitable_skin_types") or [],
                    target_concerns_json=raw_item.get("target_concerns") or [],
                    data_source=raw_item.get("data_source") or source_name,
                    collected_at=now,
                    completeness_score=completeness,
                    is_public=(record_status != "USER_SUBMITTED"),
                    raw_inci_text=raw_inci or None,
                    created_by_user_id=actor_user_id,
                )
                self.db.add(prod)
                self.db.flush()

                if barcode_val:
                    self.db.add(ProductBarcode(product_id=prod.id, barcode_value=barcode_val))
                    existing_barcodes[barcode_val] = prod.id

                if inci_tokens:
                    self._attach_ingredients(prod, inci_tokens, matcher)

                self.db.add(
                    ProductVerificationAudit(
                        product_id=prod.id,
                        actor_user_id=actor_user_id,
                        previous_state=None,
                        new_state=requested_state,
                        registration_number=prod.bpom_registration_number,
                        verification_source=prod.data_source or source_name,
                        evidence_note="Initial catalog ingestion",
                    )
                )

                existing_by_slug[slug] = prod
                existing_by_brand_name[(norm_brand.lower(), raw_name.lower())] = prod
                inserted += 1
            except Exception as exc:
                errors.append({"index": idx, "name": raw_item.get("name"), "error": str(exc)})

        job = CatalogIngestionJob(
            triggered_by_user_id=actor_user_id,
            source_name=source_name,
            source_type=source_type,
            status="completed_with_errors" if errors else "completed",
            total_submitted=len(items),
            inserted_count=inserted,
            updated_count=updated,
            duplicate_count=duplicates,
            review_required_count=review_required,
            error_count=len(errors),
            errors_json=errors,
            summary_json={
                "inserted": inserted,
                "updated": updated,
                "duplicates": duplicates,
                "review_required": review_required,
            },
        )
        self.db.add(job)
        self.db.commit()
        self.db.refresh(job)

        return {
            "job_id": job.id,
            "source_name": source_name,
            "status": job.status,
            "total_submitted": job.total_submitted,
            "inserted_count": inserted,
            "updated_count": updated,
            "duplicate_count": duplicates,
            "review_required_count": review_required,
            "error_count": len(errors),
            "errors": errors,
        }

    def _attach_ingredients(
        self,
        prod: Product,
        inci_tokens: List[str],
        matcher: InciNormalizerAndMatcher,
    ) -> None:
        for order_idx, tok in enumerate(inci_tokens, start=1):
            match = matcher.match_token(raw_ocr_text=tok, ocr_confidence=None, sequence_order=order_idx)
            self.db.add(
                ProductIngredient(
                    product_id=prod.id,
                    ingredient_id=match["matched_ingredient_id"],
                    ingredient_order=order_idx,
                    raw_ocr_text=tok,
                    normalized_inci_name=match["normalized_candidate"],
                    ocr_confidence=None,
                    matching_confidence=match["matching_confidence"],
                    verification_status=match["verification_status"],
                )
            )


def enrich_unlinked_product_ingredients(db: Session) -> Dict[str, int]:
    """Re-link any ProductIngredient rows with ingredient_id=None against current Ingredient monographs."""
    matcher = InciNormalizerAndMatcher(db=db)
    unlinked = db.query(ProductIngredient).filter(ProductIngredient.ingredient_id.is_(None)).all()
    linked_count = 0
    for pi in unlinked:
        res = matcher.match_token(
            raw_ocr_text=pi.raw_ocr_text or pi.normalized_inci_name or "",
            ocr_confidence=pi.ocr_confidence,
            sequence_order=pi.ingredient_order,
        )
        if res["matched_ingredient_id"] is not None:
            pi.ingredient_id = res["matched_ingredient_id"]
            pi.normalized_inci_name = res["normalized_candidate"]
            pi.matching_confidence = res["matching_confidence"]
            pi.verification_status = res["verification_status"]
            linked_count += 1
    db.commit()
    return {"checked": len(unlinked), "newly_linked": linked_count}
