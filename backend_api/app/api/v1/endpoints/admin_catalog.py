from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.dependencies import require_admin
from app.core.exceptions import not_found_error
from app.db.session import get_db
from app.models.tables import (
    CatalogIngestionJob,
    Ingredient,
    Product,
    ProductIngredient,
    ProductVerificationAudit,
    User,
)
from app.services.catalog.brand_taxonomy import VERIFICATION_STATES
from app.services.catalog.ingestion_pipeline import (
    CatalogIngestionService,
    CsvCatalogAdapter,
    JsonCatalogAdapter,
    enrich_unlinked_product_ingredients,
)

router = APIRouter(prefix="/admin/catalog", tags=["admin-catalog"])


class BulkIngestRequest(BaseModel):
    source_name: str = Field(..., min_length=2, max_length=160)
    source_type: str = Field(default="json", pattern="^(json|csv)$")
    items: Optional[List[Dict[str, Any]]] = Field(default=None, max_length=500)
    csv_text: Optional[str] = Field(default=None, max_length=500000)
    update_existing: bool = False


class ProductVerifyRequest(BaseModel):
    verification_state: str
    bpom_registration_number: Optional[str] = Field(default=None, max_length=64)
    verification_source: str = Field(..., min_length=2, max_length=160)
    evidence_note: Optional[str] = Field(default=None, max_length=1000)


@router.post("/ingest")
def ingest_catalog_products(
    payload: BulkIngestRequest,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if payload.source_type == "csv":
        if not payload.csv_text or not payload.csv_text.strip():
            raise HTTPException(status_code=422, detail="csv_text is required when source_type='csv'.")
        records = CsvCatalogAdapter().load_records(payload.csv_text)
    else:
        if payload.items is None:
            raise HTTPException(status_code=422, detail="items list is required when source_type='json'.")
        records = JsonCatalogAdapter().load_records(payload.items)

    return CatalogIngestionService(db).ingest_items(
        items=records,
        source_name=payload.source_name.strip(),
        source_type=payload.source_type,
        actor_user_id=admin_user.id,
        update_existing=payload.update_existing,
    )


@router.get("/stats")
def get_catalog_stats(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    products = db.query(Product).all()
    total_ing_links = db.query(ProductIngredient).count()
    linked_ing = db.query(ProductIngredient).filter(ProductIngredient.ingredient_id.is_not(None)).count()
    total_monographs = db.query(Ingredient).count()

    brands = sorted({p.normalized_brand or p.brand for p in products if p.brand})
    categories = sorted({p.normalized_category or p.category for p in products if p.category})
    state_counts: Dict[str, int] = {}
    complete_inci_count = 0
    for p in products:
        state_counts[p.verification_state] = state_counts.get(p.verification_state, 0) + 1
        if p.raw_inci_text and len(p.raw_inci_text.split(",")) >= 3:
            complete_inci_count += 1

    recent_jobs = (
        db.query(CatalogIngestionJob)
        .order_by(CatalogIngestionJob.created_at.desc())
        .limit(10)
        .all()
    )
    return {
        "total_products": len(products),
        "unique_brands": len(brands),
        "unique_categories": len(categories),
        "products_with_complete_inci": complete_inci_count,
        "products_with_incomplete_data": len(products) - complete_inci_count,
        "verification_state_distribution": state_counts,
        "total_ingredient_monographs": total_monographs,
        "product_ingredient_links_total": total_ing_links,
        "product_ingredient_links_verified": linked_ing,
        "recent_ingestion_jobs": [
            {
                "id": j.id,
                "source_name": j.source_name,
                "source_type": j.source_type,
                "status": j.status,
                "total_submitted": j.total_submitted,
                "inserted_count": j.inserted_count,
                "duplicate_count": j.duplicate_count,
                "error_count": j.error_count,
                "created_at": j.created_at.isoformat() if j.created_at else None,
            }
            for j in recent_jobs
        ],
    }


@router.post("/products/{product_id}/verify")
def verify_catalog_product(
    product_id: str,
    payload: ProductVerifyRequest,
    admin_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if payload.verification_state not in VERIFICATION_STATES:
        raise HTTPException(
            status_code=422,
            detail=f"Invalid verification_state. Allowed: {', '.join(VERIFICATION_STATES)}",
        )
    if payload.verification_state == "BPOM_VERIFIED" and not (
        payload.bpom_registration_number and payload.bpom_registration_number.strip()
    ):
        raise HTTPException(
            status_code=422,
            detail="bpom_registration_number is required to mark a product BPOM_VERIFIED.",
        )

    prod = db.query(Product).filter(Product.id == product_id).first()
    if not prod:
        raise not_found_error("Product")

    prev_state = prod.verification_state
    prod.verification_state = payload.verification_state
    if payload.bpom_registration_number is not None:
        prod.bpom_registration_number = payload.bpom_registration_number.strip() or None
    if payload.verification_state in ("VERIFIED_PRODUCT_DATA", "BPOM_VERIFIED"):
        prod.record_status = "VERIFIED"

    audit = ProductVerificationAudit(
        product_id=prod.id,
        actor_user_id=admin_user.id,
        previous_state=prev_state,
        new_state=payload.verification_state,
        registration_number=prod.bpom_registration_number,
        verification_source=payload.verification_source.strip(),
        evidence_note=payload.evidence_note,
        verified_at=datetime.now(timezone.utc),
    )
    db.add(audit)
    db.commit()
    db.refresh(prod)

    return {
        "product_id": prod.id,
        "previous_state": prev_state,
        "verification_state": prod.verification_state,
        "record_status": prod.record_status,
        "bpom_registration_number": prod.bpom_registration_number,
        "audit_id": audit.id,
    }


@router.post("/enrich-ingredients")
def enrich_catalog_ingredients(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return enrich_unlinked_product_ingredients(db)
