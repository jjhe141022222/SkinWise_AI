"""
SkinWise AI Phase 3 — End-to-End OCR & INCI Extraction Benchmark
Measures real CER, WER, Ingredient Precision/Recall/F1, Sequence Match, and Unknown Detection Rate
using synthesized packaging test fixtures across challenging conditions.
"""
import os
import sys
import time
from difflib import SequenceMatcher
from typing import List, Tuple

import cv2
import numpy as np

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.db.session import SessionLocal  # noqa: E402
from app.services.ocr.ocr_orchestrator import OcrOrchestrator  # noqa: E402


def levenshtein(a: str, b: str) -> int:
    if len(a) < len(b):
        return levenshtein(b, a)
    if not b:
        return len(a)
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a):
        curr = [i + 1]
        for j, cb in enumerate(b):
            ins = prev[j + 1] + 1
            dele = curr[j] + 1
            sub = prev[j] + (ca != cb)
            curr.append(min(ins, dele, sub))
        prev = curr
    return prev[-1]


def make_fixture(
    lines: List[str],
    size: Tuple[int, int] = (540, 900),
    font_scale: float = 0.72,
    bg_val: int = 245,
    fg_val: int = 25,
    rotate_deg: float = 0.0,
    noise_sigma: float = 0.0,
) -> np.ndarray:
    h, w = size
    img = np.full((h, w, 3), bg_val, dtype=np.uint8)
    y = 70
    for ln in lines:
        cv2.putText(img, ln, (40, y), cv2.FONT_HERSHEY_SIMPLEX, font_scale, (fg_val, fg_val, fg_val), 2, cv2.LINE_AA)
        y += int(42 * (font_scale / 0.72))
    if abs(rotate_deg) > 0.1:
        mat = cv2.getRotationMatrix2D((w // 2, h // 2), rotate_deg, 1.0)
        img = cv2.warpAffine(img, mat, (w, h), borderValue=(bg_val, bg_val, bg_val))
    if noise_sigma > 0:
        noise = np.random.normal(0, noise_sigma, img.shape).astype(np.float32)
        img = np.clip(img.astype(np.float32) + noise, 0, 255).astype(np.uint8)
    return img


CASES = [
    {
        "name": "Clean Standard Label",
        "lines": [
            "INGREDIENTS:",
            "Aqua, Glycerin, Niacinamide, Panthenol,",
            "Ceramide NP, Salicylic Acid.",
        ],
        "gt": ["Aqua", "Glycerin", "Niacinamide", "Panthenol", "Ceramide NP", "Salicylic Acid"],
        "unknown_gt": [],
        "kwargs": {},
    },
    {
        "name": "Multisection Packaging (With Directions & Warnings)",
        "lines": [
            "DERMA BARRIER SERUM 30ML",
            "KOMPOSISI:",
            "Water, Glycerin, Niacinamide, Panthenol.",
            "CARA PAKAI: Apply 2 drops evenly.",
            "PERHATIAN: External use only.",
        ],
        "gt": ["Water", "Glycerin", "Niacinamide", "Panthenol"],
        "unknown_gt": [],
        "kwargs": {},
    },
    {
        "name": "Tilted Packaging (+7 deg)",
        "lines": [
            "INGREDIENTS LIST:",
            "Aqua, Glycerin, Niacinamide, Ceramide NP",
        ],
        "gt": ["Aqua", "Glycerin", "Niacinamide", "Ceramide NP"],
        "unknown_gt": [],
        "kwargs": {"rotate_deg": 7.0},
    },
    {
        "name": "Low-Light Noisy Label",
        "lines": [
            "INCI:",
            "Aqua, Glycerin, Panthenol, Salicylic Acid",
        ],
        "gt": ["Aqua", "Glycerin", "Panthenol", "Salicylic Acid"],
        "unknown_gt": [],
        "kwargs": {"bg_val": 95, "fg_val": 25, "noise_sigma": 6.0},
    },
    {
        "name": "Small Typography + Chemical Locants & Unknown Botanical",
        "lines": [
            "INGREDIENTS:",
            "Aqua, 1,2-Hexanediol, Niacinamide,",
            "Morus Alba Root Extract, Ceramide NP.",
        ],
        "gt": ["Aqua", "1,2-Hexanediol", "Niacinamide", "Morus Alba Root Extract", "Ceramide NP"],
        "unknown_gt": ["Morus Alba Root Extract"],
        "kwargs": {"font_scale": 0.56},
    },
]


def main():
    orch = OcrOrchestrator()
    db = SessionLocal()
    results = []
    try:
        for case in CASES:
            img = make_fixture(case["lines"], **case["kwargs"])
            t0 = time.time()
            out = orch.process_images([("ingredient_label", img)], db=db)
            ms = int((time.time() - t0) * 1000)

            pred_tokens = [t["original_ocr_text"] for t in out["tokens"]]
            gt_tokens = case["gt"]
            gt_str = ", ".join(gt_tokens)
            pred_str = ", ".join(pred_tokens)

            cer = levenshtein(gt_str.lower(), pred_str.lower()) / max(1, len(gt_str))
            gt_words = gt_str.lower().split()
            pred_words = pred_str.lower().split()
            wer = levenshtein(" ".join(gt_words), " ".join(pred_words)) / max(1, len(" ".join(gt_words)))

            # Fuzzy token matching (>= 0.85) for precision / recall
            matched_gt = set()
            tp = 0
            for pt in pred_tokens:
                for gi, gt in enumerate(gt_tokens):
                    if gi not in matched_gt and SequenceMatcher(None, pt.lower(), gt.lower()).ratio() >= 0.85:
                        tp += 1
                        matched_gt.add(gi)
                        break
            prec = tp / max(1, len(pred_tokens))
            rec = tp / max(1, len(gt_tokens))
            f1 = (2 * prec * rec / (prec + rec)) if (prec + rec) > 0 else 0.0
            seq_match = len(pred_tokens) == len(gt_tokens) and all(
                SequenceMatcher(None, p.lower(), g.lower()).ratio() >= 0.85
                for p, g in zip(pred_tokens, gt_tokens)
            )

            unk_preds = [t["original_ocr_text"].lower() for t in out["tokens"] if t["verification_status"] == "UNKNOWN"]
            unk_rate = (
                sum(1 for u in case["unknown_gt"] if any(u.lower() in p for p in unk_preds)) / len(case["unknown_gt"])
                if case["unknown_gt"]
                else 1.0
            )

            results.append({
                "name": case["name"],
                "ms": ms,
                "cer": round(cer, 4),
                "wer": round(wer, 4),
                "precision": round(prec, 4),
                "recall": round(rec, 4),
                "f1": round(f1, 4),
                "seq_match": seq_match,
                "unknown_rate": round(unk_rate, 4),
                "pred": pred_tokens,
            })
            print(f"[{case['name']}] ms={ms} CER={cer:.3f} P={prec:.2f} R={rec:.2f} F1={f1:.2f} seq={seq_match} pred={pred_tokens}")
    finally:
        db.close()

    avg_f1 = sum(r["f1"] for r in results) / len(results)
    avg_cer = sum(r["cer"] for r in results) / len(results)
    print(f"BENCHMARK_SUMMARY cases={len(results)} avg_CER={avg_cer:.4f} avg_F1={avg_f1:.4f}")


if __name__ == "__main__":
    main()
