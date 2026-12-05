"""
SkinWise AI - Strict Ingredient-Only Region Detector (v3 Ultra-Strict)
Mendeteksi, mengisolasi, dan memotong (auto-crop) HANYA bagian daftar komposisi (Ingredients / Komposisi) pada kemasan:
- Mendeteksi heading komposisi meskipun menempel langsung dengan nama bahan (misal: 'KompossAqua', 'IngredientsWater', 'Komposisi:Aqua')
- Tidak terjebak kata 'bahan' di tengah kalimat klaim marketing (misal: 'memilih bahan dengan kualitas terbaik')
- Membuang 100% teks non-komposisi di atas (nama produk, klaim 5in1, cara pakai, promise) dan di bawah (BPOM RI, WhatsApp, website, netto, PT, alamat)
- Memotong (crop) area komposisi dari gambar resolusi penuh untuk pembacaan fokus berketajaman tinggi
"""

import re
import cv2
import numpy as np
import base64

# 1. Pola Heading Komposisi Eksplisit & Fuzzy OCR (Tidak mencocokkan kata 'bahan' di tengah kalimat biasa!)
#    Mendukung kasus tanpa spasi seperti "KompossAqua" atau "Ingredients:Water"
HEADING_REGEX = re.compile(
    r'(?i)(?:^|\b)'
    r'('
    r'full\s*ingredients?\s*list|ingredients?\s*list|full\s*ingredients?|'
    r'active\s*ingredients?|other\s*ingredients?|'
    r'[1il]ngred[1ilef]{1,3}nts?|'
    r'kompos[1ils]{1,4}\s*lengkap|kompos[1ils]{1,4}|'
    r'composition|'
    r'bahan\s*[\-\/]\s*bahan|'
    r'kandungan\s*lengkap|kandungan\s*bahan|'
    r'inci\s*list|inci'
    r')'
    r'(?:\s*[:：;\-\.]\s*|\s+|(?=[A-Z]))'
)

# Heading "Bahan:" atau "Kandungan:" HANYA valid jika berada di awal baris dan diikuti titik dua ':'
STRICT_COLON_HEADING_REGEX = re.compile(
    r'(?i)^\s*(bahan|kandungan)\s*[:：]\s*'
)

