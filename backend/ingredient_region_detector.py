"""
SkinWise AI - Strict Ingredient Region Detector
Mendeteksi dan mengisolasi HANYA bagian daftar komposisi pada kemasan skincare:
- Mendeteksi heading resmi:
  Ingredients, Full Ingredients, Ingredients List, Composition, Komposisi, Bahan-bahan, Kandungan
- Mengabaikan semua teks non-komposisi:
  * Nama produk, brand, hashtag klaim marketing (#H.P.A Liposome, #Pore Tightening)
  * Petunjuk penggunaan (Directions, How to Use, Cara Penggunaan, Cara Pakai)
  * Peringatan keamanan (Cautions, Warnings, Peringatan, Perhatian)
  * Label stiker impor & distribusi (Diimpor dan didistribusikan oleh, PT..., Alamat, Barcode)
  * Nomor registrasi BPOM (POM NA..., Batch No, Exp Date)
- Memotong otomatis (auto-crop) area teks komposisi saja
- Mendeteksi jika daftar komposisi terpotong di tepi foto (continuation warning)
- Mendukung daftar tanpa batas (40, 60, 80, 100+ bahan)
"""

import re
import cv2
import numpy as np
import base64

# Pola regex untuk mendeteksi heading komposisi
HEADING_PATTERNS = [
    r'(?i)\b(ingredients?\s*list|full\s*ingredients?|ingredients?|komposisi\s*lengkap|komposisi|composition|bahan\s*-\s*bahan|kandungan\s*lengkap|kandungan\s*bahan|kandungan|inci\s*list|inci)\b\s*[:;/]?'
]

# Pola untuk mendeteksi teks kemasan yang HARUS DIABAIKAN (Non-ingredient text)
NON_INGREDIENT_SECTIONS = [
    (r'(?i)\b(how\s*to\s*use|directions?|cara\s*penggunaan|cara\s*pakai|aturan\s*pakai|petunjuk\s*penggunaan)\b', 'Petunjuk Pemakaian (Directions / Cara Pakai)'),
    (r'(?i)\b(cautions?|warnings?|peringatan|perhatian|caution\s*\*)\b', 'Peringatan & Keamanan (Warnings / Cautions)'),
    (r'(?i)\b(benefits?|manfaat|klaim|khasiat|an\s*ampoule\s*mask|refines\s*dead\s*skin)\b', 'Klaim Pemasaran (Marketing Claims)'),
    (r'(?i)\b(diimpor|di[a-z]*per\s*dan\s*didistribusikan|imported\s*by|distributed\s*by|pt\s+social|st\.\s*moritz|puri\s*indah)\b', 'Informasi Distributor & Importir'),
    (r'(?i)\b(exp|expired|kadaluwarsa|batch|lot|mfg|produksi|expiration\s*date)\b', 'Nomor Batch & Tanggal Kedaluwarsa'),
    (r'(?i)\b(diproduksi\s*oleh|manufactured\s*by|made\s*in\s*korea|made\s*in\s*indonesia|bpom|pom\s*na|na\d{8,})\b', 'Registrasi BPOM & Pabrikasi'),
    (r'(?i)\b(netto|net\s*wt|isi\s*bersih|\d+\s*(ml|oz|gr|gram)|fl\.oz)\b', 'Ukuran & Bobot Bersih (Net Wt)')
]

