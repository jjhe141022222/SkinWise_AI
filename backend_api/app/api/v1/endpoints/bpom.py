from typing import Optional
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.exceptions import forbidden_error, not_found_error
from app.db.session import get_db
from app.models.tables import BpomSourceSnapshot, BpomVerificationRecord, ProductScan, User
from app.services.bpom.audit_service import BpomAuditService
from app.services.bpom.matching_service import normalize_nie
from app.services.bpom.official_provider import OfficialSatuDataProvider
from app.services.bpom.schemas import BpomCategoryCode, BpomSyncRecordIn, BpomVerificationStatus, BpomVerifyRequest
from app.services.bpom.search_service import BpomSearchService
from app.services.bpom.status_service import BpomStatusService
from app.services.bpom.verification_service import BpomVerificationService

router = APIRouter(prefix="/bpom", tags=["bpom"])


class ConfirmIdentityRequest(BaseModel):
    registration_number: str


@router.get("/source-status")
def get_bpom_source_status(db: Session = Depends(get_db)):
    official = OfficialSatuDataProvider()
    snap_count = db.query(BpomSourceSnapshot).count()
    return {
        "official_satudata_configured": official.is_available(),
        "synchronized_snapshots_count": snap_count,
        "active_provider": (
            official.provider_name
            if official.is_available()
            else ("synchronized_bpom_dataset" if snap_count > 0 else "official_cekbpom_fallback")
        ),
        "official_portal_url": "https://cekbpom.pom.go.id/",
        "satudata_portal_url": "https://satudata.pom.go.id/",
    }


@router.post("/verify")
def verify_bpom_product(
    payload: BpomVerifyRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.scan_id:
        scan = db.query(ProductScan).filter(ProductScan.id == payload.scan_id).first()
        if not scan:
            raise not_found_error("Product scan")
        if scan.user_id != current_user.id and current_user.role != "ADMIN":
            raise forbidden_error("Cannot verify scan belonging to another user")

    svc = BpomVerificationService(db)
    return svc.verify(payload, user_id=current_user.id)


@router.get("/verification-history")
def list_verification_history(
    limit: int = Query(default=30, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(BpomVerificationRecord)
        .filter(BpomVerificationRecord.user_id == current_user.id)
        .order_by(BpomVerificationRecord.retrieved_at.desc())
        .limit(limit)
        .all()
    )
    return [BpomVerificationService.serialize_record(r) for r in rows]


@router.get("/verification/{verification_id}")
def get_verification_record(
    verification_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = db.query(BpomVerificationRecord).filter(BpomVerificationRecord.id == verification_id).first()
    if not rec:
        raise not_found_error("BPOM verification record")
    if rec.user_id != current_user.id and current_user.role != "ADMIN":
        raise forbidden_error("Cannot access another user's BPOM verification record")
    return BpomVerificationService.serialize_record(rec)


@router.post("/verification/{verification_id}/confirm-identity")
def confirm_candidate_identity(
    verification_id: str,
    payload: ConfirmIdentityRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = db.query(BpomVerificationRecord).filter(BpomVerificationRecord.id == verification_id).first()
    if not rec:
        raise not_found_error("BPOM verification record")
    if rec.user_id != current_user.id and current_user.role != "ADMIN":
        raise forbidden_error("Cannot modify another user's BPOM verification record")

    norm_nie = normalize_nie(payload.registration_number)
    chosen = next(
        (c for c in (rec.candidates_json or []) if normalize_nie(c.get("registration_number")) == norm_nie),
        None,
    )
    if not chosen:
        raise not_found_error("Candidate registration number in verification record")

    prev_status = rec.verification_status
    rec.registration_number = chosen.get("registration_number")
    rec.matching_method = "user_confirmed_candidate"
    rec.verification_status = BpomVerificationStatus.VERIFIED.value
    norm_res = dict(rec.normalized_result_json or {})
    norm_res["status"] = BpomVerificationStatus.VERIFIED.value
    norm_res["status_label_id"] = BpomStatusService.label_id(BpomVerificationStatus.VERIFIED)
    norm_res["matched_record"] = chosen
    rec.normalized_result_json = norm_res

    BpomAuditService.log_event(
        db=db,
        verification_id=rec.id,
        actor_user_id=current_user.id,
        event_type="USER_CONFIRMED_CANDIDATE",
        previous_status=prev_status,
        new_status=rec.verification_status,
        details={"confirmed_registration_number": rec.registration_number},
    )
    db.commit()
    db.refresh(rec)
    return BpomVerificationService.serialize_record(rec)


@router.post("/verification/{verification_id}/retry")
def retry_verification(
    verification_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rec = db.query(BpomVerificationRecord).filter(BpomVerificationRecord.id == verification_id).first()
    if not rec:
        raise not_found_error("BPOM verification record")
    if rec.user_id != current_user.id and current_user.role != "ADMIN":
        raise forbidden_error("Cannot retry another user's BPOM verification record")

    svc = BpomVerificationService(db)
    return svc.verify(
        BpomVerifyRequest(
            registration_number=rec.registration_number,
            category_code=BpomCategoryCode(rec.category_code),
            scan_id=rec.scan_id,
            product_id=rec.product_id,
            ocr_confidence=rec.ocr_confidence,
        ),
        user_id=current_user.id,
    )


@router.get("/search")
def search_bpom_candidates(
    q: Optional[str] = Query(default=None),
    brand: Optional[str] = Query(default=None),
    manufacturer: Optional[str] = Query(default=None),
    category: BpomCategoryCode = Query(default=BpomCategoryCode.KO),
    _current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    svc = BpomSearchService(db)
    resp = svc.lookup(None, q, brand, manufacturer, category)
    return {
        "provider_name": resp.provider_name,
        "available": resp.available,
        "is_stale": resp.is_stale,
        "official_portal_url": resp.official_portal_url,
        "error": resp.error,
        "records": [r.model_dump(mode="json") for r in resp.records],
    }


@router.get("/product/{registration_number}")
def lookup_bpom_by_nie(
    registration_number: str,
    category: BpomCategoryCode = Query(default=BpomCategoryCode.KO),
    _current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    svc = BpomSearchService(db)
    norm_nie = normalize_nie(registration_number)
    resp = svc.lookup(norm_nie, None, None, None, category)
    return {
        "registration_number": norm_nie,
        "provider_name": resp.provider_name,
        "available": resp.available,
        "is_stale": resp.is_stale,
        "official_portal_url": resp.official_portal_url,
        "error": resp.error,
        "records": [r.model_dump(mode="json") for r in resp.records],
    }
