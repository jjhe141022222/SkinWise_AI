from typing import Optional
from fastapi import APIRouter, Depends, File, UploadFile
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.exceptions import AppException
from app.db.session import get_db
from app.services.ocr.barcode_service import BarcodeService
from app.services.ocr.preprocessing import validate_image_bytes

router = APIRouter(prefix="/barcodes", tags=["barcodes"])
_barcode_svc = BarcodeService()


class BarcodeLookupRequest(BaseModel):
    code: str


@router.post("/lookup")
def lookup_barcode(payload: BarcodeLookupRequest, db: Session = Depends(get_db)):
    val = _barcode_svc.validate_barcode_format(payload.code)
    if not val["valid"]:
        raise AppException(400, "INVALID_BARCODE", "Barcode value cannot be empty.")
    return _barcode_svc.lookup_catalog(payload.code, db=db)


@router.post("/scan-image")
async def scan_barcode_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    raw = await file.read()
    try:
        _, img_bgr = validate_image_bytes(raw)
    except ValueError as exc:
        raise AppException(400, "INVALID_IMAGE", str(exc))

    det = _barcode_svc.scan_image(img_bgr)
    if not det["found"]:
        return {
            "status": "NO_BARCODE_DETECTED",
            "found": False,
            "bpom_verified": False,
            "message": "No barcode or QR code detected in the image.",
        }
    catalog_res = _barcode_svc.lookup_catalog(det["code"], db=db)
    return {
        **catalog_res,
        "found": True,
        "scan_engine": det["engine"],
        "detected_format": det["format"],
    }