class IngredientRegionDetector:
    def __init__(self):
        pass

    def detect_heading_in_text(self, text: str) -> dict:
        """
        Mendeteksi apakah dan di mana heading komposisi berada dalam teks.
        Mengembalikan posisi baris dan nama heading.
        """
        lines = text.split('\n')
        best_heading = None
        start_line_idx = -1

        for idx, line in enumerate(lines):
            line_clean = line.strip()
            for pat in HEADING_PATTERNS:
                m = re.search(pat, line_clean)
                if m:
                    best_heading = m.group(0).strip()
                    start_line_idx = idx
                    break
            if best_heading:
                break

        return {
            "found": (best_heading is not None),
            "heading": best_heading,
            "start_line": start_line_idx,
            "total_lines": len(lines)
        }

    def isolate_ingredient_text_strict(self, full_raw_text: str) -> dict:
        """
        STRICT INGREDIENT-ONLY EXTRACTION DARI TEKS:
        1. Menemukan heading komposisi (Ingredients / Komposisi).
        2. Mengambil hanya baris-baris komposisi setelah heading.
        3. Memotong dan membuang semua teks non-komposisi (cara pakai, peringatan, distributor, barcode).
        4. Memeriksa kelengkapan dan apakah teks terpotong di akhir.
        """
        if not full_raw_text:
            return {
                "detected_heading": "",
                "ingredient_text": "",
                "ignored_sections": [],
                "is_truncated": False,
                "continuation_warning": None
            }

        lines = full_raw_text.split('\n')
        heading_info = self.detect_heading_in_text(full_raw_text)

        start_idx = 0
        heading_str = "INGREDIENTS:"
        if heading_info["found"]:
            start_idx = heading_info["start_line"]
            heading_str = heading_info["heading"]

        ingredient_lines = []
        ignored_sections_found = []

        # Ambil baris pertama setelah heading
        first_line = lines[start_idx]
        for pat in HEADING_PATTERNS:
            first_line = re.sub(pat, '', first_line).strip()
        if first_line:
            ingredient_lines.append(first_line)

        # Telusuri baris-baris berikutnya hingga menemukan seksi non-komposisi
        for line in lines[start_idx + 1:]:
            line_str = line.strip()
            if not line_str:
                continue

            # Cek apakah baris ini adalah awal dari seksi non-komposisi berikutnya
            is_non_ing = False
            for pat, sec_name in NON_INGREDIENT_SECTIONS:
                if re.search(pat, line_str):
                    is_non_ing = True
                    if sec_name not in ignored_sections_found:
                        ignored_sections_found.append(sec_name)
                    break

            if is_non_ing:
                # Berhenti membaca daftar bahan karena sudah masuk ke seksi lain
                break

            ingredient_lines.append(line_str)

        # Gabungkan baris-baris komposisi
        combined_text = " ".join(ingredient_lines).strip()

        # Deteksi tanda kepotong di akhir teks
        is_truncated = False
        continuation_warning = None
        if combined_text:
            last_char = combined_text[-1]
            if last_char in [',', '-', '/', ';'] or combined_text.lower().endswith(' and'):
                is_truncated = True
                continuation_warning = (
                    f"Peringatan: Teks komposisi diakhiri tanda '{last_char}', "
                    "mengindikasikan bahwa daftar bahan kemungkinan berlanjut ke bagian kemasan berikutnya."
                )

        return {
            "detected_heading": heading_str,
            "ingredient_text": combined_text,
            "ignored_sections": ignored_sections_found,
            "is_truncated": is_truncated,
            "continuation_warning": continuation_warning
        }

    def detect_and_crop_region(self, img_np: np.ndarray, detected_boxes: list = None) -> dict:
        """
        Deteksi dan potong (auto-crop) area visual teks komposisi dari gambar kemasan:
        - Mencari kontur/bounding boxes yang membentuk blok teks komposisi
        - Memberikan margin padding yang aman
        - Mengembalikan Base64 dari gambar hasil potongan (cropped ingredient region)
        """
        if img_np is None:
            return {
                "cropped_image_b64": "",
                "region_box": None,
                "has_crop": False
            }

        h_img, w_img = img_np.shape[:2]

        if not detected_boxes:
            # Perkiraan default tengah-bawah
            ymin = int(h_img * 0.15)
            ymax = int(h_img * 0.90)
            xmin = int(w_img * 0.05)
            xmax = int(w_img * 0.95)
        else:
            xmin = min(b.get("x", 0) for b in detected_boxes)
            ymin = min(b.get("y", 0) for b in detected_boxes)
            xmax = max(b.get("x", 0) + b.get("w", 0) for b in detected_boxes)
            ymax = max(b.get("y", 0) + b.get("h", 0) for b in detected_boxes)

            # Tambahkan margin padding 16px
            xmin = max(0, xmin - 16)
            ymin = max(0, ymin - 16)
            xmax = min(w_img, xmax + 16)
            ymax = min(h_img, ymax + 16)

        cropped_img = img_np[ymin:ymax, xmin:xmax]

        success, buffer = cv2.imencode(".jpg", cropped_img, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
        cropped_b64 = ""
        if success:
            cropped_b64 = "data:image/jpeg;base64," + base64.b64encode(buffer).decode("utf-8")

        return {
            "cropped_image_b64": cropped_b64,
            "region_box": {
                "x": int(xmin),
                "y": int(ymin),
                "w": int(xmax - xmin),
                "h": int(ymax - ymin),
                "norm_box": [
                    round(xmin / w_img, 4),
                    round(ymin / h_img, 4),
                    round(xmax / w_img, 4),
                    round(ymax / h_img, 4)
                ]
            },
            "has_crop": True
        }
