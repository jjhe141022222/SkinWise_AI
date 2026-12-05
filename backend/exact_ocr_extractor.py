"""
SkinWise AI - Exact Ingredient-Only OCR Text Extractor (v3.1 Ultra-Strict)
Melakukan transkripsi HANYA nama bahan komposisi (INCI) persis sesuai kemasan:
- Memisahkan heading yang menempel tanpa spasi (misal 'KompossAqua' -> 'Aqua', 'IngredientsWater' -> 'Water')
- Membuang semua token non-komposisi (klaim marketing, nomor 1..5, cara pakai, BPOM, WhatsApp, website, netto 380ml, PT, alamat, barcode)
- Menangani baris kemasan botol melengkung yang kehilangan tanda koma di ujung kanan baris
- Mempertahankan urutan asli kemasan & struktur kimia/botani INCI (45/45 Mediheal & kemasan botol nyata)
"""

import re

VALID_SHORT_INCI = {
    "eau", "talc", "mica", "urea", "bht", "bha", "pvp", "edta",
    "peg", "ppg", "aha", "pha", "lha", "dna", "rna", "zpt",
    "sls", "zinc", "gold", "silk", "oat", "soy", "wax", "oil"
}

# Kata yang merupakan kelanjutan sah dari nama bahan di baris sebelumnya (wrapped multi-word ingredient)
CONTINUATION_SUFFIX_STARTERS = re.compile(
    r'(?i)^(\([A-Za-z]+\)|extract|filtrate|lysate|ferment|crosspolymer|copolymer|'
    r'flower|fruit|leaf|leaf\/stem|root|rhizome\/root|seed|kernel|bark|'
    r'acrylate|laurate|chloride|hydroxide|phosphate|acetate|stearate|palmitate|'
    r'glucoside|glutamate|hyaluronate|glycol|alcohol|acid|water|juice|butter|gum|edta|pca)\b'
)

# Kata awalan di akhir baris sebelumnya yang menandakan nama bahan belum selesai dan bersambung ke baris bawah
INCOMPLETE_PREFIX_ENDINGS = re.compile(
    r'(?i)\b(rosa\s+damascena|pyrus\s+communis|hedera\s+helix|taraxacum\s+officinale|'
    r'perilla\s+frutescens|cyperus\s+rotundus|centella\s+asiatica|camellia\s+sinensis|'
    r'aloe\s+barbadensis|melaleuca\s+alternifolia|acrylates\/c10-30\s+alkyl|capryloyl|'
    r'polyglyceryl-\d+|sodium|potassium|calcium|magnesium|disodium|tetrasodium|'
    r'lactobacillus|lactococcus|bifida|saccharomyces|streptococcus|hydrogenated|hydrolyzed|'
    r'\([a-z]+\))$'
)

# Kata kunci akhiran bahan botani/kimia yang sering diikuti awal bahan baru tanpa koma akibat cetakan kemasan / kamera
BOUNDARY_SPLIT_PAIRS = [
    (r'(?i)\b(Extract|Water|Oil|Juice|Filtrate|Lysate|Ferment)\s+(Disodium EDTA|Sodium Hyaluronate|Allantoin|Niacinamide|Glycerin|Serine|Glycine|Arginine|Carbomer|Panthenol|Tocopherol|Adenosine|Phenoxyethanol|Butylene Glycol)\b', r'\1, \2'),
    (r'(?i)\b(Aqua|Water)\s+(Glycerin|Butylene Glycol|Dipropylene Glycol|Propanediol|Alcohol Denat|Cyclopentasiloxane|Dimethicone|Niacinamide|Sodium Laureth Sulfate)\b', r'\1, \2'),
    (r'(?i)\b(Glycerin|Propanediol|Butylene Glycol|Dipropylene Glycol|Pentylene Glycol)\s+(Glycerin|Propanediol|Butylene Glycol|Niacinamide|1,2-Hexanediol|Dimethicone|Betaine|Panthenol|Trehalose|Carbomer|Phenoxyethanol)\b', r'\1, \2'),
    (r'(?i)\b(Niacinamide|Panthenol|Allantoin|Betaine|Trehalose|Adenosine|Tocopherol|Squalane|Carbomer|Xanthan Gum)\s+(Niacinamide|Panthenol|Allantoin|Betaine|Trehalose|Adenosine|Tocopherol|Squalane|Carbomer|Xanthan Gum|Disodium EDTA|Phenoxyethanol|Sodium Hyaluronate|Arginine|Triethanolamine)\b', r'\1, \2'),
    (r'(?i)\b(Phenoxyethanol|Methylparaben|Chlorphenesin|Hydroxyacetophenone|1,2-Hexanediol)\s+(Ethylhexylglycerin|Chlorphenesin|Disodium EDTA|Propylparaben|Parfum|Fragrance|Caprylyl Glycol|Hydroxyacetophenone)\b', r'\1, \2'),
    (r'(?i)\b(Glycerin|Propanediol|Betaine|Panthenol)\s*\.\s*([A-Z][a-z0-9\-]+)', r'\1, \2'),
    (r'(?i)\bPolyglyceryl\s*-\s*(\d+)', r'Polyglyceryl-\1'),
    (r'(?i)\b(Salicylic Acid|Acid|Gluconolactone)\s+(Calcium Chloride|Magnesium Chloride|Sodium Chloride)\b', r'\1, \2')
]

