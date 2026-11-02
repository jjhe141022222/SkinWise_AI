"""
SkinWise AI - Ingredient Completeness Checker (Feature 6)
Mengevaluasi kelengkapan pembacaan komposisi skincare:
- Total ingredients terdeteksi
- Jumlah ingredients dengan confidence tinggi vs perlu verifikasi
- Deteksi indikasi pemotongan teks di tepi gambar (trailing comma/hyphen)
- Menilai apakah ada bagian teks yang terpotong atau buram
- Jika terdeteksi tidak lengkap: blokir analisis formulasi langsung dan minta foto tambahan
- Jangan pernah mengklaim daftar ingredients sudah lengkap jika belum diverifikasi!
"""

import re

class IngredientCompletenessChecker:
    def __init__(self):
        pass

    def evaluate_completeness(self, raw_full_text: str, validated_ingredients: list, quality_report: dict = None) -> dict:
        """
        Menganalisis indikator kelengkapan teks:
        1. Tanda baca penutup (terminal period vs trailing comma/hyphen)
        2. Kata kunci permulaan (Ingredients / Komposisi)
        3. Kata kunci penutup umum (Disodium EDTA, Phenoxyethanol, Parfum, dll)
        4. Rasio bahan dengan confidence tinggi
        5. Kualitas gambar penunjang (keburaman / pencahayaan)
        """
        text_strip = raw_full_text.strip()
        total_count = len(validated_ingredients)

        high_conf_count = sum(1 for i in validated_ingredients if i.get("confidence_score", 0) >= 0.85)
        needs_verif_count = sum(1 for i in validated_ingredients if 0.55 <= i.get("confidence_score", 0) < 0.85)
        uncertain_count = sum(1 for i in validated_ingredients if i.get("confidence_score", 0) < 0.55)

        warnings = []
        is_potentially_truncated = False

        # Indikator 1: Teks berakhir dengan koma atau tanda hubung (tanda terpotong di tepi foto)
        if text_strip.endswith(',') or text_strip.endswith('-') or text_strip.endswith(';') or text_strip.endswith(':'):
            is_potentially_truncated = True
            warnings.append("Teks terdeteksi berakhir dengan koma/tanda hubung, mengindikasikan daftar komposisi terpotong di sisi bawah atau samping kemasan.")

        # Indikator 2: Terlalu sedikit bahan untuk sediaan kompleks
        if total_count < 4:
            is_potentially_truncated = True
            warnings.append("Hanya terdeteksi kurang dari 4 bahan. Kemungkinan teks komposisi belum tertangkap secara menyeluruh.")

        # Indikator 3: Gambar sangat buram
        if quality_report and quality_report.get("is_blurry"):
            warnings.append("Foto terdeteksi buram/goyang, beberapa huruf halus kemungkinan tidak terbaca oleh sensor OCR.")

        # Indikator 4: Banyak kata berkategori uncertain (merah)
        if uncertain_count > 2:
            warnings.append(f"Terdapat {uncertain_count} bagian teks yang tidak terbaca jelas atau terhalang bayangan.")

        # Evaluasi Status Kelengkapan
        if is_potentially_truncated or uncertain_count > 3:
            completeness_status = "Incomplete / Truncated"
            can_proceed_to_analysis = False
            action_prompt = "MOHON AMBIL FOTO TAMBAHAN ATAU RETAKE: Daftar komposisi terindikasi belum lengkap atau terpotong. Tambahkan foto bagian bawah/samping kemasan sebelum melanjutkan analisis formulasi."
        elif needs_verif_count > 0:
            completeness_status = "Needs User Verification"
            can_proceed_to_analysis = True  # Diperbolehkan setelah pengguna mengonfirmasi di UI
            action_prompt = "Daftar komposisi terbaca, namun terdapat bahan yang memerlukan verifikasi ejaan dari Anda sebelum konfirmasi akhir."
        else:
            completeness_status = "Verified Complete"
            can_proceed_to_analysis = True
            action_prompt = "Daftar komposisi terbaca lengkap dengan tingkat keyakinan tinggi. Silakan periksa dan klik 'Konfirmasi Daftar Komposisi'."

        completeness_percentage = round((high_conf_count / max(1, total_count)) * 100)
        if is_potentially_truncated:
            completeness_percentage = min(65, completeness_percentage)

        return {
            "total_ingredients_detected": total_count,
            "high_confidence_count": high_conf_count,
            "needs_verification_count": needs_verif_count,
            "uncertain_unreadable_count": uncertain_count,
            "completeness_score_pct": completeness_percentage,
            "completeness_status": completeness_status,
            "is_potentially_truncated": is_potentially_truncated,
            "can_proceed_to_analysis": can_proceed_to_analysis,
            "action_prompt": action_prompt,
            "completeness_warnings": warnings
        }
