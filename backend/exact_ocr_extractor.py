"""
SkinWise AI - Exact Text Extraction Engine (Feature 3 & 4)
Melakukan transkripsi teks komposisi PERSIS sesuai dengan apa yang tercetak pada kemasan:
- Mempertahankan ejaan asli (original spelling)
- Mempertahankan urutan asli (original packaging sequence)
- Mempertahankan tanda baca (koma, tanda kurung, garis miring, tanda hubung)
- Mempertahankan angka dan simbol kimia (1,2-Hexanediol, PEG-400, Zinc PCA)
- Mempertahankan nama Latin botani (Centella Asiatica, Melaleuca Alternifolia)
- Menggabungkan baris yang terpotong tanpa mengubah urutan kata
- TIDAK menambahkan, menghapus, atau mengganti bahan secara otomatis
- Jika terdapat kata yang tidak terbaca/rusak, tandai persis sebagai [UNREADABLE]
"""

import re
from difflib import SequenceMatcher

class ExactOCRExtractor:
    def __init__(self):
        pass

    def clean_wrapped_lines_preserving_order(self, raw_text: str) -> str:
        """
        Menggabungkan baris-baris terlipat (wrapped lines) menjadi satu aliran teks,
        tetap menjaga spasi dan tanda koma tanpa merusak urutan sekuensial.
        """
        if not raw_text:
            return ""

        # Ganti newline dengan spasi jika sebelum atau setelah newline adalah bagian dari kata yang sama atau koma
        lines = [line.strip() for line in raw_text.split('\n') if line.strip()]
        
        merged = ""
        for i, line in enumerate(lines):
            if not merged:
                merged = line
            else:
                # Jika baris sebelumnya diakhiri tanda hubung '-' (kata terpenggal)
                if merged.endswith('-'):
                    merged = merged[:-1] + line
                elif merged.endswith(',') or merged.endswith(';') or merged.endswith(':'):
                    merged = merged + " " + line
                else:
                    # Gabungkan dengan spasi biasa
                    merged = merged + " " + line

        return merged

    def parse_tokens_exact(self, continuous_text: str) -> list:
        """
        Memisahkan teks komposisi menjadi token-token bahan terpisah berdasarkan pemisah alami kemasan:
        koma (,), titik-koma (;), atau tanda peluru (•), SAMBIL mempertahankan tanda kurung seperti:
        'Melaleuca Alternifolia (Tea Tree) Leaf Water' atau 'Beta Vulgaris (Beet) Root Extract'.
        """
        if not continuous_text:
            return []

        # Pisahkan dengan koma yang TIDAK berada di dalam tanda kurung kurawal/kurung biasa
        # Regex split on comma/semicolon/bullet not inside parentheses
        raw_tokens = []
        current = []
        in_paren = False

        for char in continuous_text:
            if char in '([{':
                in_paren = True
                current.append(char)
            elif char in ')]}':
                in_paren = False
                current.append(char)
            elif char in [',', ';', '•'] and not in_paren:
                token = "".join(current).strip()
                if token:
                    raw_tokens.append(token)
                current = []
            else:
                current.append(char)

        if current:
            token = "".join(current).strip()
            if token:
                raw_tokens.append(token)

        # Proses setiap token: bersihkan titik akhir, deteksi [UNREADABLE]
        exact_tokens = []
        for idx, t in enumerate(raw_tokens):
            clean_token = t.strip()
            # Hilangkan titik penutup kemasan di item paling akhir
            if clean_token.endswith('.'):
                clean_token = clean_token[:-1].strip()

            if not clean_token:
                continue

            # Deteksi apakah token rusak parah / unreadable
            # (misal: mengandung karakter aneh berlebihan akibat noise cetakan botol)
            is_unreadable = False
            garbled_chars = len(re.findall(r'[\@\#\$\%\^\&\*\_\=\+\<\>\{\}\[\]\|\\~]', clean_token))
            if garbled_chars >= 2 or re.search(r'\?{2,}', clean_token):
                is_unreadable = True
                clean_token = f"[UNREADABLE: {clean_token}]"
            elif len(clean_token) == 1 and not clean_token.isalpha():
                is_unreadable = True
                clean_token = "[UNREADABLE]"

            exact_tokens.append({
                "index": idx + 1,
                "raw_extracted": clean_token,
                "display_name": clean_token,  # Selalu gunakan teks asli, bukan substitusi!
                "is_unreadable": is_unreadable,
                "has_parentheses": ('(' in clean_token and ')' in clean_token)
            })

        return exact_tokens

    def compare_multi_engine_verbatim(self, primary_tokens: list, secondary_engine_tokens: list) -> list:
        """
        Membandingkan hasil pembacaan antar engine OCR:
        - Mempertahankan urutan engine utama
        - Jika engine kedua berbeda membaca sebuah token, tandai sebagai 'uncertain'
        - JANGAN melakukan majority voting otomatis untuk mengganti nama
        - Sajikan bacaan alternatif sebagai catatan verifikasi untuk pengguna
        """
        compared_results = []
        
        for item in primary_tokens:
            token_text = item["raw_extracted"]
            is_unreadable = item.get("is_unreadable", False)
            
            discrepancies = []
            highest_sim = 0.0

            for sec_token in secondary_engine_tokens:
                sec_str = sec_token.get("raw_extracted", "") if isinstance(sec_token, dict) else str(sec_token)
                sim = SequenceMatcher(None, token_text.lower(), sec_str.lower()).ratio()
                if sim > highest_sim:
                    highest_sim = sim
                if 0.50 <= sim < 0.90:
                    discrepancies.append(sec_str)

            # Penentuan confidence & status warna
            if is_unreadable:
                status_color = "red"
                status_label = "Unreadable Section"
                conf_score = 0.20
                is_uncertain = True
            elif highest_sim >= 0.92 or len(secondary_engine_tokens) == 0:
                status_color = "green"
                status_label = "High Confidence"
                conf_score = 0.98
                is_uncertain = False
            else:
                status_color = "yellow"
                status_label = "Needs Verification (Engine Disagreement)"
                conf_score = round(highest_sim, 2)
                is_uncertain = True

            compared_results.append({
                "index": item["index"],
                "raw_extracted": token_text,
                "display_name": token_text,
                "confidence_score": conf_score,
                "confidence_pct": int(conf_score * 100),
                "status_color": status_color,
                "status_label": status_label,
                "is_uncertain": is_uncertain,
                "is_unreadable": is_unreadable,
                "alternative_engine_readings": list(set(discrepancies))
            })

        return compared_results
