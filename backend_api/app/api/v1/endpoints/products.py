from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import func, or_
from sqlalchemy.orm import Session, joinedload

from app.core.dependencies import get_current_user, get_optional_current_user
from app.core.exceptions import conflict_error, forbidden_error, not_found_error
from app.db.session import get_db
from app.models.tables import Product, ProductBarcode, ProductIngredient, User
from app.schemas.schemas import ProductCreateRequest, ProductResponse
from app.services.catalog.brand_taxonomy import normalize_brand, normalize_category
from app.services.catalog.comparison_service import ProductComparisonService
from app.services.catalog.eligibility import apply_product_visibility_filter
from app.services.catalog.ingestion_pipeline import compute_completeness_score
from app.services.ocr.confidence import InciNormalizerAndMatcher

router = APIRouter(prefix="/products", tags=["products"])


class ProductCompareRequest(BaseModel):
    product_ids: List[str] = Field(..., min_length=2, max_length=4)


@router.get("/autocomplete")
def autocomplete_products(
    q: str = Query(..., min_length=1, max_length=120),
    limit: int = Query(default=10, ge=1, le=30),
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    query = apply_product_visibility_filter(
        db.query(Product),
        user_id=current_user.id if current_user else None,
        include_demo=True,
    )
    like = f"%{q.strip()}%"
    rows = (
        query.filter(
            or_(
                Product.name.ilike(like),
                Product.brand.ilike(like),
                Product.normalized_brand.ilike(like),
                Product.category.ilike(like),
                Product.normalized_category.ilike(like),
                Product.raw_inci_text.ilike(like),
            )
        )
        .order_by(Product.completeness_score.desc(), Product.name.asc())
        .limit(limit)
        .all()
    )
    return {
        "items": [
            {
                "id": r.id,
                "slug": r.slug,
                "name": r.name,
                "brand": r.brand,
                "category": r.normalized_category or r.category,
                "verification_state": r.verification_state,
            }
            for r in rows
        ]
    }


@router.get("/facets")
def get_catalog_facets(
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    query = apply_product_visibility_filter(
        db.query(
            Product.brand,
            Product.normalized_brand,
            Product.category,
            Product.normalized_category,
            Product.verification_state,
        ),
        user_id=current_user.id if current_user else None,
        include_demo=True,
    )
    rows = query.all()
    brands = sorted({norm_b or b for b, norm_b, _, _, _ in rows if b})
    categories = sorted({norm_c or c for _, _, c, norm_c, _ in rows if c})
    verification_states = sorted({vs for _, _, _, _, vs in rows if vs})
    return {
        "total_visible_products": len(rows),
        "brands": brands,
        "categories": categories,
        "verification_states": verification_states,
    }


@router.post("/compare")
def compare_products(
    payload: ProductCompareRequest,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    svc = ProductComparisonService(db)
    try:
        return svc.compare(
            product_ids=payload.product_ids,
            user_id=current_user.id if current_user else None,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.get("", response_model=List[ProductResponse])
def list_products(
    q: Optional[str] = Query(default=None),
    brand: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    skin_type: Optional[str] = Query(default=None),
    concern: Optional[str] = Query(default=None),
    ingredient: Optional[str] = Query(default=None),
    max_price: Optional[float] = Query(default=None, ge=0),
    verification_state: Optional[str] = Query(default=None),
    include_demo: bool = Query(default=True),
    sort_by: str = Query(default="newest", pattern="^(newest|price_asc|price_desc|completeness|name)$"),
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Product).options(joinedload(Product.ingredients))
    query = apply_product_visibility_filter(
        query,
        user_id=current_user.id if current_user else None,
        include_demo=include_demo,
    )
    if q and q.strip():
        like = f"%{q.strip()}%"
        query = query.filter(
            or_(
                Product.name.ilike(like),
                Product.brand.ilike(like),
                Product.description.ilike(like),
                Product.raw_inci_text.ilike(like),
            )
        )
    if brand and brand.strip():
        b_like = f"%{brand.strip()}%"
        query = query.filter(or_(Product.brand.ilike(b_like), Product.normalized_brand.ilike(b_like)))
    if category and category.strip():
        c_like = f"%{category.strip()}%"
        query = query.filter(or_(Product.category.ilike(c_like), Product.normalized_category.ilike(c_like)))
    if ingredient and ingredient.strip():
        query = query.filter(Product.raw_inci_text.ilike(f"%{ingredient.strip()}%"))
    if max_price is not None:
        query = query.filter(Product.price_amount.is_not(None), Product.price_amount <= max_price)
    if verification_state and verification_state.strip():
        query = query.filter(Product.verification_state == verification_state.strip())

    # Apply JSON-list filters (skin_type / concern) safely across SQLite & PostgreSQL
    if sort_by == "price_asc":
        query = query.order_by(Product.price_amount.asc().nullslast(), Product.name.asc())
    elif sort_by == "price_desc":
        query = query.order_by(Product.price_amount.desc().nullslast(), Product.name.asc())
    elif sort_by == "completeness":
        query = query.order_by(Product.completeness_score.desc(), Product.name.asc())
    elif sort_by == "name":
        query = query.order_by(Product.name.asc())
    else:
        query = query.order_by(Product.created_at.desc())

    if (skin_type and skin_type.strip()) or (concern and concern.strip()):
        all_rows = query.all()
        st_q = skin_type.strip().lower() if skin_type else None
        cn_q = concern.strip().lower() if concern else None
        filtered = []
        for r in all_rows:
            if st_q and not any(st_q in s.lower() for s in (r.suitable_skin_types_json or [])):
                continue
            if cn_q and not any(cn_q in c.lower() for c in (r.target_concerns_json or [])):
                continue
            filtered.append(r)
        return filtered[offset : offset + limit]

    return query.offset(offset).limit(limit).all()


@router.get("/barcode/{barcode_value}", response_model=ProductResponse)
def lookup_product_by_barcode(
    barcode_value: str,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    bc = (
        db.query(ProductBarcode)
        .filter(ProductBarcode.barcode_value == barcode_value.strip())
        .first()
    )
    if not bc:
        raise not_found_error("Product barcode")
    prod = (
        db.query(Product)
        .options(joinedload(Product.ingredients))
        .filter(Product.id == bc.product_id)
        .first()
    )
    if not prod:
        raise not_found_error("Product")
    if prod.record_status == "USER_SUBMITTED" and (
        not current_user or prod.created_by_user_id != current_user.id
    ):
        raise forbidden_error("Cannot access another user's private product")
    return prod


@router.get("/{product_id}", response_model=ProductResponse)
def get_product(
    product_id: str,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    prod = (
        db.query(Product)
        .options(joinedload(Product.ingredients))
        .filter(Product.id == product_id)
        .first()
    )
    if not prod:
        raise not_found_error("Product")
    if prod.record_status == "USER_SUBMITTED" and (
        not current_user or (prod.created_by_user_id != current_user.id and current_user.role != "ADMIN")
    ):
        raise forbidden_error("Cannot access another user's private product")
    return prod


@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: ProductCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.record_status == "VERIFIED" and current_user.role != "ADMIN":
        raise forbidden_error("Only administrators can create VERIFIED catalog products")
    if db.query(Product).filter(Product.slug == payload.slug.strip()).first():
        raise conflict_error("Product slug already exists")
    if payload.barcode_value and db.query(ProductBarcode).filter(
        ProductBarcode.barcode_value == payload.barcode_value.strip()
    ).first():
        raise conflict_error("Barcode already registered")

    norm_brand = normalize_brand(payload.brand)
    norm_cat = normalize_category(payload.category)
    matcher = InciNormalizerAndMatcher(db=db)
    completeness = compute_completeness_score(
        {"name": payload.name, "brand": payload.brand, "category": payload.category, "price_range_idr": payload.price_range_idr},
        len(payload.ingredients),
    )

    prod = Product(
        slug=payload.slug.strip(),
        name=payload.name.strip(),
        brand=payload.brand.strip(),
        normalized_brand=norm_brand,
        category=payload.category.strip(),
        normalized_category=norm_cat,
        record_status=payload.record_status,
        verification_state="VERIFIED_PRODUCT_DATA" if payload.record_status == "VERIFIED" else "IMPORTED",
        price_range_idr=payload.price_range_idr,
        estimated_ph_window=payload.estimated_ph_window,
        raw_inci_text=", ".join(payload.ingredients),
        completeness_score=completeness,
        is_public=(payload.record_status != "USER_SUBMITTED"),
        created_by_user_id=current_user.id,
    )
    db.add(prod)
    db.flush()

    if payload.barcode_value:
        db.add(ProductBarcode(product_id=prod.id, barcode_value=payload.barcode_value.strip()))

    for idx, raw_ing in enumerate(payload.ingredients, start=1):
        match = matcher.match_token(raw_ocr_text=raw_ing, ocr_confidence=None, sequence_order=idx)
        db.add(
            ProductIngredient(
                product_id=prod.id,
                ingredient_id=match["matched_ingredient_id"],
                ingredient_order=idx,
                raw_ocr_text=raw_ing.strip(),
                normalized_inci_name=match["normalized_candidate"],
                matching_confidence=match["matching_confidence"],
                verification_status=match["verification_status"],
            )
        )
    db.commit()
    db.refresh(prod)
    return prod
