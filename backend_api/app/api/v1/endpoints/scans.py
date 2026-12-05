import os
import re
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

import cv2
from fastapi import APIRouter, BackgroundTasks, Depends, File, Form, Query, UploadFile, status
from fastapi.responses import Response
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.dependencies import get_current_user
from app.core.exceptions import AppException, forbidden_error, not_found_error
from app.db.session import SessionLocal, get_db
from app.models.tables import (
    OcrExtraction,
    Product,
    ProductIngredient,
    ProductScan,
    ProductScanImage,
    User,
)
from app.schemas.schemas import ScanCreateRequest, ScanResponse
from app.services.ocr.confidence import InciNormalizerAndMatcher
from app.services.ocr.ocr_orchestrator import OcrOrchestrator
from app.services.ocr.preprocessing import ImagePreprocessor, sanitize_filename, validate_image_bytes

router = APIRouter(prefix="/scans", tags=["scans"])
_orchestrator = OcrOrchestrator()
_preprocessor = ImagePreprocessor()


class IngredientCorrectionRequest(BaseModel):
    corrected_text: Optional[str] = Field(default=None, min_length=1, max_length=255)
    verification_status: Optional[str] = Field(
        default=None, pattern="^(USER_CONFIRMED|USER_CORRECTED)$"
    )
    new_sequence: Optional[int] = Field(default=None, ge=1)
    delete_token: bool = False


class ConfirmScanRequest(BaseModel):
    product_name: Optional[str] = Field(default=None, max_length=255)
    brand: Optional[str] = Field(default=None, max_length=140)
    category: str = Field(default="Serum", max_length=80)
    save_as_unknown_product: bool = True


def _get_owned_scan(scan_id: str, current_user: User, db: Session) -> ProductScan:
    scan = db.query(ProductScan).filter(ProductScan.id == scan_id).first()
    if not scan:
        raise not_found_error("Product scan")
    if scan.user_id != current_user.id and current_user.role != "ADMIN":
        raise forbidden_error("Cannot access another user's product scan")
    return scan


def _execute_ocr_with_session(scan_id: str, db: Session, compare_secondary: bool = False) -> None:
    scan = db.query(ProductScan).filter(ProductScan.id == scan_id).first()
    if not scan:
        return
    try:
        imgs = (
            db.query(ProductScanImage)
            .filter(ProductScanImage.scan_id == scan.id, ProductScanImage.is_deleted.is_(False))
            .order_by(ProductScanImage.image_order.asc())
            .all()
        )
        loaded = []
        for img_rec in imgs:
            if os.path.exists(img_rec.private_storage_key):
                mat = cv2.imread(img_rec.private_storage_key, cv2.IMREAD_COLOR)
                if mat is not None:
                    loaded.append((img_rec.capture_category, mat))

        if loaded:
            res = _orchestrator.process_images(loaded, db=db, compare_secondary=compare_secondary)
        else:
            existing_ext = (
                db.query(OcrExtraction)
                .filter(OcrExtraction.scan_id == scan.id)
                .order_by(OcrExtraction.created_at.desc())
                .first()
            )
            if existing_ext and existing_ext.raw_text:
                res = _orchestrator.process_raw_text(existing_ext.raw_text, db=db)
            else:
                scan.status = "failed"
                scan.error_message = "No valid packaging images or text found for OCR."
                db.commit()
                return

        extraction = OcrExtraction(
            scan_id=scan.id,
            engine_name=res["engine_name"],
            raw_text=res["raw_text"],
            detected_heading=res["detected_heading"],
            overall_confidence=res["overall_confidence"],
            tokens_json=res["tokens"],
            disputed_tokens_json=res["disputed_tokens"],
            user_confirmed=False,
        )
        db.add(extraction)
        scan.status = "completed" if res["tokens"] else "no_text_detected"
        scan.product_state = (
            "INCI_EXTRACTED" if res["tokens"] else "UNKNOWN_PRODUCT"
        )
        scan.completed_at = datetime.now(timezone.utc)
        db.commit()
    except Exception as exc:
        scan.status = "error"
        scan.error_message = str(exc)
        db.commit()


def _run_ocr_job(scan_id: str, compare_secondary: bool = False) -> None:
    with SessionLocal() as db:
        _execute_ocr_with_session(scan_id, db, compare_secondary=compare_secondary)


@router.get("", response_model=List[ScanResponse])
def list_my_scans(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(ProductScan)
        .filter(ProductScan.user_id == current_user.id)
        .order_by(ProductScan.created_at.desc())
        .all()
    )


