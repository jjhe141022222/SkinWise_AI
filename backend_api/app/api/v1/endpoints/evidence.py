from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.tables import EvidenceReference
from app.schemas.schemas import EvidenceResponse

router = APIRouter(prefix="/evidence", tags=["evidence"])


@router.get("", response_model=List[EvidenceResponse])
def list_evidence(
    q: Optional[str] = Query(default=None),
    ingredient_id: Optional[str] = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    query = db.query(EvidenceReference)
    if q:
        like = f"%{q.strip()}%"
        query = query.filter(
            or_(
                EvidenceReference.source_title.ilike(like),
                EvidenceReference.author_or_institution.ilike(like),
            )
        )
    if ingredient_id:
        query = query.filter(EvidenceReference.ingredient_id == ingredient_id.strip())
    return query.order_by(EvidenceReference.last_reviewed_at.desc()).offset(offset).limit(limit).all()
