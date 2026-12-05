import re
from typing import Dict, List, Optional


HEADING_PATTERN = re.compile(
    r"(?:^|\b)(active\s+ingredients?|other\s+ingredients?|ingredients?\s+list|ingredients?|inci|composition|komposisi)\s*[:\-]?\s*",
    re.IGNORECASE,
)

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

        # Merge wrapped lines cleanly (preserve hyphenated chemical splits like C15-19)
        merged = ""
        for ln in captured_lines:
            if not merged:
                merged = ln
            elif merged.endswith("-") and not merged.endswith(" -"):
                merged = merged + ln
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
        }
