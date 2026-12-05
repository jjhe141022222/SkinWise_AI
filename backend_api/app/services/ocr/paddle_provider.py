import os
from typing import Optional
import numpy as np

from app.services.ocr.base import OcrLine, OcrProvider, OcrProviderResult


class PaddleOcrProvider(OcrProvider):
    engine_name = "paddleocr"

    def __init__(self):
        self._engine = None
        self._load_error: Optional[str] = None

    def _get_engine(self):
        if self._engine is not None or self._load_error is not None:
            return self._engine
        try:
            os.environ.setdefault("PADDLE_PDX_DISABLE_MODEL_SOURCE_CHECK", "True")
            from paddleocr import PaddleOCR
            try:
                self._engine = PaddleOCR(use_textline_orientation=True, lang="en")
            except TypeError:
                self._engine = PaddleOCR(use_angle_cls=True, lang="en", show_log=False)
        except Exception as exc:
            self._load_error = str(exc)
        return self._engine

    def recognize(self, image_bgr: np.ndarray) -> OcrProviderResult:
        engine = self._get_engine()
        if engine is None:
            return OcrProviderResult(
                engine_name=self.engine_name,
                available=False,
                raw_text="",
                error=self._load_error or "PaddleOCR unavailable",
            )

        lines = []
        try:
            raw_res = engine.predict(image_bgr) if hasattr(engine, "predict") else engine.ocr(image_bgr, cls=True)
            if isinstance(raw_res, list):
                for item in raw_res:
                    if isinstance(item, dict) and "rec_texts" in item:
                        texts = item.get("rec_texts") or []
                        scores = item.get("rec_scores") or []
                        polys = item.get("dt_polys") or []
                        for idx, txt in enumerate(texts):
                            t = str(txt or "").strip()
                            if not t:
                                continue
                            conf = float(scores[idx]) if idx < len(scores) else 0.0
                            bbox = polys[idx].tolist() if idx < len(polys) and hasattr(polys[idx], "tolist") else []
                            lines.append(OcrLine(text=t, confidence=conf, bbox=bbox))
                    elif isinstance(item, list):
                        for det in item:
                            if not isinstance(det, (list, tuple)) or len(det) < 2:
                                continue
                            bbox = det[0] if isinstance(det[0], list) else []
                            rec = det[1]
                            if isinstance(rec, (list, tuple)) and len(rec) >= 2:
                                t = str(rec[0] or "").strip()
                                conf = float(rec[1])
                                if t:
                                    lines.append(OcrLine(text=t, confidence=conf, bbox=bbox))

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