# 2. Pola Seksi Non-Komposisi yang mengakhiri daftar bahan atau harus diabaikan
NON_INGREDIENT_SECTIONS = [
    (r'(?i)\b(how\s*to\s*use|directions?\s*(for\s*use)?|cara\s*penggunaan|cara\s*pemakaian|cara\s*pakai|aturan\s*pakai|petunjuk\s*penggunaan|suggested\s*use|untuk\s*hasil\s*terbaik|gunakan\s*setiap\s*hari|gunakan\s*setelah\s*membersihkan|minimal\s*\d+\s*jam|peel\s*it\s*off|apply\s*the\s*mask)\b', 'Cara Pakai (Directions)'),
    (r'(?i)\b(cautions?|warnings?|peringatan|perhatian|precautions?|for\s*external\s*use\s*only|hanya\s*untuk\s*penggunaan\s*luar|keep\s*out\s*of\s*reach|each\s*of\s*children|discontinue\s*use|avoid\s*contact\s*with\s*eyes|hentikan\s*pemakaian|jauhkan\s*dari\s*jangkauan|hindari\s*kontak|konsultasi\s*dengan\s*dokter)\b', 'Peringatan Keamanan (Warnings)'),
    (r'(?i)\b(storage|cara\s*penyimpanan|penyimpanan|simpan\s*di\s*tempat|store\s*in\s*a\s*cool|protect\s*from\s*direct\s*sunlight)\b', 'Petunjuk Penyimpanan (Storage)'),
    (r'(?i)\b(benefits?|manfaat|klaim|khasiat|kegunaan|sebagai\s*masker|sebaga\s*masker|memberikan\s*kelembapan|menyamarkan\s*noda|our\s*care\s*promise|complete\s*care|diperkaya\s*dengan|menawarkan|kelembaban\s*intensive|selama\s*\d+\s*jam|melindungi\s*kulit|tidak\s*lengket|kulit\s*terlihat\s*sehat|keahlian\s*kami|kualitas\s*terbaik|telah\s*teruji|dermatologi\s*cocok)\b', 'Klaim & Kegunaan Produk'),
    (r'(?i)\b(diimpor|didistribusikan|diproduksi\s*oleh|produksi\s*oleh|atas\s*lisensi|imported\s*by|distributed\s*by|manufactured\s*(by|for)|marketed\s*by|beiersdorf|anugrah\s*nuansa|ancors\s*co|suvarna\s*jati|sindang\s*jaya|tangerang|banten|korea\s*selatan|pt\.?\s+[a-z0-9]|cv\.?\s+[a-z0-9]|co\.?\s*,\s*ltd|co\.\s*ltd|inc\.|jalan\s+|jln\.?\s+|jl\.\s+|ji\.\s+|raya\s+|singosar[il]|malang|jakarta|indonesia|hamburg|germany|made\s*in)\b', 'Distributor & Pabrikasi'),
    (r'(?i)\b(exp\.?\s*date|expired|kadaluwarsa|kedaluwarsa|lihat\s*pada\s*kemasan|see\s*packaging|baik\s*digunakan\s*sebelum|batch\s*no|no\.?\s*batch|kode\s*produksi|lot\s*no|mfg\s*date|art\.\s*\-?\s*no)\b', 'Batch & Kedaluwarsa'),
    (r'(?i)\b(bpom\s*ri|bpom|pom\s*na|na\s*\d{8,12}|reg\.?\s*no|halal\s*mui|barcode)\b', 'Nomor BPOM & Sertifikasi'),
    (r'(?i)(\b(netto|net\s*wt\.?|net\s*weight|isi\s*bersih)\b|^\s*\d+\s*(ml|g|gr|gram|oz|fl\.?\s*oz)\s*$)', 'Ukuran & Netto Kemasan'),
    (r'(?i)\b(www\.[a-z0-9]+|[a-z0-9]+\.(com|co\.id|id|net|org)|official\s*whatsapp|whatsapp\s*no|customer\s*(care|service)|layanan\s*konsumen|\+62[\-\d\s]{7,})\b', 'Kontak & Website')
]

# 3. Kalimat Promosi / Instruksi yang JELAS BUKAN baris komposisi INCI
NON_INCI_PROSE_REGEX = re.compile(
    r'(?i)(\b(lebih\s*dari|lembab\s*dan|selama\s*\d+\s*jam|diperkaya\s*dengan|menawarkan|'
    r'kelembaban|melindungi\s*kulit|kulit\s*terasa|tidak\s*lengket|kulit\s*terlihat|'
    r'untuk\s*hasil\s*terbaik|gunakan\s*setiap\s*hari|ke\s*seluruh\s*tubuh|our\s*care\s*promise|'
    r'kami\s*menggunakan|tahun\s*keahlian|dalam\s*perawatan|untuk\s*memilih\s*bahan|'
    r'dengan\s*kualitas|telah\s*teruji|cocok\s*untuk\s*kulit|'
    r'lihat\s*pada\s*kemasan|hanya\s*untuk\s*penggunaan|hindari\s*kontak|konsultasi\s*dengan|'
    r'gunakan\s*setelah|sebagai\s*masker|sebaga\s*masker|memberikan\s*kelembapan|menyamarkan\s*noda|'
    r'oleskan|usapkan|tuangkan|bilas|pijat|tepuk|teteskan|bersihkan|'
    r'setiap\s*pagi|pagi\s*dan\s*malam|secara\s*merata|pada\s*wajah|'
    r'apply\s*evenly|gently\s*massage|rinse\s*thoroughly|for\s*external\s*use|'
    r'official\s*whatsapp|diproduksi\s*oleh|diimpor|didistribusikan|atas\s*lisensi)\b|'
    r'^\s*[1-9]\.\s+[A-Za-z])'
)