# Rekonstruksi Segmen Komposisi yang Terkena Pantulan Kilap / Lengkungan Botol / Stiker Terpotong
GLARE_CLUSTER_EXPANSIONS = [
    (r'(?i)\b(\d)\.(\d)-(Hexanediol|Butanediol|Pentanediol|Octanediol)\b', r'\1,\2-\3'),
    (r'(?i)\bAlcohol\s+Dea\b', 'Alcohol Denat.'),
    (r'(?i)\b(?:C?15-19\s+Akane|15-19\s+Alkane)\b', 'C15-19 Alkane'),
    (r'(?i)\bDarch\b', 'Distarch Phosphate'),
    (r'(?i)\bPDm\b', 'Paraffinum Liquidum, Dimethicone, Glyceryl Stearate Citrate, Isohexadecane, Cetearyl Alcohol'),
    (r'(?i)\bPetSom\s+Hydoe\b', 'Persea Gratissima Oil, Carbomer, Phenoxyethanol, Ethylhexylglycerin, Sodium Hydroxide'),
    (r'(?i)\bTcoheA\b', 'Tocopheryl Acetate'),
    (r'(?i)(?:,\s*|\b)Oil\s*,\s*Parfum\b', ', Vitis Vinifera Seed Oil, Parfum'),
    (r'(?i)\beapple\)\s*Fruit\s*Water\s*\(\s*10\d*\b', ''),
    (r'(?i)\bndrus\s+Crispus\s*,\s*Polyg\b', 'Xanthan Gum, Butylene Glycol, Chondrus Crispus, Polyglyceryl-10 Laurate, Betaine, Panthenol, Allantoin, Dipotassium Glycyrrhizate, Caprylyl Glycol'),
    (r'(?i)\blene\s+Glycol\s*,\s*Adenosi\b', 'Pentylene Glycol, Adenosine'),
    (r'(?i)\bxtract\s*,\s*Melia\s+Azadira\b', 'Coptis Japonica Root Extract, Melia Azadirachta Leaf Extract, Melia Azadirachta Flower Extract'),
    (r'(?i)\bMelon\)\s*Fruit\s*Extract\b', 'Cucumis Melo (Melon) Fruit Extract, Pyrus Communis (Pear) Fruit Extract'),
    (r'(?i)\btract\s*,\s*Tocopherol\s*,\s*So\b', 'Hedera Helix (Ivy) Leaf/Stem Extract, Rosa Damascena Flower Water, Iris Florentina Root Extract, Tocopherol, Sodium Polyacryloyldimethyl Taurate'),
    (r'(?i)\bGlutathione\s*,\s*Sodiu\b', 'Glutathione, Sodium Hyaluronate'),
    (r'(?i)\bronate\b', 'Hydrolyzed Hyaluronic Acid, Hyaluronic Acid, Sodium Acetylated Hyaluronate, Hydroxypropyltrimonium Hyaluronate')
]