@router.post("", response_model=ScanResponse, status_code=status.HTTP_201_CREATED)
def create_scan_session(
    payload: ScanCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scan = ProductScan(
        user_id=current_user.id,
        input_method=payload.input_method,
        detected_barcode=payload.detected_barcode,
        status="pending_ocr" if payload.input_method in ("camera", "upload") else "recorded",
        product_state="AWAITING_CONFIRMATION",
    )
    db.add(scan)
    db.flush()
    if payload.raw_text:
        res = _orchestrator.process_raw_text(payload.raw_text, db=db)
        db.add(
            OcrExtraction(
                scan_id=scan.id,
                engine_name="manual_input",
                raw_text=payload.raw_text,
                detected_heading=res["detected_heading"],
                overall_confidence=1.0,
                tokens_json=res["tokens"],
                disputed_tokens_json=[],
                user_confirmed=False,
            )
        )
        scan.status = "completed"
        scan.product_state = "INCI_EXTRACTED"
    db.commit()
    db.refresh(scan)
    return scan


@router.get("/{scan_id}", response_model=ScanResponse)
def get_scan(
    scan_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return _get_owned_scan(scan_id, current_user, db)


@router.delete("/{scan_id}")
def delete_scan(
    scan_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scan = _get_owned_scan(scan_id, current_user, db)
    imgs = db.query(ProductScanImage).filter(ProductScanImage.scan_id == scan.id).all()
    for img in imgs:
        if os.path.exists(img.private_storage_key):
            try:
                os.remove(img.private_storage_key)
            except OSError:
                pass
    db.delete(scan)
    db.commit()
    return {"status": "deleted"}


@router.post("/{scan_id}/images", status_code=status.HTTP_201_CREATED)
async def upload_scan_image(
    scan_id: str,
    capture_category: str = Form(default="ingredient_label"),
    image_order: int = Form(default=1),
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scan = _get_owned_scan(scan_id, current_user, db)
    allowed_cats = {"front", "back", "ingredient_label", "side", "barcode", "additional"}
    if capture_category not in allowed_cats:
        raise AppException(400, "INVALID_CATEGORY", f"capture_category must be one of {sorted(allowed_cats)}")

    raw_bytes = await file.read()
    max_bytes = get_settings().MAX_REQUEST_BYTES
    if len(raw_bytes) > max_bytes:
        raise AppException(413, "FILE_TOO_LARGE", "Uploaded image exceeds maximum allowed size.")

    try:
        detected_mime, img_bgr = validate_image_bytes(raw_bytes)
    except ValueError as exc:
        raise AppException(400, "INVALID_IMAGE", str(exc))

    quality = _preprocessor.assess_quality(img_bgr).to_dict()

    user_dir = os.path.join(get_settings().PRIVATE_STORAGE_DIR, current_user.id, scan.id)
    os.makedirs(user_dir, exist_ok=True)
    safe_name = sanitize_filename(file.filename or "scan.jpg")
    storage_path = os.path.join(user_dir, f"{uuid.uuid4().hex}_{safe_name}")
    with open(storage_path, "wb") as f:
        f.write(raw_bytes)

    img_rec = ProductScanImage(
        scan_id=scan.id,
        user_id=current_user.id,
        capture_category=capture_category,
        image_order=image_order,
        private_storage_key=storage_path,
        mime_type=detected_mime,
        file_size_bytes=len(raw_bytes),
        width=quality["width"],
        height=quality["height"],
        quality_report_json=quality,
    )
    db.add(img_rec)
    db.commit()
    db.refresh(img_rec)

    return {
        "image_id": img_rec.id,
        "scan_id": scan.id,
        "capture_category": img_rec.capture_category,
        "image_order": img_rec.image_order,
        "mime_type": img_rec.mime_type,
        "file_size_bytes": img_rec.file_size_bytes,
        "quality_report": quality,
    }


@router.get("/{scan_id}/images")
def list_scan_images(
    scan_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scan = _get_owned_scan(scan_id, current_user, db)
    imgs = (
        db.query(ProductScanImage)
        .filter(ProductScanImage.scan_id == scan.id, ProductScanImage.is_deleted.is_(False))
        .order_by(ProductScanImage.image_order.asc())
        .all()
    )
    return [
        {
            "image_id": i.id,
            "capture_category": i.capture_category,
            "image_order": i.image_order,
            "mime_type": i.mime_type,
            "width": i.width,
            "height": i.height,
            "quality_report": i.quality_report_json,
        }
        for i in imgs
    ]


@router.get("/{scan_id}/images/{image_id}/content")
def get_scan_image_content(
    scan_id: str,
    image_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _get_owned_scan(scan_id, current_user, db)
    img = (
        db.query(ProductScanImage)
        .filter(
            ProductScanImage.id == image_id,
            ProductScanImage.scan_id == scan_id,
            ProductScanImage.is_deleted.is_(False),
        )
        .first()
    )
    if not img or not os.path.exists(img.private_storage_key):
        raise not_found_error("Scan image")
    with open(img.private_storage_key, "rb") as f:
        return Response(content=f.read(), media_type=img.mime_type)


@router.delete("/{scan_id}/images/{image_id}")
def delete_scan_image(
    scan_id: str,
    image_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _get_owned_scan(scan_id, current_user, db)
    img = (
        db.query(ProductScanImage)
        .filter(ProductScanImage.id == image_id, ProductScanImage.scan_id == scan_id)
        .first()
    )
    if not img:
        raise not_found_error("Scan image")
    if os.path.exists(img.private_storage_key):
        try:
            os.remove(img.private_storage_key)
        except OSError:
            pass
    img.is_deleted = True
    db.commit()
    return {"status": "deleted"}


@router.post("/{scan_id}/process")
def process_scan(
    scan_id: str,
    background_tasks: BackgroundTasks,
    sync: bool = Query(default=False),
    compare_secondary: bool = Query(default=False),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scan = _get_owned_scan(scan_id, current_user, db)
    scan.status = "processing"
    scan.error_message = None
    db.commit()

    if sync:
        _execute_ocr_with_session(scan.id, db, compare_secondary=compare_secondary)
        db.refresh(scan)
        return {"scan_id": scan.id, "status": scan.status, "product_state": scan.product_state}

    background_tasks.add_task(_run_ocr_job, scan.id, compare_secondary)
    return {"scan_id": scan.id, "status": "processing", "product_state": scan.product_state}


@router.get("/{scan_id}/status")
def get_scan_status(
    scan_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scan = _get_owned_scan(scan_id, current_user, db)
    return {
        "scan_id": scan.id,
        "status": scan.status,
        "product_state": scan.product_state,
        "error_message": scan.error_message,
        "completed_at": scan.completed_at,
    }


@router.get("/{scan_id}/extractions")
def get_scan_extractions(
    scan_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _get_owned_scan(scan_id, current_user, db)
    exts = (
        db.query(OcrExtraction)
        .filter(OcrExtraction.scan_id == scan_id)
        .order_by(OcrExtraction.created_at.desc())
        .all()
    )
    return [
        {
            "extraction_id": e.id,
            "engine_name": e.engine_name,
            "raw_text": e.raw_text,
            "detected_heading": e.detected_heading,
            "overall_confidence": e.overall_confidence,
            "tokens": e.tokens_json,
            "disputed_tokens": e.disputed_tokens_json,
            "user_confirmed": e.user_confirmed,
            "confirmed_at": e.confirmed_at,
        }
        for e in exts
    ]


@router.patch("/{scan_id}/ingredients/{ingredient_index}")
def update_extracted_ingredient(
    scan_id: str,
    ingredient_index: int,
    payload: IngredientCorrectionRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _get_owned_scan(scan_id, current_user, db)
    ext = (
        db.query(OcrExtraction)
        .filter(OcrExtraction.scan_id == scan_id)
        .order_by(OcrExtraction.created_at.desc())
        .first()
    )
    if not ext:
        raise not_found_error("OCR extraction")

    tokens = list(ext.tokens_json or [])
    if ingredient_index < 0 or ingredient_index >= len(tokens):
        raise not_found_error("Extracted ingredient index")

    if payload.delete_token:
        tokens.pop(ingredient_index)
    else:
        item = dict(tokens[ingredient_index])
        if payload.corrected_text is not None:
            matcher = InciNormalizerAndMatcher(db=db)
            rematched = matcher.match_token(
                raw_ocr_text=payload.corrected_text.strip(),
                ocr_confidence=item.get("ocr_confidence"),
                sequence_order=item.get("sequence", ingredient_index + 1),
            )
            rematched["original_ocr_text"] = item.get("original_ocr_text", payload.corrected_text.strip())
            rematched["user_edited_text"] = payload.corrected_text.strip()
            rematched["verification_status"] = payload.verification_status or "USER_CORRECTED"
            rematched["needs_review"] = False
            tokens[ingredient_index] = rematched
        elif payload.verification_status:
            item["verification_status"] = payload.verification_status
            item["needs_review"] = False
            tokens[ingredient_index] = item

        if payload.new_sequence is not None and 1 <= payload.new_sequence <= len(tokens):
            moved = tokens.pop(ingredient_index)
            tokens.insert(payload.new_sequence - 1, moved)

    for idx, t in enumerate(tokens, start=1):
        t["sequence"] = idx

    ext.tokens_json = tokens
    db.commit()
    return {"scan_id": scan_id, "tokens": tokens}


@router.post("/{scan_id}/confirm")
def confirm_scan(
    scan_id: str,
    payload: ConfirmScanRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scan = _get_owned_scan(scan_id, current_user, db)
    if scan.status not in ("completed", "confirmed"):
        raise AppException(
            409,
            "SCAN_NOT_COMPLETED",
            f"Scan cannot be confirmed until processing is completed (current status: {scan.status}).",
        )

    ext = (
        db.query(OcrExtraction)
        .filter(OcrExtraction.scan_id == scan.id)
        .order_by(OcrExtraction.created_at.desc())
        .first()
    )
    if not ext and scan.input_method != "barcode":
        raise AppException(
            409,
            "SCAN_NOT_COMPLETED",
            "OCR extraction has not completed for this scan.",
        )

    tokens: List[Dict[str, Any]] = []
    if ext:
        tokens = list(ext.tokens_json or [])
        for tok in tokens:
            if tok.get("verification_status") in ("EXACT_MATCH", "VERIFIED_SYNONYM", "PROBABLE_MATCH"):
                tok["needs_review"] = False
        ext.tokens_json = tokens
        if not ext.user_confirmed:
            ext.user_confirmed = True
            ext.confirmed_at = datetime.now(timezone.utc)

    # Save unknown/user-submitted product record idempotently without fabricating BPOM verification
    if not scan.product_id and payload.save_as_unknown_product:
        clean_name = (payload.product_name or "").strip() or f"Unverified Scanned Product ({scan.id[:8]})"
        clean_brand = (payload.brand or "").strip() or "Unverified / Unknown Brand"
        slug = re.sub(r"[^a-z0-9]+", "-", f"scan-{scan.id[:12]}").strip("-")
        prod = Product(
            slug=slug,
            name=clean_name,
            brand=clean_brand,
            category=payload.category,
            record_status="USER_SUBMITTED",
            raw_inci_text=", ".join(t.get("user_edited_text") or t.get("original_ocr_text", "") for t in tokens),
            created_by_user_id=current_user.id,
        )
        db.add(prod)
        db.flush()
        for idx, t in enumerate(tokens, start=1):
            db.add(
                ProductIngredient(
                    product_id=prod.id,
                    ingredient_id=t.get("matched_ingredient_id"),
                    ingredient_order=idx,
                    raw_ocr_text=t.get("original_ocr_text", ""),
                    normalized_inci_name=t.get("normalized_candidate"),
                    ocr_confidence=t.get("ocr_confidence"),
                    matching_confidence=t.get("matching_confidence"),
                    verification_status=t.get("verification_status", "UNKNOWN"),
                )
            )
        scan.product_id = prod.id
        scan.product_state = "USER_SUBMITTED"
    elif scan.product_id:
        scan.product_state = scan.product_state if scan.product_state == "USER_SUBMITTED" else "CATALOG_MATCHED"
    else:
        scan.product_state = "INCI_EXTRACTED" if tokens else "UNKNOWN_PRODUCT"

    scan.status = "confirmed"
    db.commit()
    return {
        "scan_id": scan.id,
        "status": scan.status,
        "product_state": scan.product_state,
        "product_id": scan.product_id,
        "confirmed_tokens_count": len(tokens),
        "bpom_verified": False,
    }


@router.post("/{scan_id}/retry")
def retry_scan(
    scan_id: str,
    background_tasks: BackgroundTasks,
    sync: bool = Query(default=False),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    scan = _get_owned_scan(scan_id, current_user, db)
    scan.status = "processing"
    db.commit()
    if sync:
        _execute_ocr_with_session(scan.id, db, compare_secondary=True)
        db.refresh(scan)
        return {"scan_id": scan.id, "status": scan.status}
    background_tasks.add_task(_run_ocr_job, scan.id, True)
    return {"scan_id": scan.id, "status": "processing"}