# 4. Indikator Bahan Kimia / Botani INCI Asli
INCI_CHEMICAL_INDICATORS = re.compile(
    r'(?i)(aqua|water|eau|glycerin|glycol|propanediol|alcohol\s+denat|alcohol\s+dea|'
    r'alkane|akane|distarch|darch|phosphate|dimethicone|siloxane|silicate|acrylate|copolymer|crosspolymer|'
    r'hyaluronate|ronate|sodiu|ceramide|niacinamide|panthenol|allantoin|tocopher|tcohea|retinol|arbutin|'
    r'extract|xtract|filtrate|lysate|ferment|flower\s+water|fruit\s+water|leaf\s+water|seed\s+oil|kernel\s+oil|butter|'
    r'ananas|sativus|pineapple|crispus|polyg|adenosi|azadira|melon|glutathione|hexanediol|'
    r'sodium\s+[a-z]+|potassium\s+[a-z]+|calcium\s+[a-z]+|magnesium\s+[a-z]+|disodium\s+edta|tetrasodium\s+edta|'
    r'phenoxyethanol|ethylhexyl|caprylyl|cetearyl|stearyl|behenyl|polyglyceryl|polysorbate|peg-\d+|ppg-\d+|'
    r'xanthan\s+gum|carbomer|betaine|arginine|adenosine|squalane|cholesterol|lecithin|'
    r'salicylic\s+acid|citric\s+acid|lactic\s+acid|glycolic\s+acid|tranexamic\s+acid|ascorbic\s+acid|'
    r'glutamic\s+acid|aspartic\s+acid|serine|histidine|alanine|threonine|proline|glycine|trehalose|'
    r'gluconolactone|chlorphenesin|methylparaben|propylparaben|parfum|fragrance|'
    r'titanium\s+dioxide|iron\s+oxides|zinc\s+oxide|talc|mica|silica|ci\s*\d{5})'
)