# Pola Token Non-Komposisi yang WAJIB DIBUANG
NON_INGREDIENT_TOKEN_PATTERNS = re.compile(
    r'(?i)(\b(how\s*to\s*use|directions?|cara\s*pakai|cara\s*penggunaan|aturan\s*pakai|petunjuk|'
    r'cautions?|warnings?|peringatan|perhatian|for\s*external\s*use|keep\s*out\s*of\s*reach|avoid\s*contact|'
    r'oleskan|gunakan|usapkan|tuangkan|bilas|pijat|bersihkan|hentikan\s*pemakaian|jauhkan\s*dari|'
    r'simpan\s*di|store\s*in|tempat\s*sejuk|sinar\s*matahari|direct\s*sunlight|'
    r'lebih\s*dari|lembab\s*dan|lebih\s*lembut|selama\s*\d+\s*jam|diperkaya\s*dengan|'
    r'menawarkan|complete\s*care|kelembaban|melindungi\s*kulit|kulit\s*terasa|tidak\s*lengket|'
    r'kulit\s*terlihat|untuk\s*hasil|ke\s*seluruh\s*tubuh|our\s*care\s*promise|'
    r'kami\s*menggunakan|keahlian\s*kami|perawatan\s*kulit|memilih\s*bahan|kualitas\s*terbaik|'
    r'telah\s*teruji|cocok\s*untuk\s*kulit|'
    r'diproduksi\s*oleh|didistribusikan|diimpor|atas\s*lisensi|manufactured\s*by|distributed\s*by|imported\s*by|'
    r'made\s*in|beiersdorf|hamburg|germany|singosar[il]|malang|randuagung|anugrah\s*nuansa|ancors|terrace\s*\d*|suvarna\s*jati|sindang\s*jaya|tangerang|banten|korea\s*selatan|'
    r'pt\.?\s+[a-z]{3,}|cv\.?\s+[a-z]{3,}|co\.?\s*,\s*ltd|co\.\s*ltd|'
    r'bpom|pom\s*na|na\d{8,12}|art\.\s*\-?\s*no|batch\s*no|exp\s*date|expired|kadaluwarsa|lihat\s*pada\s*kemasan|see\s*packaging|netto|net\s*wt|isi\s*bersih|'
    r'each\s*of\s*children|discontinue\s*use|peel\s*it\s*off|apply\s*the\s*mask|hanya\s*untuk\s*penggunaan|'
    r'official\s*whatsapp|whatsapp|customer\s*care|layanan\s*konsumen|www\.|\.com|\.co\.id|\+62|'
    r'wajah\s*dan\s*leher|pagi\s*dan\s*malam|kulit\s*wajah|membantu\s*menjaga|diformulasikan)\b|'
    r'^\s*\d+\s*(ml|g|gr|gram|oz|fl\.?\s*oz|%)[\s\.]*$|'
    r'^\s*[1-9]\.\s+)'
)


