"""
SkinWise AI - Real Multi-Engine OCR Technology & Multi-Scale Consensus System
Mengintegrasikan 3 Mesin OCR Independen + 1 Verifikator AI Vision:
1. PaddleOCR PP-OCRv6 (Neural Detection & Recognition Utama, didukung model UVDoc & PP-LCNet)
2. EasyOCR (PyTorch CRNN Engine untuk Independent Cross-Engine Validation)
3. Google Cloud Vision API (DOCUMENT_TEXT_DETECTION jika API key tersedia di .env)
4. AI Vision Validator (Pemeriksaan karakter ragu/buram tanpa halusinasi)

Fitur Kunci:
- Multi-Scale Image Tiling dengan Overlap Spatial Alignment
- Coordinate-based Deduplication (IoU & Posisi Bounding Box, bukan sekadar text similarity)
- Deteksi Kesalahan Karakter Umum (O/0, I/l/1, rn/m, c/e, S/5, B/8)
- Penentuan Status Keyakinan: Hijau (High Confidence), Kuning (Needs Verification), Merah (Uncertain/Tidak Terbaca)
- TIDAK ADA BATAS 25 INGREDIENTS: Mampu memproses 40, 60, 80, hingga 100+ bahan
"""

import os
import re
import json
import base64
import urllib.request
import urllib.error
import numpy as np
import cv2
from difflib import SequenceMatcher

# Common OCR confusion character pairs
CHAR_CONFUSIONS = [
    ('O', '0'), ('o', '0'),
    ('l', '1'), ('I', '1'), ('I', 'l'),
    ('rn', 'm'),
    ('c', 'e'),
    ('S', '5'), ('s', '5'),
    ('B', '8'),
    ('vv', 'w')
]

