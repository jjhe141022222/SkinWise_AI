import re
from typing import Any, Dict, Optional
import cv2
import numpy as np
from sqlalchemy.orm import Session

from app.models.tables import Product, ProductBarcode
from app.services.ocr.paddle_provider import PaddleOcrProvider


class BarcodeService:
    """
    Image & manual barcode/QR scanner supporting EAN-13, EAN-8, UPC-A, UPC-E, Code 128, QR.
    Note: Barcode recognition identifies catalog entries only and NEVER proves BPOM authenticity.
    """

    def __init__(self):
        self._ocr = PaddleOcrProvider()

    @staticmethod
    def validate_barcode_format(code: str) -> Dict[str, Any]:
        clean = (code or "").strip()
        if not clean:
            return {"valid": False, "format": None, "normalized": ""}
        if re.fullmatch(r"\d{13}", clean):
            return {"valid": True, "format": "EAN-13", "normalized": clean}
        if re.fullmatch(r"\d{12}", clean):
            return {"valid": True, "format": "UPC-A", "normalized": clean}
        if re.fullmatch(r"\d{8}", clean):
            return {"valid": True, "format": "EAN-8/UPC-E", "normalized": clean}
        if re.fullmatch(r"[A-Za-z0-9\-_.]{4,64}", clean):
            return {"valid": True, "format": "CODE-128/QR", "normalized": clean}
        return {"valid": True, "format": "QR/OTHER", "normalized": clean}

    def scan_image(self, image_bgr: np.ndarray) -> Dict[str, Any]:
        detected_code: Optional[str] = None
        detected_format: Optional[str] = None
        engine: Optional[str] = None

        if hasattr(cv2, "barcode") and hasattr(cv2.barcode, "BarcodeDetector"):
            bd = cv2.barcode.BarcodeDetector()
            gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)
            clahe = cv2.createCLAHE(clipLimit=2.2, tileGridSize=(8, 8)).apply(gray)
            for cand in (image_bgr, cv2.cvtColor(clahe, cv2.COLOR_GRAY2BGR)):
                try:
                    ok, infos, types, _ = bd.detectAndDecodeWithType(cand)
                    if ok and infos:
                        for i, val in enumerate(infos):
                            c = str(val or "").strip()
                            if c:
                                detected_code = c
                                detected_format = str(types[i]) if types and i < len(types) else "barcode"
                                engine = "OpenCV BarcodeDetector"
                                break
                    if detected_code:
                        break
                except Exception:
                    pass

        if not detected_code and hasattr(cv2, "QRCodeDetector"):
            try:
                qd = cv2.QRCodeDetector()
                qval, _, _ = qd.detectAndDecode(image_bgr)
                if qval and str(qval).strip():
                    detected_code = str(qval).strip()
                    detected_format = "QR_CODE"
                    engine = "OpenCV QRCodeDetector"
            except Exception:
                pass

        if not detected_code:
            res = self._ocr.recognize(image_bgr)
            compact = re.sub(r"[^A-Z0-9]", "", (res.raw_text or "").upper())
            m = re.search(r"(?<!\d)\d{8,14}(?!\d)", compact)
            if m:
                detected_code = m.group(0)
                detected_format = self.validate_barcode_format(detected_code)["format"]
                engine = "OCR Digit Fallback"

        return {
            "found": bool(detected_code),
            "code": detected_code,
            "format": detected_format,
            "engine": engine,
        }

    def lookup_catalog(self, code: str, db: Session) -> Dict[str, Any]:
        val = self.validate_barcode_format(code)
        bc = db.query(ProductBarcode).filter(ProductBarcode.barcode_value == val["normalized"]).first()
        if not bc:
            return {
                "status": "UNKNOWN_BARCODE",
                "barcode": val["normalized"],
                "format": val["format"],
                "product": None,
                "bpom_verified": False,
                "disclaimer": "Barcode is not in internal catalog. Continue with INCI packaging scan.",
            }
        prod = db.query(Product).filter(Product.id == bc.product_id).first()
        return {
            "status": "CATALOG_MATCHED" if prod else "UNKNOWN_BARCODE",
            "barcode": val["normalized"],
            "format": bc.barcode_type,
            "product": {
                "id": prod.id,
                "name": prod.name,
                "brand": prod.brand,
                "category": prod.category,
                "record_status": prod.record_status,
            } if prod else None,
            "bpom_verified": False,
            "disclaimer": "Catalog match via barcode does NOT verify BPOM registration or product authenticity.",
        }
