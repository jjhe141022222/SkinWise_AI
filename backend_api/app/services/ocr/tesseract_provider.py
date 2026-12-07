from typing import Optional
import cv2
import numpy as np

from app.services.ocr.base import OcrLine, OcrProvider, OcrProviderResult


class TesseractOcrProvider(OcrProvider):
    """
    Lightweight local OCR provider via pytesseract + tesseract-ocr system binary.
    Memory footprint (~40-80MB RAM, ~35MB image) fits 512MB production containers.
    """

    engine_name = "tesseract"

    def __init__(self):
        self._load_error: Optional[str] = None

    def _get_module(self):
        if self._load_error is not None:
            return None
        try:
            import pytesseract  # type: ignore

            return pytesseract
        except Exception as exc:
            self._load_error = f"pytesseract unavailable: {exc}"
            return None

    def recognize(self, image_bgr: np.ndarray, psm: int = 6) -> OcrProviderResult:
        pytesseract = self._get_module()
        if pytesseract is None:
            return OcrProviderResult(
                engine_name=self.engine_name,
                available=False,
                raw_text="",
                error=self._load_error or "pytesseract unavailable",
            )
        try:
            rgb = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2RGB)
            data = pytesseract.image_to_data(
                rgb,
                lang="eng",
                config=f"--psm {int(psm)}",
                output_type=pytesseract.Output.DICT,
            )
            lines: list[OcrLine] = []
            grouped: dict[tuple[int, int, int], list[tuple[str, float, list[list[float]]]]] = {}
            n = len(data.get("text", []))
            for i in range(n):
                txt = str(data["text"][i] or "").strip()
                if not txt:
                    continue
                conf_raw = float(data["conf"][i]) if str(data["conf"][i]).strip() != "-1" else 60.0
                conf = max(0.0, min(1.0, conf_raw / 100.0))
                x, y, w, h = int(data["left"][i]), int(data["top"][i]), int(data["width"][i]), int(data["height"][i])
                box = [[float(x), float(y)], [float(x + w), float(y)], [float(x + w), float(y + h)], [float(x), float(y + h)]]
                key = (int(data["block_num"][i]), int(data["par_num"][i]), int(data["line_num"][i]))
                grouped.setdefault(key, []).append((txt, conf, box))

            sorted_groups = sorted(
                grouped.values(),
                key=lambda words: (min(w[2][0][1] for w in words), min(w[2][0][0] for w in words)),
            )
            for words in sorted_groups:
                line_text = " ".join(w[0] for w in words).strip()
                if not line_text:
                    continue
                mean_conf = sum(w[1] for w in words) / len(words)
                lines.append(OcrLine(text=line_text, confidence=round(mean_conf, 4), bbox=words[0][2]))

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
                available=False,
                raw_text="",
                error=f"Tesseract OCR execution failed: {exc}",
            )
