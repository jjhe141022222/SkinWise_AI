from typing import Optional
from sqlalchemy import and_, or_
from sqlalchemy.orm import Query

from app.models.tables import Product


def apply_product_visibility_filter(
    query: Query,
    user_id: Optional[str] = None,
    include_demo: bool = True,
    verified_only: bool = False,
) -> Query:
    """
    Enforce backend product visibility & privacy:
    - Public catalog products (is_public=True and record_status != 'USER_SUBMITTED') are visible.
    - Private USER_SUBMITTED products are visible ONLY to their owner (created_by_user_id == user_id).
    - Optionally filter out DEMO products or restrict to verified products.
    """
    if user_id:
        query = query.filter(
            or_(
                and_(Product.is_public.is_(True), Product.record_status != "USER_SUBMITTED"),
                and_(Product.record_status == "USER_SUBMITTED", Product.created_by_user_id == user_id),
            )
        )
    else:
        query = query.filter(
            Product.is_public.is_(True),
            Product.record_status != "USER_SUBMITTED",
        )

    if not include_demo:
        query = query.filter(Product.record_status != "DEMO")

    if verified_only:
        query = query.filter(
            or_(
                Product.record_status == "VERIFIED",
                Product.verification_state.in_(("VERIFIED_PRODUCT_DATA", "BPOM_VERIFIED")),
            )
        )

    return query
