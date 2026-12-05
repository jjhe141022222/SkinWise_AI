# SkinWise AI — Phase 3 OCR & INCI Extraction Benchmark

**Script:** `backend_api/scripts/run_ocr_benchmark.py`  
**Pipeline Evaluated:** `ImagePreprocessor` (OpenCV quality gate, deskew, bilateral denoise, CLAHE) -> `PaddleOcrProvider` (`PP-OCRv6_medium_det` + `PP-OCRv6_medium_rec` + `PP-LCNet_x1_0_textline_ori`) -> `InciExtractor` -> `InciNormalizerAndMatcher` (PostgreSQL/SQLite `ingredients` DB).

---

## Executed Benchmark Results (Synthetic Packaging Fixtures)

| Test Case | Latency (ms) | CER | Precision | Recall | F1 | Exact Sequence | Observed Output Notes |
| :--- | ---: | ---: | ---: | ---: | ---: | :---: | :--- |
| **Clean Standard Label** | 6110 | 0.000 | 1.00 | 1.00 | 1.00 | Yes | Extracted all 6 INCI tokens cleanly (`Aqua` .. `Salicylic Acid`). First call includes model load warm-up. |
| **Multisection Packaging (With Directions & Warnings)** | 2169 | 0.000 | 1.00 | 1.00 | 1.00 | Yes | Isolated `KOMPOSISI:` block; ignored `CARA PAKAI:` and `PERHATIAN:`. |
| **Tilted Packaging (+7 deg)** | 1759 | 0.000 | 1.00 | 1.00 | 1.00 | Yes | Hough skew correction + textline orientation handled tilt cleanly. |
| **Low-Light Noisy Label** | 1465 | 0.098 | 0.75 | 0.75 | 0.75 | No | First token degraded (`CI: ua` instead of `Aqua`); remaining 3 tokens matched. Highlights why low-confidence review UI is mandatory. |
| **Small Typography + Chemical Locants & Unknown Botanical** | 1733 | 0.000 | 1.00 | 1.00 | 1.00 | Yes | Preserved `1,2-Hexanediol` (not split on comma) and unknown botanical `Morus Alba Root Extract` (`UNKNOWN`). |

- **Aggregate Across 5 Fixtures:** `avg_CER = 0.0195`, `avg_F1 = 0.9500`.

---

## Limitations & Scope
- Results above come from deterministic OpenCV-rendered packaging fixtures; real curved plastic bottles, metallic foils, and specular glare in user-submitted photos exhibit higher variance, which is why the UI exposes per-token OCR confidence, matching confidence, `needs_review` flags, and manual correction.
