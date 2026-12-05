from typing import Any, Dict, List
from app.services.ocr.text_detection import split_inci_preserving_parentheses_and_numbers


def parse_formula_inci(raw_text: str) -> Dict[str, Any]:
    """
    Parse INCI string preserving exact original order, hyphenated names,
    numerical prefixes (e.g. 1,2-Hexanediol), parentheses, and duplicates.
    """
    tokens_raw = split_inci_preserving_parentheses_and_numbers(raw_text or "")
    seen = set()
    items: List[Dict[str, Any]] = []
    for idx, tok in enumerate(tokens_raw, start=1):
        clean = tok.strip()
        if not clean:
            continue
        key = clean.lower()
        is_dup = key in seen
        seen.add(key)
        items.append({
            "sequence": idx,
            "original_text": clean,
            "is_duplicate": is_dup,
        })
    return {
        "original_input_text": raw_text,
        "total_tokens": len(items),
        "items": items,
    }
