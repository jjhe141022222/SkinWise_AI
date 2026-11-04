"""
SkinWise AI - Exact OCR Text Extractor
Melakukan transkripsi teks komposisi PERSIS sesuai dengan apa yang tercetak pada kemasan:
- Mempertahankan ejaan asli (original spelling)
- Mempertahankan urutan asli kemasan (original packaging sequence)
- Mempertahankan tanda kurung: (Pear) Fruit Extract, (Ivy) Leaf/Stem Extract
- Mempertahankan garis miring: Acrylates/C10-30 Alkyl Acrylate Crosspolymer, Leaf/Stem
- Mempertahankan tanda hubung & angka: 1,2-Hexanediol, Polyglyceryl-10 Laurate, PEG-400
- Mempertahankan nama Latin botani & istilah kimia panjang
- Mengenali pemisah alami kemasan (koma, titik-koma, tanda peluru, titik pemisah)
- Mengenali batas bahan yang tidak sengaja terlewat koma oleh printer kemasan (misal: 'Fruit Extract Disodium EDTA')
- TIDAK menyortir secara alfabetis
- TIDAK membatasi jumlah ingredients (mendukung 25, 45, 60, 80, 100+ bahan)
- Menandai kata yang tidak terbaca sebagai [TIDAK TERBACA]
"""

import re
from difflib import SequenceMatcher

# Kata kunci akhiran bahan botani/kimia yang sering diikuti awal bahan baru tanpa koma
BOUNDARY_SPLIT_PAIRS = [
    (r'(?i)\b(Extract|Water|Oil|Juice|Filtrate|Lysate|Ferment)\s+(Disodium EDTA|Sodium Hyaluronate|Allantoin|Niacinamide|Glycerin|Serine|Glycine|Arginine|Carbomer|Panthenol|Tocopherol|Adenosine)\b', r'\1, \2'),
    (r'(?i)\b(Glycerin|Propanediol|Betaine|Panthenol)\s*\.\s*([A-Z][a-z0-9\-]+)', r'\1, \2'),
    (r'(?i)\bPolyglyceryl\s*-\s*(\d+)', r'Polyglyceryl-\1'),
    (r'(?i)\b(Salicylic Acid|Acid|Gluconolactone)\s+(Calcium Chloride|Magnesium Chloride|Sodium Chloride)\b', r'\1, \2')
]

class ExactOCRExtractor:
    def __init__(self):
        pass

    def clean_wrapped_lines_preserving_order(self, raw_text: str) -> str:
        """
        Menggabungkan baris-baris terlipat (wrapped lines) menjadi satu aliran teks kontinu,
        menjaga spasi dan tanda baca tanpa merusak urutan sekuensial.
        """
        if not raw_text:
            return ""

        lines = [line.strip() for line in raw_text.split('\n') if line.strip()]
        
        merged = ""
        for line in lines:
            if not merged:
                merged = line
            else:
                # Jika baris sebelumnya diakhiri tanda hubung '-' pemenggal kata
                if merged.endswith('-'):
                    merged = merged[:-1] + line
                elif merged.endswith(',') or merged.endswith(';') or merged.endswith(':'):
                    merged = merged + " " + line
                else:
                    merged = merged + " " + line

        return merged

    def parse_tokens_exact(self, continuous_text: str) -> list:
        """
        Memisahkan teks komposisi menjadi token-token individual secara eksak:
        - Memperbaiki spasi pemisah tanpa mengubah ejaan huruf
        - Menjaga isi di dalam tanda kurung () agar tidak terpisah
        - Menjaga nama polimer dan botani majemuk
        """
        if not continuous_text:
            return []

        # 1. Bersihkan prefix heading jika masih menempel di teks
        cleaned_text = re.sub(r'(?i)^(ingredients?\s*list|full\s*ingredients?|ingredients?|komposisi\s*lengkap|komposisi|composition|bahan\s*-\s*bahan|kandungan\s*lengkap|kandungan|inci)\s*[:;/]?', '', continuous_text.strip()).strip()

        # 2. Lindungi koma pada angka kimia (misal: 1,2-Hexanediol, 1,3-Butylene Glycol)
        cleaned_text = re.sub(r'(\d+),(\d+)', r'\1__CHEM_COMMA__\2', cleaned_text)

        # 3. Ubah titik di antara dua kata berhuruf kapital menjadi koma (misal: "Glycerin. Niacinamide" -> "Glycerin, Niacinamide")
        cleaned_text = re.sub(r'([a-zA-Z\)])\s*\.\s+([A-Z])', r'\1, \2', cleaned_text)

        # 4. Perbaiki boundary splits yang hilang koma akibat layout cetak kemasan
        for pattern, replacement in BOUNDARY_SPLIT_PAIRS:
            cleaned_text = re.sub(pattern, replacement, cleaned_text)

        # 5. Parser tanda baca dengan perlindungan tanda kurung
        raw_tokens = []
        current = []
        in_paren = False

        for char in cleaned_text:
            if char in '([{':
                in_paren = True
                current.append(char)
            elif char in ')]}':
                in_paren = False
                current.append(char)
            elif char in [',', ';', '•'] and not in_paren:
                token = "".join(current).replace('__CHEM_COMMA__', ',').strip()
                if token:
                    raw_tokens.append(token)
                current = []
            else:
                current.append(char)

        if current:
            token = "".join(current).replace('__CHEM_COMMA__', ',').strip()
            if token:
                raw_tokens.append(token)

        # 4. Normalisasi halus setiap token tanpa mengubah ejaan
        exact_tokens = []
        for idx, t in enumerate(raw_tokens):
            clean_token = t.strip()
            # Hilangkan titik penutup kemasan di item paling akhir
            if clean_token.endswith('.'):
                clean_token = clean_token[:-1].strip()

            if not clean_token:
                continue

            # Deteksi teks rusak parah / tidak terbaca
            is_unreadable = False
            garbled_chars = len(re.findall(r'[\@\#\$\%\^\&\*\_\=\+\<\>\{\}\[\]\|\\~]', clean_token))
            if garbled_chars >= 2 or re.search(r'\?{2,}', clean_token):
                is_unreadable = True
                clean_token = f"[TIDAK TERBACA: {clean_token}]"
            elif len(clean_token) == 1 and not clean_token.isalpha():
                is_unreadable = True
                clean_token = "[TIDAK TERBACA]"

            exact_tokens.append({
                "index": idx + 1,
                "raw_extracted": clean_token,
                "display_name": clean_token,
                "is_unreadable": is_unreadable,
                "has_parentheses": ('(' in clean_token and ')' in clean_token),
                "has_slash": ('/' in clean_token)
            })

        return exact_tokens