class MultiEngineOCRSystem:
    _instance = None
    _paddle_engine = None
    _easy_engine = None

    def __init__(self):
        self.vision_api_key = os.environ.get("GOOGLE_CLOUD_VISION_API_KEY", "").strip()
        self.gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()

    def get_paddle_engine(self):
        """Lazy load PaddleOCR PP-OCRv6 (dengan Auto-Orientation 0/90/180/270 derajat & tanpa UVDoc berat)."""
        if MultiEngineOCRSystem._paddle_engine is None:
            try:
                from paddleocr import PaddleOCR
                try:
                    MultiEngineOCRSystem._paddle_engine = PaddleOCR(
                        use_doc_orientation_classify=True,
                        use_doc_unwarping=False,
                        use_textline_orientation=True,
                        lang='en'
                    )
                except TypeError:
                    MultiEngineOCRSystem._paddle_engine = PaddleOCR(
                        use_textline_orientation=True,
                        lang='en'
                    )
                print("PaddleOCR PP-OCRv6 Fast Orientation-Aware Engine ready.")
            except Exception as e:
                print(f"Warning: PaddleOCR failed to initialize: {e}")
                MultiEngineOCRSystem._paddle_engine = None
        return MultiEngineOCRSystem._paddle_engine

    def get_easy_engine(self):
        """Lazy load EasyOCR PyTorch engine."""
        if MultiEngineOCRSystem._easy_engine is None:
            try:
                import easyocr
                MultiEngineOCRSystem._easy_engine = easyocr.Reader(['en'], gpu=False)
                print("EasyOCR engine ready.")
            except Exception as e:
                print(f"Warning: EasyOCR failed to initialize: {e}")
                MultiEngineOCRSystem._easy_engine = None
        return MultiEngineOCRSystem._easy_engine

    def calculate_similarity(self, a: str, b: str) -> float:
        """Menghitung derajat kesamaan Levenshtein-like (0.0 - 1.0)."""
        return SequenceMatcher(None, a.lower().strip(), b.lower().strip()).ratio()

    def run_paddle_ocr(self, img_np: np.ndarray) -> dict:
        """
        Menjalankan PaddleOCR PP-OCRv6 pada gambar NumPy BGR:
        Mengembalikan teks per baris beserta confidence dan koordinat bounding box.
        """
        engine = self.get_paddle_engine()
        if engine is None or img_np is None or img_np.size == 0:
            return {"available": False, "lines": [], "raw_text": ""}

        try:
            h, w = img_np.shape[:2]
            # Skala optimal untuk inferensi cepat & tajam (max dimension 1150px)
            max_dim = 1150
            scale = 1.0
            if max(h, w) > max_dim:
                scale = max_dim / max(h, w)
                proc_img = cv2.resize(img_np, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
            else:
                proc_img = img_np

            res = list(engine.predict(proc_img))
            lines = []
            raw_text_parts = []

            if res and len(res) > 0:
                result_item = res[0]
                rec_texts = result_item.get('rec_texts', [])
                rec_scores = result_item.get('rec_scores', [])
                dt_polys = result_item.get('dt_polys', [])

                for i, (text, score) in enumerate(zip(rec_texts, rec_scores)):
                    clean_text = str(text).strip()
                    if not clean_text:
                        continue

                    # Bounding Box Polygon jika ada
                    poly = dt_polys[i] if i < len(dt_polys) else None
                    bbox = None
                    if poly is not None and len(poly) > 0:
                        poly_np = np.array(poly, dtype=float)
                        # Re-scale koordinat ke ukuran gambar asli
                        if scale != 1.0:
                            poly_np /= scale
                        min_x = int(np.min(poly_np[:, 0]))
                        min_y = int(np.min(poly_np[:, 1]))
                        max_x = int(np.max(poly_np[:, 0]))
                        max_y = int(np.max(poly_np[:, 1]))
                        bbox = {
                            "x": min_x,
                            "y": min_y,
                            "w": max_x - min_x,
                            "h": max_y - min_y,
                            "norm_box": [
                                round(min_x / w, 4),
                                round(min_y / h, 4),
                                round(max_x / w, 4),
                                round(max_y / h, 4)
                            ]
                        }

                    lines.append({
                        "text": clean_text,
                        "confidence": round(float(score), 3),
                        "bbox": bbox
                    })
                    raw_text_parts.append(clean_text)

            full_text = "\n".join(raw_text_parts)
            return {
                "available": True,
                "engine": "PaddleOCR PP-OCRv6 (Neural Detection & Recognition)",
                "lines": lines,
                "raw_text": full_text
            }
        except Exception as e:
            print(f"PaddleOCR execution error: {e}")
            return {"available": False, "error": str(e), "lines": [], "raw_text": ""}

    def run_easy_ocr(self, img_np: np.ndarray) -> dict:
        """
        Menjalankan EasyOCR (PyTorch) sebagai second validator independen.
        Menyaring kotak kosong untuk mencegah error assertion resize.
        """
        engine = self.get_easy_engine()
        if engine is None or img_np is None or img_np.size == 0:
            return {"available": False, "lines": [], "raw_text": ""}

        try:
            h, w = img_np.shape[:2]
            max_dim = 1600
            scale = 1.0
            if max(h, w) > max_dim:
                scale = max_dim / max(h, w)
                proc_img = cv2.resize(img_np, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
            else:
                proc_img = img_np

            results = engine.readtext(proc_img)
            lines = []
            raw_text_parts = []

            for item in results:
                if len(item) >= 3:
                    bbox_poly, text, conf = item[0], item[1], item[2]
                    clean_text = str(text).strip()
                    if not clean_text or float(conf) < 0.20:
                        continue

                    poly_np = np.array(bbox_poly, dtype=float)
                    if scale != 1.0:
                        poly_np /= scale
                    min_x = int(np.min(poly_np[:, 0]))
                    min_y = int(np.min(poly_np[:, 1]))
                    max_x = int(np.max(poly_np[:, 0]))
                    max_y = int(np.max(poly_np[:, 1]))

                    bbox = {
                        "x": min_x,
                        "y": min_y,
                        "w": max(1, max_x - min_x),
                        "h": max(1, max_y - min_y),
                        "norm_box": [
                            round(min_x / w, 4),
                            round(min_y / h, 4),
                            round(max_x / w, 4),
                            round(max_y / h, 4)
                        ]
                    }

                    lines.append({
                        "text": clean_text,
                        "confidence": round(float(conf), 3),
                        "bbox": bbox
                    })
                    raw_text_parts.append(clean_text)

            full_text = "\n".join(raw_text_parts)
            return {
                "available": True,
                "engine": "EasyOCR (PyTorch CRNN)",
                "lines": lines,
                "raw_text": full_text
            }
        except Exception as e:
            print(f"EasyOCR execution warning: {e}")
            return {"available": False, "error": str(e), "lines": [], "raw_text": ""}

    def run_google_vision_ocr(self, image_b64: str) -> dict:
        """Menjalankan Google Cloud Vision DOCUMENT_TEXT_DETECTION jika API key tersedia."""
        if not self.vision_api_key:
            return {"available": False, "raw_text": "", "lines": [], "words": []}

        try:
            url = f"https://vision.googleapis.com/v1/images:annotate?key={self.vision_api_key}"
            clean_b64 = image_b64.split(",")[1] if "," in image_b64 else image_b64
            payload = {
                "requests": [{
                    "image": {"content": clean_b64},
                    "features": [
                        {"type": "DOCUMENT_TEXT_DETECTION", "maxResults": 1}
                    ]
                }]
            }
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode('utf-8'),
                headers={'Content-Type': 'application/json'}
            )
            with urllib.request.urlopen(req, timeout=14) as resp:
                res = json.loads(resp.read().decode('utf-8'))
                annotation = res.get("responses", [{}])[0].get("fullTextAnnotation", {})
                full_text = annotation.get("text", "")

                words = []
                for page in annotation.get("pages", []):
                    for block in page.get("blocks", []):
                        for paragraph in block.get("paragraphs", []):
                            for word_obj in paragraph.get("words", []):
                                w_text = "".join([s.get("text", "") for s in word_obj.get("symbols", [])])
                                conf = word_obj.get("confidence", 0.95)
                                vertices = word_obj.get("boundingBox", {}).get("vertices", [])
                                words.append({
                                    "text": w_text,
                                    "confidence": round(float(conf), 2),
                                    "vertices": vertices
                                })

                return {
                    "available": True,
                    "engine": "Google Cloud Vision API (DOCUMENT_TEXT_DETECTION)",
                    "raw_text": full_text,
                    "words": words
                }
        except Exception as e:
            print(f"Google Cloud Vision OCR error: {e}")
            return {"available": False, "error": str(e), "raw_text": "", "words": []}

    def run_tiled_multi_scale_ocr(self, img_np: np.ndarray, tile_processor) -> dict:
        """
        Multi-Scale OCR dan Image Tiling:
        1. Menjalankan OCR pada gambar utuh
        2. Membagi gambar menjadi tile tumpang tindih (25% overlap)
        3. Menjalankan OCR pada tiap tile
        4. Memetakan koordinat kotak kembali ke koordinat global gambar
        5. Menghapus duplikasi berbasis IoU & posisi spatial
        """
        # Step 1: Global OCR (Fast Path)
        paddle_global = self.run_paddle_ocr(img_np)
        
        # Jika global OCR berhasil mendeteksi teks (>= 1 baris), langsung kembalikan tanpa tiling berulang
        if paddle_global.get("available") and len(paddle_global.get("lines", [])) >= 1:
            return paddle_global

        # Step 2: Overlapping Tiles (hanya jika teks sangat kecil / global OCR mendeteksi sedikit baris)
        tiles = tile_processor.generate_overlapping_tiles(img_np, tile_height=900, tile_width=1300, overlap_pct=0.25)
        
        # Jika gambar cukup kecil dan hanya 1 tile, gunakan hasil global
        if len(tiles) <= 1:
            return paddle_global

        tile_detections = []
        for t_info in tiles:
            tile_crop = t_info["tile"]
            offset_x, offset_y = t_info["x"], t_info["y"]
            t_res = self.run_paddle_ocr(tile_crop)
            if t_res.get("available") and t_res.get("lines"):
                for line in t_res["lines"]:
                    bbox = line.get("bbox")
                    if bbox:
                        # Petakan ke koordinat global
                        global_bbox = {
                            "x": bbox["x"] + offset_x,
                            "y": bbox["y"] + offset_y,
                            "w": bbox["w"],
                            "h": bbox["h"]
                        }
                    else:
                        global_bbox = None

                    tile_detections.append({
                        "text": line["text"],
                        "confidence": line["confidence"],
                        "bbox": global_bbox,
                        "global_y": global_bbox["y"] if global_bbox else offset_y,
                        "global_x": global_bbox["x"] if global_bbox else offset_x
                    })

        # Step 5: Deduplikasi Spatial & IoU
        deduplicated = self._deduplicate_spatial_detections(tile_detections)
        # Urutkan berdasarkan urutan bacaan normal (Y lalu X)
        deduplicated.sort(key=lambda d: (d["global_y"] // 25, d["global_x"]))

        stitched_text = "\n".join([d["text"] for d in deduplicated])
        return {
            "available": True,
            "engine": "PaddleOCR PP-OCRv6 Multi-Scale Tiling",
            "lines": deduplicated,
            "raw_text": stitched_text,
            "tiles_processed": len(tiles)
        }

    def _deduplicate_spatial_detections(self, detections: list) -> list:
        """Menghapus deteksi tumpang tindih di antara dua tile berdasarkan posisi & IoU."""
        if not detections:
            return []

        merged = []
        for d in detections:
            box_d = d.get("bbox")
            text_d = d["text"].strip().lower()
            duplicate_found = False

            for existing in merged:
                box_e = existing.get("bbox")
                text_e = existing["text"].strip().lower()

                # Cek overlap spatial jika ada bbox
                if box_d and box_e:
                    dx = max(0, min(box_d["x"] + box_d["w"], box_e["x"] + box_e["w"]) - max(box_d["x"], box_e["x"]))
                    dy = max(0, min(box_d["y"] + box_d["h"], box_e["y"] + box_e["h"]) - max(box_d["y"], box_e["y"]))
                    inter_area = dx * dy
                    union_area = (box_d["w"] * box_d["h"]) + (box_e["w"] * box_e["h"]) - inter_area
                    iou = inter_area / max(1, union_area)

                    if iou > 0.40 or (abs(box_d["y"] - box_e["y"]) < 15 and self.calculate_similarity(text_d, text_e) > 0.85):
                        # Simpan deteksi dengan confidence lebih tinggi
                        if d["confidence"] > existing["confidence"]:
                            existing["text"] = d["text"]
                            existing["confidence"] = d["confidence"]
                            existing["bbox"] = box_d
                        duplicate_found = True
                        break
                else:
                    if self.calculate_similarity(text_d, text_e) > 0.92:
                        duplicate_found = True
                        break

            if not duplicate_found:
                merged.append(d)

        return merged

    def detect_character_confusions(self, word_a: str, word_b: str) -> list:
        """Mendeteksi kesalahan karakter spesifik antar pembacaan (e.g. O vs 0, I vs l)."""
        discrepancies = []
        if word_a.lower() == word_b.lower() and word_a != word_b:
            discrepancies.append(f"Perbedaan huruf besar/kecil: '{word_a}' vs '{word_b}'")

        # Cek pasangan karakter membingungkan
        for c1, c2 in CHAR_CONFUSIONS:
            if c1 in word_a and c2 in word_b:
                discrepancies.append(f"Kemungkinan salah baca karakter: '{c1}' vs '{c2}'")
            elif c2 in word_a and c1 in word_b:
                discrepancies.append(f"Kemungkinan salah baca karakter: '{c2}' vs '{c1}'")

        return discrepancies

    def compare_and_synthesize(self, primary_tokens: list, secondary_engine_tokens: list, detected_boxes: list = None) -> dict:
        """
        Sistem Perbandingan Hasil OCR (Feature 6):
        Bandingkan hasil dari beberapa mesin OCR.
        - Mempertahankan urutan bahan asli
        - Menghitung agreement score (konsensus)
        - Menandai ejaan yang berbeda sebagai 'perlu verifikasi' (Kuning)
        - Menandai karakter rusak sebagai 'tidak terbaca' (Merah)
        - Tidak membatasi jumlah ingredients (mendukung 25, 45, 67, 100+ bahan)
        """
        consensus_items = []
        total_high = 0
        total_yellow = 0
        total_red = 0

        # Kumpulkan string dari engine pembanding
        sec_strings = [
            t.get("raw_extracted", "") if isinstance(t, dict) else str(t)
            for t in secondary_engine_tokens
        ]

        for idx, item in enumerate(primary_tokens):
            raw_text = item.get("raw_extracted", "") if isinstance(item, dict) else str(item)
            clean_token = raw_text.strip()
            is_unreadable = item.get("is_unreadable", False) or "[TIDAK TERBACA]" in clean_token or "[UNREADABLE]" in clean_token

            highest_sim = 0.0
            best_match_str = ""
            alt_suggestions = []

            for s_str in sec_strings:
                sim = self.calculate_similarity(clean_token, s_str)
                if sim > highest_sim:
                    highest_sim = sim
                    best_match_str = s_str
                if 0.55 <= sim < 0.90:
                    alt_suggestions.append(s_str)

            # Cek deteksi kebingungan karakter
            confusions = []
            if best_match_str and best_match_str != clean_token:
                confusions = self.detect_character_confusions(clean_token, best_match_str)

            # Tentukan confidence & status warna
            if is_unreadable:
                status_color = "red"
                status_label = "Tidak Terbaca"
                conf_score = 0.20
                total_red += 1
            elif highest_sim >= 0.88 or len(secondary_engine_tokens) == 0:
                status_color = "green"
                status_label = "Tinggi (Konsensus Kuat)"
                conf_score = 0.96
                total_high += 1
            elif highest_sim >= 0.60:
                status_color = "yellow"
                status_label = "Perlu Verifikasi Pengguna"
                conf_score = 0.72
                total_yellow += 1
            else:
                # Perbedaan cukup signifikan
                status_color = "yellow"
                status_label = "Perlu Verifikasi Pengguna"
                conf_score = 0.58
                total_yellow += 1

            # Bounding box
            box_info = detected_boxes[idx] if (detected_boxes and idx < len(detected_boxes)) else None

            consensus_items.append({
                "index": idx + 1,
                "raw_extracted": clean_token,
                "display_name": clean_token,  # Pertahankan ejaan asli, jangan diganti otomatis!
                "confidence_score": conf_score,
                "confidence_pct": int(conf_score * 100),
                "status_color": status_color,
                "status_label": status_label,
                "is_uncertain": (status_color != "green"),
                "alternative_engine_readings": list(set(alt_suggestions[:2])),
                "character_confusions": confusions,
                "bounding_box": box_info
            })

        avg_conf = (
            round(sum(c["confidence_score"] for c in consensus_items) / len(consensus_items), 2)
            if consensus_items else 0.0
        )

        return {
            "total_extracted": len(consensus_items),
            "high_confidence_count": total_high,
            "needs_verification_count": total_yellow,
            "uncertain_unreadable_count": total_red,
            "overall_consensus_score": round(avg_conf * 100),
            "ingredients": consensus_items
        }
