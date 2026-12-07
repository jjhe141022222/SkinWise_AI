import re
from typing import Dict, List, Optional


HEADING_PATTERN = re.compile(
    r"(?:^|\b)(active\s+ingredients?|other\s+ingredients?|ingredients?\s+list|(?:in)?g?redients?|inci|composition|komposisi|kandungan|bahan[\s\-]+bahan|bahan\s+aktif)\s*[:\-]?\s*",
    re.IGNORECASE,
)

SPF_PATTERN = re.compile(r"\bSPF\s*\d{1,3}\+?(?!\w)", re.IGNORECASE)
PA_PATTERN = re.compile(r"\bPA\s*\+{1,4}(?!\w)", re.IGNORECASE)
NET_WT_PATTERN = re.compile(r"\b\d+(?:[.,]\d+)?\s*(?:ml|l|g|gr|mg|oz|fl\.?\s*oz)\b", re.IGNORECASE)
EXPIRY_PATTERN = re.compile(r"(?:exp(?:iry)?\.?\s*(?:date)?|best\s*before|bb)\s*[:\-]?\s*([0-9A-Za-z./\-]{4,12})", re.IGNORECASE)

UNIVERSAL_CATEGORY_KEYWORDS = [
    ("Sunscreen", re.compile(r"\b(sunscreen|sunblock|sun\s+gel|uv\s+shield|spf\s*\d+)\b", re.IGNORECASE)),
    ("Micellar Water", re.compile(r"\b(micellar|cleansing\s+oil|cleansing\s+balm)\b", re.IGNORECASE)),
    ("Cleanser", re.compile(r"\b(cleanser|face\s+wash|facial\s+wash|facial\s+foam|sabun\s+wajah)\b", re.IGNORECASE)),
    ("Exfoliant", re.compile(r"\b(exfoliant|peeling|aha|bha|pha)\b", re.IGNORECASE)),
    ("Toner", re.compile(r"\b(toner|skin\s+refiner)\b", re.IGNORECASE)),
    ("Essence", re.compile(r"\b(essence|first\s+treatment)\b", re.IGNORECASE)),
    ("Eye Cream", re.compile(r"\b(eye\s+cream|eye\s+serum|eye\s+gel)\b", re.IGNORECASE)),
    ("Spot Treatment", re.compile(r"\b(spot\s+treatment|acne\s+patch|pimple\s+care)\b", re.IGNORECASE)),
    ("Facial Mask", re.compile(r"\b(sheet\s+mask|clay\s+mask|sleeping\s+mask|face\s+mask)\b", re.IGNORECASE)),
    ("Facial Mist", re.compile(r"\b(facial\s+mist|face\s+mist|hydrating\s+mist)\b", re.IGNORECASE)),
    ("Lip Care", re.compile(r"\b(lip\s+balm|lip\s+care|lip\s+mask|lip\s+oil)\b", re.IGNORECASE)),
    ("Hand Cream", re.compile(r"\b(hand\s+cream|hand\s+lotion)\b", re.IGNORECASE)),
    ("Body Wash", re.compile(r"\b(body\s+wash|shower\s+gel)\b", re.IGNORECASE)),
    ("Body Lotion", re.compile(r"\b(body\s+lotion|body\s+cream|body\s+butter)\b", re.IGNORECASE)),
    ("Serum", re.compile(r"\b(serum|ampoule|booster|retinol|retinal|vitamin\s*c)\b", re.IGNORECASE)),
    ("Moisturizer", re.compile(r"\b(moisturizer|moisturiser|face\s+cream|gel\s+cream|barrier\s+cream)\b", re.IGNORECASE)),
]


def extract_packaging_metadata(raw_text: str) -> Dict[str, Optional[str]]:
    spf_m = SPF_PATTERN.search(raw_text or "")
    pa_m = PA_PATTERN.search(raw_text or "")
    wt_m = NET_WT_PATTERN.search(raw_text or "")
    exp_m = EXPIRY_PATTERN.search(raw_text or "")
    detected_category: Optional[str] = None
    for label, pat in UNIVERSAL_CATEGORY_KEYWORDS:
        if pat.search(raw_text or ""):
            detected_category = label
            break
    return {
        "spf_rating": spf_m.group(0).upper() if spf_m else None,
        "pa_rating": pa_m.group(0).upper().replace(" ", "") if pa_m else None,
        "net_weight": wt_m.group(0) if wt_m else None,
        "expiry_hint": exp_m.group(1) if exp_m else None,
        "detected_category": detected_category,
    }

