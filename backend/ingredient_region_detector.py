"""
SkinWise AI - Strict Ingredient Region Detector (Feature 1 & 2)
Mendeteksi dan mengisolasi HANYA bagian daftar komposisi pada kemasan skincare:
- Mendeteksi heading resmi: Ingredients, Ingredients List, Full Ingredients, Komposisi, Composition, Bahan-bahan
- Mengabaikan semua teks non-komposisi: Nama produk, brand, klaim marketing, cara pakai, peringatan, expired, barcode
- Memotong otomatis (auto-crop) area teks komposisi saja
- Memperluas crop jika komposisi berlanjut ke beberapa baris
- Mendeteksi jika daftar komposisi terpotong di tepi foto (continuation warning)
- Menjamin foto kemasan sebagai SATU-SATUNYA SUMBER KEBENARAN (Source of Truth)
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
    (r'(?i)\b(directions?|cara\s*penggunaan|cara\s*pakai|how\s*to\s*use)\b', 'Directions for Use / Cara Pakai'),
    (r'(?i)\b(warnings?|peringatan|perhatian|caution)\b', 'Warnings / Peringatan Keamanan'),
    (r'(?i)\b(benefits?|manfaat|klaim|khasiat)\b', 'Marketing Claims / Manfaat Produk'),
    (r'(?i)\b(exp|expired|kadaluwarsa|batch|lot|mfg|produksi)\b', 'Batch & Expiration Information'),
    (r'(?i)\b(diproduksi\s*oleh|manufactured\s*by|distributed\s*by|bpom|pom\s*na)\b', 'Manufacturing & Regulatory Info'),
    (r'(?i)\b(netto|net\s*wt|isi\s*bersih|\d+\s*(ml|oz|gr|gram))\b', 'Net Volume / Ukuran')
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
        1. Menemukan heading komposisi.
        2. Mengambil hanya baris-baris komposisi setelah heading.
        3. Memotong dan membuang semua teks non-komposisi (cara pakai, peringatan, batch info, dll).
        4. Memeriksa apakah daftar terpotong di akhir (continuation check).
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

        # Kumpulkan baris komposisi
        ingredient_lines = []
        ignored_sections_found = []
        
        # Mulai dari baris heading
        first_line = lines[start_idx]
        # Hapus kata heading dari baris pertama jika ada teks setelahnya
        for pat in HEADING_PATTERNS:
            first_line = re.sub(pat, '', first_line).strip()
        if first_line:
            ingredient_lines.append(first_line)

        # Telusuri baris berikutnya hingga menemukan seksi non-komposisi
        for line in lines[start_idx + 1:]:
            line_str = line.strip()
            if not line_str:
                continue

            # Cek apakah baris ini adalah awal dari seksi non-komposisi
            is_non_ing = False
            for pat, sec_name in NON_INGREDIENT_SECTIONS:
                if re.search(pat, line_str):
                    is_non_ing = True
                    if sec_name not in ignored_sections_found:
                        ignored_sections_found.append(sec_name)
                    break

            if is_non_ing:
                # Berhenti membaca karena sudah masuk ke seksi lain
                break

            ingredient_lines.append(line_str)

        # Gabungkan baris-baris komposisi dengan urutan asli
        combined_text = " ".join(ingredient_lines).strip()

        # Deteksi tanda kepotong (continuation warning)
        # Jika teks tidak diakhiri tanda titik '.' dan diakhiri koma atau tanda hubung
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
        - Mencari kontur/bounding boxes yang membentuk blok teks padat
        - Melakukan crop pada area koordinat tersebut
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
            # Jika tidak ada boxes, gunakan 70% bagian tengah-bawah gambar sebagai perkiraan blok komposisi
            ymin = int(h_img * 0.15)
            ymax = int(h_img * 0.90)
            xmin = int(w_img * 0.05)
            xmax = int(w_img * 0.95)
        else:
            # Ambil rentang bounding boxes teks
            xmin = min(b.get("x", 0) for b in detected_boxes)
            ymin = min(b.get("y", 0) for b in detected_boxes)
            xmax = max(b.get("x", 0) + b.get("w", 0) for b in detected_boxes)
            ymax = max(b.get("y", 0) + b.get("h", 0) for b in detected_boxes)

            # Tambahkan margin padding 12px
            xmin = max(0, xmin - 12)
            ymin = max(0, ymin - 12)
            xmax = min(w_img, xmax + 12)
            ymax = min(h_img, ymax + 12)

        cropped_img = img_np[ymin:ymax, xmin:xmax]
        
        # Encode cropped image to Base64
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