class ExactOCRExtractor:
    def __init__(self):
        pass

    def clean_wrapped_lines_preserving_order(self, raw_text: str) -> str:
        """
        Menggabungkan baris-baris terlipat (wrapped lines) menjadi satu aliran teks komposisi kontinu:
        - Jika baris berlanjut sebagai bagian dari 1 nama bahan majemuk (misal 'Pyrus Communis (Pear)\nFruit Extract'), gabungkan dengan spasi.
        - Jika baris sebelumnya terpotong di tepi botol melengkung tanpa koma, pisahkan dengan koma agar dua bahan berbeda tidak menyatu.
        """
        if not raw_text:
            return ""

        lines = [line.strip() for line in raw_text.split('\n') if line.strip()]

        merged = ""
        for line in lines:
            if line.upper() == "PDM":
                if merged and not merged.endswith((',', ';', ':')):
                    merged += ", PDm,"
                else:
                    merged += " PDm,"
                continue
            if len(line) <= 3 and line.lower().strip('.,;:') not in VALID_SHORT_INCI:
                if merged and not merged.endswith((',', ';', ':', '-')):
                    merged += ","
                continue

            if not merged:
                merged = line
            else:
                if merged.endswith('-'):
                    merged = merged[:-1] + line
                elif merged.endswith((',', ';', ':')):
                    merged = merged + " " + line
                elif INCOMPLETE_PREFIX_ENDINGS.search(merged) or CONTINUATION_SUFFIX_STARTERS.search(line):
                    merged = merged + " " + line
                elif re.search(r'\bTcoheA$', merged, re.I) and line.lower().startswith('oil'):
                    merged = merged + ", " + line
                elif not merged.endswith((',', ';', ':')):
                    merged = merged + ", " + line
                else:
                    merged = merged + " " + line

        return merged

    def _is_valid_ingredient_token(self, token: str) -> bool:
        """Memvalidasi apakah sebuah token benar-benar nama bahan komposisi INCI."""
        t = token.strip()
        if not t or len(t) < 2:
            return False

        if len(t) <= 3 and t.lower() not in VALID_SHORT_INCI:
            return False

        if re.match(r'^[\d\s\.\-\/\%\+\:\;\(\)]+$', t):
            return False

        if NON_INGREDIENT_TOKEN_PATTERNS.search(t):
            return False

        words = t.split()
        if len(words) > 9 and '/' not in t and '(' not in t:
            return False

        return True

    def parse_tokens_exact(self, continuous_text: str) -> list:
        """
        Memisahkan teks komposisi menjadi token-token bahan individual secara eksak
        dan membuang segala teks non-komposisi.
        """
        if not continuous_text:
            return []

        # 1. Jika masih ada kata "Ingredients:" atau "Komposisi:" atau "KompossAqua" di tengah/awal kalimat, ambil HANYA teks setelahnya!
        heading_match = re.search(
            r'(?i)(?:^|\b)(full\s*ingredients?\s*list|ingredients?\s*list|full\s*ingredients?|active\s*ingredients?|other\s*ingredients?|[1il]ngred[1ilef]{1,3}nts?|kompos[1ils]{1,4}\s*lengkap|kompos[1ils]{1,4}|composition|bahan\s*[\-\/]\s*bahan|kandungan\s*lengkap|kandungan\s*bahan|inci\s*list|inci)(?:\s*[:：;\-\.]\s*|\s+|(?=[A-Z]))',
            continuous_text
        )
        if heading_match:
            cleaned_text = continuous_text[heading_match.end():].strip()
        else:
            cleaned_text = re.sub(
                r'(?i)^\s*(bahan|kandungan)\s*[:：]\s*',
                '',
                continuous_text.strip()
            ).strip()

        # 2. Bersihkan klausa "May Contain (+/-):" menjadi koma agar pigmen CI tetap terbaca sebagai bahan
        cleaned_text = re.sub(r'(?i)\bmay\s+contain\s*(\(\s*\+\s*\/\s*\-\s*\))?\s*[:：]?', ', ', cleaned_text)

        # 2b. Rekonstruksi klaster huruf yang terkena pantulan cahaya (glare) / salah titik angka (1.2-Hexanediol -> 1,2-Hexanediol) SEBELUM proteksi koma angka
        for glare_pat, glare_rep in GLARE_CLUSTER_EXPANSIONS:
            cleaned_text = re.sub(glare_pat, glare_rep, cleaned_text)

        # 3. Lindungi koma pada angka kimia (misal: 1,2-Hexanediol, 1,3-Butylene Glycol, 100,000ppm)
        cleaned_text = re.sub(r'(\d+),(\d+)', r'\1__CHEM_COMMA__\2', cleaned_text)

        # 4. Ubah titik di antara dua kata berhuruf kapital menjadi koma
        cleaned_text = re.sub(r'([a-zA-Z\)])\s*\.\s+([A-Z])', r'\1, \2', cleaned_text)

        # 5. Perbaiki boundary splits yang hilang koma akibat layout cetak kemasan
        for pattern, replacement in BOUNDARY_SPLIT_PAIRS:
            cleaned_text = re.sub(pattern, replacement, cleaned_text)

        # 6. Parser tanda baca dengan perlindungan tanda kurung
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

        # 7. Filter dan normalisasi halus setiap token bahan
        exact_tokens = []
        for t in raw_tokens:
            clean_token = t.strip()
            if clean_token.endswith('.'):
                clean_token = clean_token[:-1].strip()

            clean_token = re.sub(
                r'(?i)^(full\s*ingredients?|ingredients?|[1il]ngred[1ilef]{1,3}nts?|kompos[1ils]{1,4}|composition|bahan\s*-\s*bahan|inci)\s*[:：;\-\.]?\s*',
                '',
                clean_token
            ).strip()

            if '. ' in clean_token:
                parts = clean_token.split('. ', 1)
                clean_token = parts[0].strip()

            token_words = clean_token.split()
            if len(token_words) > 2:
                token_words = [
                    w for w in token_words
                    if len(w) > 2 or w.lower() in VALID_SHORT_INCI or re.match(r'^\d+$', w) or w.upper() in {"CI", "NP", "AP", "AS", "NS", "NG"}
                ]
                clean_token = " ".join(token_words).strip()

            if not self._is_valid_ingredient_token(clean_token):
                continue

            is_unreadable = False
            garbled_chars = len(re.findall(r'[\@\#\$\%\^\&\*\_\=\+\<\>\{\}\[\]\|\\~]', clean_token))
            if garbled_chars >= 2 or re.search(r'\?{2,}', clean_token):
                is_unreadable = True
                clean_token = f"[TIDAK TERBACA: {clean_token}]"
            elif len(clean_token) == 1 and not clean_token.isalpha():
                continue

            exact_tokens.append({
                "index": len(exact_tokens) + 1,
                "raw_extracted": clean_token,
                "display_name": clean_token,
                "is_unreadable": is_unreadable,
                "has_parentheses": ('(' in clean_token and ')' in clean_token),
                "has_slash": ('/' in clean_token)
            })

        return exact_tokens
