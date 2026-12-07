from typing import Any, Dict, List, Optional, Tuple
import numpy as np
from sqlalchemy.orm import Session

from app.services.ocr.base import OcrProviderResult
from app.services.ocr.confidence import InciNormalizerAndMatcher, compare_engine_tokens
from app.services.ocr.easy_provider import EasyOcrProvider
from app.services.ocr.paddle_provider import PaddleOcrProvider
from app.services.ocr.preprocessing import ImagePreprocessor
from app.services.ocr.tesseract_provider import TesseractOcrProvider
from app.services.ocr.text_detection import InciExtractor


class OcrOrchestrator:
    """
    Coordinates preprocessing, primary OCR, optional secondary comparison,
    INCI extraction, and database matching.
    """

    def __init__(self):
        self.preprocessor = ImagePreprocessor()
        self.paddle = PaddleOcrProvider()
        self.easy = EasyOcrProvider()
        self.tesseract = TesseractOcrProvider()
        self.extractor = InciExtractor()

    def process_images(
        self,
        images_with_meta: List[Tuple[str, np.ndarray]],
        db: Session,
        compare_secondary: bool = False,
    ) -> Dict[str, Any]:
        # Prioritize ingredient_label images first, preserving relative order otherwise
        priority_map = {
            "ingredient_label": 0,
            "back": 1,
            "side": 2,
            "front": 3,
            "barcode": 4,
            "additional": 5,
        }
        ordered = sorted(images_with_meta, key=lambda pair: priority_map.get(pair[0], 9))

        quality_reports: List[Dict[str, Any]] = []
        primary_results: List[OcrProviderResult] = []
        secondary_results: List[OcrProviderResult] = []

        for category, img_bgr in ordered:
            q_rep = self.preprocessor.assess_quality(img_bgr).to_dict()
            q_rep["capture_category"] = category
            quality_reports.append(q_rep)

            pre = self.preprocessor.normalize_and_enhance(img_bgr, include_extra_passes=False)
            target_img = pre["enhanced_bgr"]

            p_res = self._recognize_with_fallback(target_img)
            extracted_pass = self.extractor.extract(p_res.raw_text)
            if (
                p_res.available
                and (q_rep["suitable"] or bool(p_res.raw_text.strip()))
                and (len(extracted_pass["tokens"]) < 4 or (p_res.overall_confidence or 0.0) < 0.65)
            ):
                candidates: List[OcrProviderResult] = [p_res]
                sharpened = self.preprocessor.build_sharpened_pass(target_img)
                candidates.append(self._recognize_with_fallback(sharpened))

                adaptive = self.preprocessor.build_adaptive_threshold_pass(target_img)
                candidates.append(self._recognize_with_fallback(adaptive))

                # Also try single-column Tesseract PSM 4 for dense INCI blocks if primary wasn't strong
                if p_res.engine_name == "tesseract":
                    candidates.append(self.tesseract.recognize(target_img, psm=4))

                # For tall dense labels, run overlapping horizontal strip OCR and merge lines
                tiles = self.preprocessor.extract_horizontal_tiles(target_img, num_tiles=3)
                if tiles:
                    merged_lines = []
                    seen_line_txt = set()
                    for tile in tiles:
                        t_res = self._recognize_with_fallback(tile)
                        for ln in t_res.lines:
                            norm_ln = ln.text.strip().lower()
                            if norm_ln and norm_ln not in seen_line_txt:
                                seen_line_txt.add(norm_ln)
                                merged_lines.append(ln)
                    if merged_lines:
                        tile_confs = [ln.confidence for ln in merged_lines]
                        candidates.append(
                            OcrProviderResult(
                                engine_name=p_res.engine_name,
                                available=True,
                                raw_text="\n".join(ln.text for ln in merged_lines),
                                lines=merged_lines,
                                overall_confidence=round(sum(tile_confs) / len(tile_confs), 4),
                            )
                        )

                best_res = p_res
                best_score = (len(extracted_pass["tokens"]), p_res.overall_confidence or 0.0)
                for cand in candidates[1:]:
                    if not cand.available or not cand.raw_text.strip():
                        continue
                    cand_ext = self.extractor.extract(cand.raw_text)
                    cand_score = (len(cand_ext["tokens"]), cand.overall_confidence or 0.0)
                    if cand_score > best_score:
                        best_score = cand_score
                        best_res = cand
                p_res = best_res

            if compare_secondary:
                secondary_results.append(self.easy.recognize(target_img))

            primary_results.append(p_res)

        combined_raw = "\n".join(r.raw_text for r in primary_results if r.raw_text)
        extracted = self.extractor.extract(combined_raw)
        tokens_raw: List[str] = extracted["tokens"]  # type: ignore[assignment]

        # Estimate per-token OCR confidence by matching token substring back to OCR lines
        all_lines = [ln for r in primary_results for ln in r.lines]
        overall_confs = [r.overall_confidence for r in primary_results if r.overall_confidence is not None]
        mean_ocr_conf = round(sum(overall_confs) / len(overall_confs), 4) if overall_confs else None

        matcher = InciNormalizerAndMatcher(db=db)
        seen_norm = set()
        matched_tokens: List[Dict[str, Any]] = []

        for idx, raw_tok in enumerate(tokens_raw, start=1):
            tok_conf = self._find_line_confidence(raw_tok, all_lines, mean_ocr_conf)
            norm_key = raw_tok.strip().lower()
            is_dup = norm_key in seen_norm
            seen_norm.add(norm_key)
            matched_tokens.append(
                matcher.match_token(
                    raw_ocr_text=raw_tok,
                    ocr_confidence=tok_conf,
                    sequence_order=idx,
                    is_duplicate=is_dup,
                )
            )

        sec_raw = "\n".join(r.raw_text for r in secondary_results if r.raw_text)
        disputed = []
        if sec_raw:
            sec_tokens = self.extractor.extract(sec_raw)["tokens"]  # type: ignore[index]
            disputed = compare_engine_tokens(tokens_raw, sec_tokens)  # type: ignore[arg-type]

        engine_names = sorted({r.engine_name for r in primary_results if r.available})
        ocr_errors = [f"{r.engine_name}: {r.error}" for r in primary_results if r.error]
        return {
            "engine_name": "+".join(engine_names) if engine_names else "unavailable",
            "ocr_errors": ocr_errors,
            "quality_reports": quality_reports,
            "raw_text": combined_raw,
            "detected_heading": extracted["detected_heading"],
            "ignored_sections": extracted["ignored_sections"],
            "packaging_metadata": extracted.get("packaging_metadata", {}),
            "overall_confidence": mean_ocr_conf,
            "tokens": matched_tokens,
            "disputed_tokens": disputed,
            "bounding_boxes": [
                {"text": ln.text, "confidence": ln.confidence, "bbox": ln.bbox}
                for ln in all_lines[:150]
            ],
        }

    def process_raw_text(self, raw_text: str, db: Session) -> Dict[str, Any]:
        extracted = self.extractor.extract(raw_text)
        tokens_raw: List[str] = extracted["tokens"]  # type: ignore[assignment]
        matcher = InciNormalizerAndMatcher(db=db)
        seen_norm = set()
        matched_tokens: List[Dict[str, Any]] = []
        for idx, raw_tok in enumerate(tokens_raw, start=1):
            norm_key = raw_tok.strip().lower()
            is_dup = norm_key in seen_norm
            seen_norm.add(norm_key)
            matched_tokens.append(
                matcher.match_token(
                    raw_ocr_text=raw_tok,
                    ocr_confidence=1.0,
                    sequence_order=idx,
                    is_duplicate=is_dup,
                )
            )
        return {
            "engine_name": "manual_input",
            "quality_reports": [],
            "raw_text": raw_text,
            "detected_heading": extracted["detected_heading"],
            "ignored_sections": extracted["ignored_sections"],
            "overall_confidence": 1.0,
            "tokens": matched_tokens,
            "disputed_tokens": [],
            "bounding_boxes": [],
        }

    def _recognize_with_fallback(self, img: np.ndarray) -> OcrProviderResult:
        p_res = self.paddle.recognize(img)
        if p_res.available and p_res.lines:
            return p_res

        e_res = self.easy.recognize(img)
        if e_res.available and e_res.lines:
            return e_res

        t_res = self.tesseract.recognize(img)
        if t_res.available and t_res.lines:
            return t_res

        for candidate in (t_res, e_res, p_res):
            if candidate.available:
                return candidate

        errors = [r.error for r in (p_res, e_res, t_res) if r.error]
        return OcrProviderResult(
            engine_name="unavailable",
            available=False,
            raw_text="",
            error="; ".join(errors) if errors else "No OCR engine is available on this server.",
        )

    @staticmethod
    def _find_line_confidence(token: str, lines: list, fallback: Optional[float]) -> Optional[float]:
        low = token.lower()
        for ln in lines:
            if low in ln.text.lower():
                return float(ln.confidence)
        return fallback