STOP_SECTION_PATTERN = re.compile(
    r"(?:^|\b)("
    r"how\s+to\s+use|directions?|warnings?|caution|perhatian|cara\s+pakai|cara\s+penggunaan|"
    r"kegunaan|indikasi|simpan\s+di|storage|"
    r"manufactured\s+by|distributed\s+by|imported\s+by|"
    r"diproduksi\s+oleh|diimpor\s+oleh|didistribusikan\s+oleh|"
    r"net\s*wt|netto|isi\s*bersih|exp\.?\s*date|made\s+in|"
    r"bpom\s*ri|no\.?\s*bpom|whatsapp|hotline|layanan\s+konsumen|customer\s+care|"
    r"telp\.?|www\.|https?://|art\.?\s*no\.?|article\s*(?:no|number)?|kode\s+produksi|batch\s*(?:no)?"
    r")\b",
    re.IGNORECASE,
)

NON_INCI_TOKEN_PATTERNS = [
    re.compile(r"(www\.|https?://|\.co\.id\b|\.com\b|@)", re.IGNORECASE),
    re.compile(r"(\+62|08\d{2,}|021)[-\s\d]{5,}"),
    re.compile(r"\b(whatsapp|hotline|telp|customer\s+care|layanan\s+konsumen)\b", re.IGNORECASE),
    re.compile(r"\bN[A-E]\d{9,}\b", re.IGNORECASE),
    re.compile(r"\bbpom\b", re.IGNORECASE),
    re.compile(r"^\d+(?:[.,]\d+)?\s*(ml|l|g|gr|mg|oz|fl\.?\s*oz)\.?$", re.IGNORECASE),
    re.compile(r"^(art\.?\s*no\.?|article|batch|no\.?\s*reg)\b", re.IGNORECASE),
    re.compile(r"^(pt\.?\s+|cv\.?\s+|diproduksi|diimpor|jl\.?\s+|jalan\s+|beiersdorf)\b", re.IGNORECASE),
    re.compile(r"\b(jakarta|surabaya|bandung|indonesia|germany|hamburg)\b", re.IGNORECASE),
]

ABBREV_BEFORE_DOT = {"denat", "ext", "c", "i", "no", "art", "pt", "cv", "ud", "tbk", "vol", "st", "dr"}


def _clean_token(raw: str) -> str:
    tok = raw.strip(" \t\r\n")
    if tok.endswith(".") and not tok.lower().endswith("denat."):
        tok = tok.rstrip(".")
    return tok.strip()


def is_non_inci_noise(token: str) -> bool:
    if not token or len(token) < 2 or token.isdigit():
        return True
    return any(pat.search(token) for pat in NON_INCI_TOKEN_PATTERNS)


def split_inci_preserving_parentheses_and_numbers(text: str) -> List[str]:
    """
    Split ingredient string by commas/semicolons/bullets and OCR-misread period boundaries
    while preserving:
    - commas inside parentheses: e.g. Tocopherol (Vitamin E, Natural)
    - chemical numeric locants: e.g. 1,2-Hexanediol or 2,3-Butanediol
    - legitimate INCI abbreviations ending with a dot: e.g. Alcohol Denat.
    """
    tokens: List[str] = []
    buf: List[str] = []
    depth = 0
    n = len(text)
    i = 0
    while i < n:
        ch = text[i]
        if ch == "(":
            depth += 1
            buf.append(ch)
        elif ch == ")":
            depth = max(0, depth - 1)
            buf.append(ch)
        elif ch in (",", ";", "•") and depth == 0:
            prev_ch = text[i - 1] if i > 0 else ""
            next_ch = text[i + 1] if i + 1 < n else ""
            if ch == "," and prev_ch.isdigit() and next_ch.isdigit():
                buf.append(ch)
            else:
                tok = _clean_token("".join(buf))
                if tok:
                    tokens.append(tok)
                buf = []
        elif ch == "." and depth == 0:
            prev_ch = text[i - 1] if i > 0 else ""
            rest = text[i + 1 :]
            # Check if period is followed by whitespace and a letter (likely OCR comma misread)
            m_after = re.match(r"^\s+([A-Za-z])", rest)
            word_match = re.search(r"([A-Za-z]+)$", "".join(buf))
            last_word = word_match.group(1).lower() if word_match else ""
            if (
                m_after
                and not prev_ch.isdigit()
                and last_word not in ABBREV_BEFORE_DOT
            ):
                tok = _clean_token("".join(buf))
                if tok:
                    tokens.append(tok)
                buf = []
            else:
                buf.append(ch)
        else:
            buf.append(ch)
        i += 1

    last = _clean_token("".join(buf))
    if last:
        tokens.append(last)
    return tokens


