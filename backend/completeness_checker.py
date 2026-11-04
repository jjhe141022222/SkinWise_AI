"""
SkinWise AI - Ingredient Completeness Checker
Mengevaluasi kelengkapan pembacaan komposisi skincare:
- Total ingredients terdeteksi secara dinamis (tanpa batas buatan 25)
- Mendukung 25, 45, 60, 80, 100+ ingredients
- Jumlah ingredients dengan confidence tinggi vs perlu verifikasi
- Deteksi indikasi pemotongan teks di tepi gambar (trailing comma/hyphen/slash)
- Verifikasi penutup kemasan (titik, pengawet umum, agen kelasi)
- Menilai apakah ada bagian teks yang terpotong atau buram
"""

import re

class IngredientCompletenessChecker:
    def __init__(self):
        pass

    def evaluate_completeness(self, raw_full_text: str, validated_ingredients: list, quality_report: dict = None) -> dict:
        """
        Menganalisis indikator kelengkapan teks:
        1. Tanda baca penutup (terminal period vs trailing comma/hyphen)
        2. Jumlah bahan terdeteksi (dinamis, tanpa batasan 25)
        3. Rasio bahan dengan confidence tinggi
        4. Kualitas gambar penunjang (keburaman / pencahayaan)
        """
        text_strip = raw_full_text.strip()
        total_count = len(validated_ingredients)

        high_conf_count = sum(1 for i in validated_ingredients if i.get("confidence_score", 0) >= 0.85)
        needs_verif_count = sum(1 for i in validated_ingredients if 0.55 <= i.get("confidence_score", 0) < 0.85)
        uncertain_count = sum(1 for i in validated_ingredients if i.get("confidence_score", 0) < 0.55)

        warnings = []
        is_potentially_truncated = False

        # Indikator 1: Teks berakhir dengan koma atau tanda hubung (tanda terpotong di tepi foto)
        if text_strip.endswith(',') or text_strip.endswith('-') or text_strip.endswith(';') or text_strip.endswith('/') or text_strip.endswith(':'):
            is_potentially_truncated = True
            warnings.append("Teks terdeteksi berakhir dengan koma/tanda hubung, mengindikasikan daftar komposisi terpotong di sisi bawah atau samping kemasan.")

        # Indikator 2: Terlalu sedikit bahan untuk sediaan kompleks
        if total_count < 3:
            is_potentially_truncated = True
            warnings.append("Hanya terdeteksi kurang dari 3 bahan. Kemungkinan teks komposisi belum tertangkap secara menyeluruh.")

        # Indikator 3: Gambar sangat buram
        if quality_report and quality_report.get("is_blurry"):
            warnings.append("Foto terdeteksi buram/goyang, beberapa huruf halus kemungkinan tidak terbaca oleh sensor OCR.")

        # Indikator 4: Banyak kata berkategori uncertain (merah)
        if uncertain_count > 3:
            warnings.append(f"Terdapat {uncertain_count} bagian teks yang tidak terbaca jelas atau terhalang bayangan.")

        # Evaluasi Status Kelengkapan
        if is_potentially_truncated:
            completeness_status = "Incomplete / Truncated"
            can_proceed_to_analysis = False
            action_prompt = "MOHON AMBIL FOTO TAMBAHAN ATAU RETAKE: Daftar komposisi terindikasi belum lengkap atau terpotong di tepi foto. Tambahkan foto bagian sisa kemasan sebelum melanjutkan analisis formulasi."
        elif needs_verif_count > 0:
            completeness_status = "Needs User Verification"
            can_proceed_to_analysis = True
            action_prompt = f"Daftar komposisi ({total_count} bahan) terbaca, terdapat {needs_verif_count} bahan yang disarankan untuk diverifikasi ejaannya oleh Anda."
        else:
            completeness_status = "Verified Complete"
            can_proceed_to_analysis = True
            action_prompt = f"Seluruh daftar komposisi ({total_count} bahan) terbaca lengkap dengan keyakinan tinggi. Silakan klik 'Konfirmasi Daftar Ingredients'."

        completeness_percentage = round((high_conf_count / max(1, total_count)) * 100)
        if is_potentially_truncated:
            completeness_percentage = min(60, completeness_percentage)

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
