"""
SkinWise AI - Data Integrity & Provenance Registry (Feature 8)
Menyimpan secara terpisah 7 tahap data pemindaian untuk menjamin keterlacakan (traceability):
1. Original uploaded image
2. Cropped ingredient-region image
3. Raw OCR output
4. Enhanced OCR output
5. User-corrected ingredient list
6. Final confirmed ingredient list
7. Ingredient analysis results

Aturan Ketat:
- TIDAK PERNAH menimpa hasil OCR asli dengan koreksi AI.
- Pengguna & developer dapat menelusuri tepat di mana perubahan terjadi di setiap langkah.
"""

import time

class ScanDataIntegrityRegistry:
    def __init__(self):
        # Menyimpan sesi pemindaian aktif
        self.current_session = {
            "session_id": "session_default",
            "timestamp": time.time(),
            "original_uploaded_image": "",
            "cropped_ingredient_region": "",
            "raw_ocr_output": "",
            "enhanced_ocr_output": "",
            "user_corrected_list": [],
            "final_confirmed_list": [],
            "ingredient_analysis_results": None,
            "provenance_logs": []
        }

    def reset_session(self, session_id: str = None):
        """Mereset sesi untuk pemindaian baru."""
        self.current_session = {
            "session_id": session_id or f"scan_{int(time.time())}",
            "timestamp": time.time(),
            "original_uploaded_image": "",
            "cropped_ingredient_region": "",
            "raw_ocr_output": "",
            "enhanced_ocr_output": "",
            "user_corrected_list": [],
            "final_confirmed_list": [],
            "ingredient_analysis_results": None,
            "provenance_logs": ["Sesi pemindaian baru dimulai."]
        }

    def record_step_1_and_2(self, original_img_b64: str, cropped_region_b64: str, heading: str):
        """Merekam Tahap 1 (Original Image) & Tahap 2 (Cropped Ingredient Region)."""
        self.current_session["original_uploaded_image"] = original_img_b64 or ""
        self.current_session["cropped_ingredient_region"] = cropped_region_b64 or ""
        self.current_session["provenance_logs"].append(
            f"Tahap 1 & 2: Gambar asli dicatat. Area komposisi dipotong dengan heading '{heading}'."
        )

    def record_step_3_and_4(self, raw_ocr: str, enhanced_ocr: str, multi_engine_summary: dict = None):
        """Merekam Tahap 3 (Raw OCR) & Tahap 4 (Enhanced OCR) tanpa menimpa."""
        self.current_session["raw_ocr_output"] = raw_ocr or ""
        self.current_session["enhanced_ocr_output"] = enhanced_ocr or ""
        self.current_session["provenance_logs"].append(
            f"Tahap 3 & 4: OCR mentah berhasil dicatat ({len(raw_ocr)} karakter). "
            f"Enhanced OCR dicatat terpisah tanpa menimpa teks asli."
        )

    def record_step_5(self, user_corrected_tokens: list):
        """Merekam Tahap 5: Koreksi manual pengguna."""
        self.current_session["user_corrected_list"] = list(user_corrected_tokens)
        self.current_session["provenance_logs"].append(
            f"Tahap 5: Daftar dikoreksi oleh pengguna ({len(user_corrected_tokens)} bahan)."
        )

    def record_step_6_and_7(self, confirmed_list: list, analysis_results: dict):
        """Merekam Tahap 6 (Final Confirmed List) & Tahap 7 (Ingredient & Formulation Analysis)."""
        self.current_session["final_confirmed_list"] = list(confirmed_list)
        self.current_session["ingredient_analysis_results"] = analysis_results
        self.current_session["provenance_logs"].append(
            f"Tahap 6 & 7: Pengguna mengonfirmasi {len(confirmed_list)} bahan. Analisis formulasi selesai dieksekusi."
        )

    def get_integrity_trace(self) -> dict:
        """Mengembalikan seluruh 7 tahap data secara terstruktur untuk inspeksi."""
        return {
            "session_id": self.current_session["session_id"],
            "timestamp": self.current_session["timestamp"],
            "stages": {
                "stage_1_original_image": bool(self.current_session["original_uploaded_image"]),
                "stage_2_cropped_region": bool(self.current_session["cropped_ingredient_region"]),
                "stage_3_raw_ocr_output": self.current_session["raw_ocr_output"],
                "stage_4_enhanced_ocr_output": self.current_session["enhanced_ocr_output"],
                "stage_5_user_corrected_list": self.current_session["user_corrected_list"],
                "stage_6_final_confirmed_list": self.current_session["final_confirmed_list"],
                "stage_7_analysis_results": self.current_session["ingredient_analysis_results"] is not None
            },
            "provenance_logs": self.current_session["provenance_logs"],
            "raw_ocr_preview": self.current_session["raw_ocr_output"][:300] if self.current_session["raw_ocr_output"] else "",
            "confirmed_count": len(self.current_session["final_confirmed_list"])
        }

# Singleton instance
data_integrity_registry = ScanDataIntegrityRegistry()