class InciExtractor:
    """Extracts and tokenizes INCI ingredient lists while preserving original text & order."""

    def extract(self, raw_text: str) -> Dict[str, object]:
        if not raw_text or not raw_text.strip():
            return {
                "detected_heading": None,
                "ingredient_block_text": "",
                "ignored_sections": [],
                "tokens": [],
            }

        lines = [ln.strip() for ln in raw_text.splitlines() if ln.strip()]
        detected_heading: Optional[str] = None
        captured_lines: List[str] = []
        ignored_sections: List[str] = []
        in_block = False
        block_completed = False

        for ln in lines:
            stop_m = STOP_SECTION_PATTERN.search(ln)
            if in_block and stop_m:
                prefix = ln[: stop_m.start()].strip(" :-")
                if prefix:
                    captured_lines.append(prefix)
                ignored_sections.append(stop_m.group(1))
                in_block = False
                if captured_lines:
                    block_completed = True
                continue

            head_m = HEADING_PATTERN.search(ln)
            if head_m:
                if (block_completed or in_block) and captured_lines:
                    ignored_sections.append(f"duplicate_heading:{head_m.group(1).strip()}")
                    in_block = False
                    block_completed = True
                    continue

                detected_heading = head_m.group(1).strip()
                remainder = ln[head_m.end():].strip()
                in_block = True
                if remainder:
                    same_stop = STOP_SECTION_PATTERN.search(remainder)
                    if same_stop:
                        prefix = remainder[: same_stop.start()].strip(" :-")
                        if prefix:
                            captured_lines.append(prefix)
                        ignored_sections.append(same_stop.group(1))
                        in_block = False
                        if captured_lines:
                            block_completed = True
                    else:
                        captured_lines.append(remainder)
                continue

            if in_block:
                if is_non_inci_noise(ln) and "," not in ln:
                    ignored_sections.append(ln)
                    if captured_lines:
                        block_completed = True
                        in_block = False
                    continue
                captured_lines.append(ln)

        # Fallback: if no explicit heading matched, use non-stop lines if comma-separated INCI candidates exist
        if not captured_lines:
            candidate_lines = [
                ln for ln in lines if not STOP_SECTION_PATTERN.search(ln) and not is_non_inci_noise(ln)
            ]
            joined_all = " ".join(candidate_lines)
            if "," in joined_all:
                captured_lines = candidate_lines
                detected_heading = "INFERRED_LIST (No Explicit Heading)"

        # Merge wrapped lines cleanly while supporting line-by-line (comma-less) INCI lists
        comma_lines = sum(1 for ln in captured_lines if "," in ln or ";" in ln)
        line_by_line_mode = len(captured_lines) >= 2 and (comma_lines / len(captured_lines)) < 0.3

        merged = ""
        for ln in captured_lines:
            if not merged:
                merged = ln
            elif merged.endswith("-") and not merged.endswith(" -"):
                merged = merged[:-1] + ln
            elif line_by_line_mode and not merged.endswith((",", ";", "(")):
                merged = merged + ", " + ln
            else:
                merged = merged + " " + ln

        merged = re.sub(r"\s{2,}", " ", merged).strip()
        raw_tokens = split_inci_preserving_parentheses_and_numbers(merged)

        clean_tokens: List[str] = []
        for tok in raw_tokens:
            if is_non_inci_noise(tok):
                if len(tok) >= 2:
                    ignored_sections.append(tok)
                continue
            clean_tokens.append(tok)

        return {
            "detected_heading": detected_heading,
            "ingredient_block_text": merged,
            "ignored_sections": ignored_sections,
            "tokens": clean_tokens,
            "packaging_metadata": extract_packaging_metadata(raw_text),
        }
