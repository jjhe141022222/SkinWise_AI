from typing import List
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.exceptions import forbidden_error, not_found_error
from app.db.session import get_db
from app.models.tables import User, UserCollection
from app.schemas.schemas import CollectionCreateRequest, CollectionResponse

router = APIRouter(prefix="/collections", tags=["collections"])


@router.get("", response_model=List[CollectionResponse])
def list_my_collection(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(UserCollection)
        .filter(UserCollection.user_id == current_user.id)
        .order_by(UserCollection.created_at.desc())
        .all()
    )


@router.post("", response_model=CollectionResponse, status_code=status.HTTP_201_CREATED)
def add_collection_item(
    payload: CollectionCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = UserCollection(
        user_id=current_user.id,
        product_id=payload.product_id,
        custom_name=payload.custom_name.strip(),
        custom_brand=payload.custom_brand,
        category=payload.category,
        custom_inci_text=payload.custom_inci_text,
        purchase_date=payload.purchase_date,
        expiry_date=payload.expiry_date,
        pao_months=payload.pao_months,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.patch("/{item_id}/archive", response_model=CollectionResponse)
def toggle_archive_item(
    item_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.query(UserCollection).filter(UserCollection.id == item_id).first()
    if not item:
        raise not_found_error("Collection item")
    if item.user_id != current_user.id and current_user.role != "ADMIN":
        raise forbidden_error("Cannot modify another user's collection")
    item.is_archived = not item.is_archived
    db.commit()
    db.refresh(item)
    return item


@router.delete("/{item_id}")
def delete_collection_item(
    item_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.query(UserCollection).filter(UserCollection.id == item_id).first()
    if not item:
        raise not_found_error("Collection item")
    if item.user_id != current_user.id and current_user.role != "ADMIN":
        raise forbidden_error("Cannot delete another user's collection")
    db.delete(item)
    db.commit()
    return {"status": "deleted"}
