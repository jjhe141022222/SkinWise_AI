from typing import Optional
import numpy as np

from app.services.ocr.base import OcrLine, OcrProvider, OcrProviderResult


class EasyOcrProvider(OcrProvider):
    engine_name = "easyocr"

    def __init__(self):
        self._reader = None
        self._load_error: Optional[str] = None

    def _get_reader(self):
        if self._reader is not None or self._load_error is not None:
            return self._reader
        try:
            import easyocr
            self._reader = easyocr.Reader(["en", "id"], gpu=False, verbose=False)
        except Exception as exc:
            self._load_error = str(exc)
        return self._reader

    def recognize(self, image_bgr: np.ndarray) -> OcrProviderResult:
        reader = self._get_reader()
        if reader is None:
            return OcrProviderResult(
                engine_name=self.engine_name,
                available=False,
                raw_text="",
                error=self._load_error or "EasyOCR unavailable",
            )
        try:
            res = reader.readtext(image_bgr)
            lines = []
            for bbox, text, conf in res:
                t = str(text or "").strip()
                if t:
                    clean_box = [[float(pt[0]), float(pt[1])] for pt in bbox] if bbox else []
                    lines.append(OcrLine(text=t, confidence=float(conf), bbox=clean_box))
            raw_text = "\n".join(l.text for l in lines)
            overall = sum(l.confidence for l in lines) / len(lines) if lines else 0.0
            return OcrProviderResult(
                engine_name=self.engine_name,
                available=True,
                raw_text=raw_text,
                lines=lines,
                overall_confidence=round(overall, 4) if lines else 0.0,
            )
        except Exception as exc:
            return OcrProviderResult(
                engine_name=self.engine_name,
                available=True,
                raw_text="",
                error=str(exc),
            )
