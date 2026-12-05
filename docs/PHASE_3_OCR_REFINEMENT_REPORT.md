# Phase 3 OCR Refinement Report — Ingredient Segmentation & INCI Extraction

## 1. Root Causes Identified
1. **Period-Separated OCR Merge (`Tocopheryl Acetate. Glyceryl Glucoside`)**:
   - `split_inci_preserving_parentheses_and_numbers` in `backend_api/app/services/ocr/text_detection.py` only split on `,`, `;`, and `•`. When PaddleOCR misread a comma as a period (`Tocopheryl Acetate. Glyceryl Glucoside`), both ingredients were merged into a single token.
2. **Incomplete Packaging Stop-Section & Non-INCI Filtering**:
   - `STOP_SECTION_PATTERN` in `text_detection.py` did not cover Indonesian/English manufacturer prefixes (`Diproduksi oleh`, `PT Beiersdorf`), BPOM NIE numbers (`NA18...`), WhatsApp/phone numbers, URLs (`www.nivea.co.id`), article numbers (`Art. No.`), or volume labels (`200 ml`).
   - Bilingual labels with multiple headings (`Ingredients:` + `Komposisi:`) could re-open capture and duplicate the entire ingredient list.
3. **Database Coverage vs OCR Accuracy**:
   - Valid INCI ingredients not yet seeded in `ingredients` (e.g., `C15-19 Alkane`, `Distarch Phosphate`, `Dimethicone`, `Glyceryl Stearate Citrate`) are intentionally classified as `UNKNOWN` (`matching_confidence = 0.0`, `needs_review = True`) rather than falsely matched, while keeping `ocr_confidence` separate.

---

## 2. Changes Made
- **`backend_api/app/services/ocr/text_detection.py`**:
  - Added smart period splitting at `depth == 0` when followed by whitespace + letter, while preserving decimals (`1.2-Hexanediol`) and legitimate INCI abbreviations (`Alcohol Denat.`).
  - Expanded `STOP_SECTION_PATTERN` and added `NON_INCI_TOKEN_PATTERNS` / `is_non_inci_noise()` to exclude BPOM numbers, WhatsApp/phone numbers, URLs, article numbers, volumes, and manufacturer addresses while retaining them in `ignored_sections` and preserving `raw_text` for traceability.
  - Prevented duplicate capture across multiple composition headings (`duplicate_heading:...` in `ignored_sections`).
- **`backend_api/app/services/ocr/confidence.py`**:
  - Added `suspicious_segmentation` detection (`". "` inside token, length > 60, or > 6 words) to `needs_review` while keeping `ocr_confidence` and `matching_confidence` strictly separate.
- **`backend_api/tests/test_phase3_ocr_refinement.py`**:
  - Added regression tests validating the full 17-item NIVEA Intensive Moisture Body Lotion sequence, separation of `Tocopheryl Acetate` and `Glyceryl Glucoside`, preservation of `Alcohol Denat.` and `C15-19 Alkane`, exclusion of non-INCI packaging noise, `UNKNOWN` honesty, empty/missing/multiple headings, and duplicate flagging.

---

## 3. Remaining Limitations
- Ingredients not present in the curated `ingredients` monograph table (e.g. `C15-19 Alkane`, `Distarch Phosphate`, `Dimethicone`, `Glyceryl Stearate Citrate`, `Isopropyl Palmitate`, `Carbomer`, `Cetearyl Alcohol`, `Sodium Hydroxide`, `Persea Gratissima Oil`, `Vitis Vinifera Seed Oil`) remain `UNKNOWN` until verified monographs are seeded — this is intentional to prevent fabricated ingredient claims.