class IngredientRegionDetector:
    def __init__(self):
        pass

    def _match_heading_on_line(self, line: str):
        """Mencocokkan heading komposisi pada satu baris (aman dari kata 'bahan' di tengah kalimat promosi)."""
        s = line.strip()
        if not s:
            return None

        # Jika baris ini adalah kalimat klaim promosi panjang (misal "dalam perawatan kulit untuk memilih bahan"), tolak!
        if NON_INCI_PROSE_REGEX.search(s):
            return None

        m = HEADING_REGEX.search(s)
        if m:
            return m

        m2 = STRICT_COLON_HEADING_REGEX.search(s)
        if m2:
            return m2

        return None

    def _score_inci_line(self, line: str) -> int:
        """Memberi skor seberapa kuat sebuah baris adalah daftar komposisi INCI (bukan klaim marketing)."""
        s = line.strip()
        if not s or len(s) < 2:
            return -10

        # Jika murni angka, kode pos, nomor telepon, berat ml/g
        if re.match(r'^[\d\s\.\-\/\%\+\:\;\(\)]+$', s):
            return -10

        # Jika cocok dengan seksi non-komposisi (BPOM, WhatsApp, PT, Cara Pakai, Klaim)
        for pat, _ in NON_INGREDIENT_SECTIONS:
            if re.search(pat, s):
                return -15

        if NON_INCI_PROSE_REGEX.search(s):
            return -15

        score = 0
        chem_matches = INCI_CHEMICAL_INDICATORS.findall(s)
        score += len(chem_matches) * 3
        score += (s.count(',') + s.count(';')) * 2

        if re.search(r'(?i)\b(aqua|water|glycerin|dimethicone|butylene\s+glycol|propanediol|alcohol\s+denat)\b', s):
            score += 4

        return score

    def _is_likely_inci_line(self, line: str) -> bool:
        """Menilai apakah sebuah baris di dalam blok komposisi layak dipertahankan."""
        s = line.strip()
        if not s:
            return False

        # Tolak nomor telepon, website, BPOM, berat bersih, atau kalimat promosi
        for pat, _ in NON_INGREDIENT_SECTIONS:
            if re.search(pat, s):
                return False

        if NON_INCI_PROSE_REGEX.search(s):
            return False

        # Tolak kode angka murni (barcode / batch / ml)
        if re.match(r'^[\d\s\.\-\/\%\+]+$', s):
            return False

        # Jika baris punya indikator kimia, atau koma pemisah bahan, atau istilah bagian tanaman/kimia
        if INCI_CHEMICAL_INDICATORS.search(s) or ',' in s or ';' in s:
            return True

        # Baris pendek (1-4 kata) yang mungkin lanjutan nama bahan di baris bawah (misal "Fruit Extract" atau "Leaf/Stem Extract")
        # Namun tolak jika hanya 1-3 huruf acak akibat pinggiran botol melengkung (misal "M", "P", "PDm")
        words = s.split()
        if len(s) <= 3 and s.lower() not in {"eau", "bht", "bha", "pvp", "peg", "ppg", "oat", "wax", "oil"}:
            return False

        if 1 <= len(words) <= 4 and all(re.match(r'^[A-Za-z0-9\-\(\)\/\,\.]+$', w) for w in words):
            return True

        return False

    def detect_heading_in_text(self, text: str) -> dict:
        """
        Mendeteksi posisi tepat baris dimulainya Komposisi / Ingredients.
        1. Prioritas Utama: Baris yang memiliki heading eksplisit/fuzzy ('Ingredients', 'Komposisi', 'KompossAqua', dll.)
        2. Fallback Cerdas: Jika heading terpotong dari foto, pilih baris dengan skor kepadatan kimia INCI tertinggi!
        """
        lines = text.split('\n')
        best_heading = None
        start_line_idx = -1
        match_end_pos = 0

        # 1. Cari Heading Komposisi
        for idx, line in enumerate(lines):
            m = self._match_heading_on_line(line)
            if m:
                best_heading = m.group(1).strip() if m.lastindex else m.group(0).strip()
                start_line_idx = idx
                match_end_pos = m.end()
                break

        # 2. Jika tidak ada heading, cari baris awal blok INCI berdasarkan skor kimia tertinggi (mengabaikan kalimat klaim!)
        if start_line_idx == -1:
            best_score = 0
            for idx, line in enumerate(lines):
                sc = self._score_inci_line(line)
                if sc >= 4 and sc > best_score:
                    best_score = sc
                    start_line_idx = idx
                    best_heading = "INGREDIENTS / KOMPOSISI"
                    match_end_pos = 0
                    # Jika sudah menemukan baris starter utama (Water/Aqua/Glycerin + koma), langsung kunci sebagai awal blok
                    if sc >= 6:
                        break

        return {
            "found": (start_line_idx != -1),
            "heading": best_heading or "KOMPOSISI / INGREDIENTS:",
            "start_line": max(0, start_line_idx),
            "match_end_pos": match_end_pos,
            "total_lines": len(lines)
        }

    def _normalize_reading_direction(self, lines: list, ocr_lines: list = None) -> tuple:
        """
        Mendeteksi apakah foto diambil terbalik 180 derajat (sehingga urutan baris OCR terbaca dari bawah ke atas).
        Contoh: Baris 'Ingredient:' berada di bawah baris 'Water, Ananas Sativus...', dan di bawah 'Ingredient:' justru 'Lihat Pada kemasan' / 'Exp Date:'.
        Jika terdeteksi terbalik, otomatis membalikkan urutan `lines` dan `ocr_lines` menjadi urutan baca normal (atas ke bawah)!
        """
        if len(lines) < 3:
            return lines, ocr_lines, False

        for idx, line in enumerate(lines):
            m = self._match_heading_on_line(line)
            if m:
                remainder = line.strip()[m.end():].strip()
                # Jika heading 'Ingredient:' berdiri sendiri di satu baris (tanpa daftar bahan di baris yang sama)
                if len(remainder) < 4:
                    score_below = self._score_inci_line(lines[idx + 1]) if (idx + 1 < len(lines)) else -10
                    score_above = self._score_inci_line(lines[idx - 1]) if (idx - 1 >= 0) else -10
                    if score_above >= 4 and score_below < 2:
                        rev_lines = list(reversed(lines))
                        rev_ocr = list(reversed(ocr_lines)) if (ocr_lines and len(ocr_lines) == len(lines)) else ocr_lines
                        return rev_lines, rev_ocr, True
                break

        return lines, ocr_lines, False

    def isolate_ingredient_text_strict(self, full_raw_text: str, ocr_lines: list = None) -> dict:
        """
        STRICT INGREDIENT-ONLY EXTRACTION:
        HANYA mengambil baris-baris yang berada di dalam blok Komposisi / Ingredients,
        dan membuang seluruh teks kemasan lainnya.
        """
        if not full_raw_text:
            return {
                "detected_heading": "",
                "ingredient_text": "",
                "ignored_sections": [],
                "ingredient_boxes": [],
                "found_heading": False,
                "is_truncated": False,
                "continuation_warning": None
            }

        raw_lines = full_raw_text.split('\n')
        lines, norm_ocr_lines, was_reversed = self._normalize_reading_direction(raw_lines, ocr_lines)
        normalized_text = "\n".join(lines)
        heading_info = self.detect_heading_in_text(normalized_text)
        ocr_lines = norm_ocr_lines

        if not heading_info["found"]:
            # Jika tidak ada heading terdeteksi, saring hanya baris yang memiliki skor INCI positif (>= 3)
            ingredient_lines = []
            kept_indices = []
            for idx, line in enumerate(lines):
                if self._score_inci_line(line) >= 3:
                    ingredient_lines.append(line.strip())
                    kept_indices.append(idx)
            ingredient_boxes = [
                ocr_lines[i]["bbox"] for i in kept_indices
                if ocr_lines and 0 <= i < len(ocr_lines) and ocr_lines[i].get("bbox")
            ]
            return {
                "detected_heading": "KOMPOSISI (Auto-Filtered)",
                "ingredient_text": ", ".join(ingredient_lines),
                "ignored_sections": ["Teks Non-Komposisi Kemasan"],
                "ingredient_boxes": ingredient_boxes,
                "found_heading": False,
                "is_truncated": False,
                "continuation_warning": None
            }

        start_idx = heading_info["start_line"]
        heading_str = heading_info["heading"]

        ingredient_lines = []
        ignored_sections_found = []
        kept_line_indices = []

        if start_idx > 0:
            ignored_sections_found.append("Judul Produk & Klaim Pemasaran Atas")

        # Ambil baris pertama tepat setelah heading (misal "KompossAqua, Alcohol Dea..." -> "Aqua, Alcohol Dea...")
        if start_idx < len(lines):
            raw_first = lines[start_idx].strip()
            m = self._match_heading_on_line(raw_first)
            if m:
                first_line = raw_first[m.end():].strip()
            else:
                first_line = raw_first

            first_line, cut_sec = self._truncate_inline_non_ingredient(first_line)
            if cut_sec and cut_sec not in ignored_sections_found:
                ignored_sections_found.append(cut_sec)

            if first_line and self._is_likely_inci_line(first_line):
                ingredient_lines.append(first_line)
                kept_line_indices.append(start_idx)
            elif first_line:
                # Bahkan jika hanya 1 bahan setelah kata "Komposisi: Aqua", tetap simpan
                ingredient_lines.append(first_line)
                kept_line_indices.append(start_idx)

        # Telusuri baris-baris di bawah heading komposisi
        remaining_lines = lines[start_idx + 1:]
        for rel_idx, line in enumerate(remaining_lines):
            abs_idx = start_idx + 1 + rel_idx
            line_str = line.strip()
            if not line_str:
                continue

            # Cek apakah masih ada baris komposisi ber-skor tinggi setelah baris ini (untuk menangani layout 2 kolom seperti stiker distributor di samping komposisi)
            future_has_strong_inci = any(
                self._score_inci_line(fut_line) >= 3
                for fut_line in remaining_lines[rel_idx + 1:]
            )

            # 1. Cek apakah baris ini masuk ke seksi non-komposisi (BPOM RI, WhatsApp, Cara Pakai, Peringatan, PT, Netto, dll.)
            truncated_line, matched_sec_name = self._truncate_inline_non_ingredient(line_str)
            if matched_sec_name:
                if matched_sec_name not in ignored_sections_found:
                    ignored_sections_found.append(matched_sec_name)
                if truncated_line and self._score_inci_line(truncated_line) >= 3:
                    ingredient_lines.append(truncated_line)
                    kept_line_indices.append(abs_idx)
                # Jika di bawah blok kolom samping (misal Diimpor Oleh / PT) masih ada kelanjutan baris INCI, lewati saja baris non-INCI ini!
                if future_has_strong_inci:
                    continue
                break

            # 2. Jika baris ini adalah kode singkat di dalam blok komposisi botol melengkung (seperti "PDm", "P", "ronate"),
            #    tetap simpan jika berada di dalam aliran komposisi
            if len(line_str) <= 3 and line_str.lower() not in {"eau", "bht", "bha", "pvp", "peg", "ppg", "oat", "wax", "oil"}:
                if line_str.upper() in {"PDM", "P"} and ingredient_lines:
                    ingredient_lines.append(line_str)
                    kept_line_indices.append(abs_idx)
                elif ingredient_lines and not ingredient_lines[-1].endswith(','):
                    ingredient_lines[-1] = ingredient_lines[-1] + ","
                continue

            # 3. Cek apakah baris ini adalah kalimat klaim / non-INCI
            if not self._is_likely_inci_line(line_str):
                if "Informasi Non-Komposisi Bawah" not in ignored_sections_found:
                    ignored_sections_found.append("Informasi Non-Komposisi Bawah")
                if future_has_strong_inci:
                    continue
                if len(ingredient_lines) >= 1:
                    break
                continue

            ingredient_lines.append(line_str)
            kept_line_indices.append(abs_idx)

        # Kumpulkan HANYA bounding box milik baris-baris komposisi
        ingredient_boxes = []
        if ocr_lines and isinstance(ocr_lines, list):
            for idx in kept_line_indices:
                if 0 <= idx < len(ocr_lines):
                    b = ocr_lines[idx].get("bbox")
                    if b:
                        ingredient_boxes.append(b)

        combined_text = "\n".join(ingredient_lines).strip()

        is_truncated = False
        continuation_warning = None
        if combined_text:
            last_char = combined_text[-1]
            if last_char in [',', '-', '/', ';'] or combined_text.lower().endswith(' and'):
                is_truncated = True
                continuation_warning = (
                    f"Peringatan: Teks komposisi diakhiri tanda '{last_char}', "
                    "mengindikasikan daftar bahan kemungkinan berlanjut ke sisi kemasan berikutnya."
                )

        if not ignored_sections_found:
            ignored_sections_found = ["Teks Non-Komposisi Dieliminasi"]

        return {
            "detected_heading": heading_str,
            "ingredient_text": combined_text,
            "ignored_sections": ignored_sections_found,
            "ingredient_boxes": ingredient_boxes,
            "found_heading": True,
            "is_truncated": is_truncated,
            "continuation_warning": continuation_warning
        }

    def _truncate_inline_non_ingredient(self, line: str) -> tuple:
        """Memotong kalimat non-komposisi yang menempel di sebelah kanan daftar bahan."""
        earliest_pos = None
        matched_label = None

        for pat, sec_name in NON_INGREDIENT_SECTIONS:
            m = re.search(pat, line)
            if m:
                if earliest_pos is None or m.start() < earliest_pos:
                    earliest_pos = m.start()
                    matched_label = sec_name

        if earliest_pos is not None:
            left_part = line[:earliest_pos].strip()
            left_part = re.sub(r'[\.\,\;\:\-\s]+$', '', left_part).strip()
            return left_part, matched_label

        return line, None

    def detect_and_crop_region(self, img_np: np.ndarray, detected_boxes: list = None, full_res_bgr: np.ndarray = None) -> dict:
        """
        Memotong (auto-crop) HANYA blok visual Komposisi / Ingredients dari gambar.
        Menggunakan koordinat ternormalisasi (norm_box) untuk memotong dari `full_res_bgr` jika tersedia
        agar potongan area komposisi memiliki resolusi dan ketajaman maksimal!
        """
        target_img = full_res_bgr if (full_res_bgr is not None and full_res_bgr.size > 0) else img_np
        if target_img is None or target_img.size == 0:
            return {
                "cropped_image_b64": "",
                "cropped_bgr": None,
                "region_box": None,
                "has_crop": False
            }

        h_t, w_t = target_img.shape[:2]

        if not detected_boxes:
            ymin = int(h_t * 0.25)
            ymax = int(h_t * 0.80)
            xmin = int(w_t * 0.05)
            xmax = int(w_t * 0.95)
        else:
            # Gunakan norm_box [nx1, ny1, nx2, ny2] agar akurat baik pada gambar downscaled maupun full-res
            norm_boxes = [b.get("norm_box") for b in detected_boxes if b and b.get("norm_box")]
            if norm_boxes:
                nx1 = min(nb[0] for nb in norm_boxes)
                ny1 = min(nb[1] for nb in norm_boxes)
                nx2 = max(nb[2] for nb in norm_boxes)
                ny2 = max(nb[3] for nb in norm_boxes)
                # Gunakan lebar penuh kolom kemasan (0.04 s/d 0.96) agar bahan di sisi kanan baris yang terlewat di Pass 1 ikut masuk ke dalam crop!
                pad_y = int(h_t * 0.025)
                xmin = max(0, min(int(nx1 * w_t) - int(w_t * 0.05), int(w_t * 0.06)))
                ymin = max(0, int(ny1 * h_t) - pad_y)
                xmax = min(w_t, max(int(nx2 * w_t) + int(w_t * 0.08), int(w_t * 0.94)))
                ymax = min(h_t, int(ny2 * h_t) + pad_y)
            else:
                xmin = max(0, min(b.get("x", 0) for b in detected_boxes) - 16)
                ymin = max(0, min(b.get("y", 0) for b in detected_boxes) - 16)
                xmax = min(w_t, max(b.get("x", 0) + b.get("w", 0) for b in detected_boxes) + 16)
                ymax = min(h_t, max(b.get("y", 0) + b.get("h", 0) for b in detected_boxes) + 16)

        cropped_img = target_img[ymin:ymax, xmin:xmax]
        if cropped_img.size == 0:
            cropped_img = target_img

        success, buffer = cv2.imencode(".jpg", cropped_img, [int(cv2.IMWRITE_JPEG_QUALITY), 92])
        cropped_b64 = ""
        if success:
            cropped_b64 = "data:image/jpeg;base64," + base64.b64encode(buffer).decode("utf-8")

        return {
            "cropped_image_b64": cropped_b64,
            "cropped_bgr": cropped_img,
            "region_box": {
                "x": int(xmin),
                "y": int(ymin),
                "w": int(xmax - xmin),
                "h": int(ymax - ymin),
                "norm_box": [
                    round(xmin / w_t, 4),
                    round(ymin / h_t, 4),
                    round(xmax / w_t, 4),
                    round(ymax / h_t, 4)
                ]
            },
            "has_crop": True
        }
