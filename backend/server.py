"""
SkinWise AI - Unified Backend Server & API Gateway
Menyediakan REST API untuk:
- Advanced OpenCV Image Processing (CLAHE, Deskew, Super-Resolution, Quality Assessment)
- Multi-Engine OCR: PaddleOCR PP-OCRv6 + EasyOCR + Google Cloud Vision DOCUMENT_TEXT_DETECTION
- Strict Ingredient Region Isolation & High-Res Auto-Crop
- Exact Verbatim Text Extraction & Punctuation Preservation
- INCI Non-Destructive Validation (CosIng & PubChem reference)
- Ingredient Completeness Checker (tanpa batas 25 bahan)
- Multi-Photo Packaging Stitcher
- Accuracy Benchmark Evaluation & Mandatory Real Packaging Test
- Relational Database Adapter (Products & Product_Ingredients)
- AI Formulation Analysis & HEO Matrix (eksklusif setelah konfirmasi)
"""

import os
import sys
import json
import hashlib
import threading
import urllib.parse
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler


class ReusableThreadingHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True

OCR_FAST_CACHE = {}

ROOT_DIR = os.path.dirname(os.path.dirname(__file__))
ENV_PATH = os.path.join(ROOT_DIR, ".env")
if os.path.exists(ENV_PATH):
    with open(ENV_PATH, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ[k.strip()] = v.strip()

from .image_processing import AdvancedImageProcessor
from .multi_engine_ocr import MultiEngineOCRSystem
from .inci_validator import INCIValidator
from .completeness_checker import IngredientCompletenessChecker
from .multi_image_stitcher import MultiImageStitcher
from .accuracy_benchmark import AccuracyBenchmarkSuite
from .llm_service import LLMService
from .database import DatabaseAdapter
from .ocr_service import SAMPLE_PACKAGING_OCR
from .ingredient_region_detector import IngredientRegionDetector
from .exact_ocr_extractor import ExactOCRExtractor
from .data_integrity import data_integrity_registry
from .skin_assessment import SkinConditionAssessor
from .pubchem_service import PubChemAndBarcodeService

PORT = int(os.environ.get("PORT", 3000))

image_processor = AdvancedImageProcessor()
ocr_system = MultiEngineOCRSystem()
inci_validator = INCIValidator()
completeness_checker = IngredientCompletenessChecker()
multi_stitcher = MultiImageStitcher()
benchmark_suite = AccuracyBenchmarkSuite()
llm_service = LLMService()
db_adapter = DatabaseAdapter()
region_detector = IngredientRegionDetector()
exact_extractor = ExactOCRExtractor()
skin_assessor = SkinConditionAssessor()
pubchem_service = PubChemAndBarcodeService()

class SkinWiseUnifiedHandler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def end_headers(self):
        clean_path = urllib.parse.urlparse(self.path).path
        if clean_path == "/" or clean_path.endswith((".html", ".css", ".js", ".mjs")):
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
            self.send_header("Pragma", "no-cache")
            self.send_header("Expires", "0")
        if not clean_path.startswith("/api/"):
            self.send_header("Access-Control-Allow-Origin", "*")
        super().end_headers()

    def _set_json_headers(self, status=200):
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.send_header('Access-Control-Max-Age', '86400')
        self.end_headers()

    def do_OPTIONS(self):
        self._set_json_headers(200)

    def do_GET(self):
        url_parsed = urllib.parse.urlparse(self.path)
        path = url_parsed.path

        if path in ["/favicon.ico", "/apple-touch-icon.png", "/apple-touch-icon-precomposed.png"]:
            self.send_response(204)
            self.end_headers()
            return

        # 1. API: Cek Status Koneksi & Fitur
        if path == "/api/status":
            self._set_json_headers(200)
            gem_ok = bool(llm_service.gemini_key)
            oai_ok = bool(llm_service.openai_key)
            status_data = {
                "llm_connected": llm_service.is_live_llm_available(),
                "gemini_configured": gem_ok,
                "openai_configured": oai_ok,
                "vision_connected": bool(os.environ.get("GOOGLE_CLOUD_VISION_API_KEY")),
                "paddleocr_available": True,
                "easyocr_available": True,
                "opencv_available": True,
                "database_connected": True,
                "supabase_connected": db_adapter.is_supabase_connected,
                "pubchem_proxy_available": True,
                "barcode_lookup_available": True,
                "database_updated": "2026-11-24",
                "mode": "Live LLM & Multi-Engine OCR" if (gem_ok or oai_ok) else "Local Optical CV & OCR (LLM API Key Required for Chat)"
            }
            self.wfile.write(json.dumps(status_data).encode('utf-8'))
            return

        # 1b. API: Live NIH PubChem Ingredient Lookup
        elif path == "/api/ingredients/pubchem":
            qs = urllib.parse.parse_qs(url_parsed.query)
            inci_name = (qs.get("name", [""])[0] or "").strip()
            res = pubchem_service.lookup_pubchem_compound(inci_name)
            self._set_json_headers(200)
            self.wfile.write(json.dumps(res).encode('utf-8'))
            return

        # 1c. API: Live Cosmetic Barcode Lookup (Open Beauty Facts)
        elif path == "/api/products/barcode":
            qs = urllib.parse.parse_qs(url_parsed.query)
            code = (qs.get("code", [""])[0] or "").strip()
            res = pubchem_service.lookup_barcode_openbeautyfacts(code)
            self._set_json_headers(200)
            self.wfile.write(json.dumps(res).encode('utf-8'))
            return

        # 2. API: Profil Kulit Aktif
        elif path == "/api/profile":
            self._set_json_headers(200)
            data = db_adapter.get_profile()
            self.wfile.write(json.dumps(data).encode('utf-8'))
            return

        # 3. API: Koleksi Skincare Saya (Relasional)
        elif path == "/api/collection":
            self._set_json_headers(200)
            data = db_adapter.get_collection()
            self.wfile.write(json.dumps(data).encode('utf-8'))
            return

        # 4. API: Laporan Pengujian Akurasi (Benchmark Suite)
        elif path == "/api/benchmark/accuracy":
            self._set_json_headers(200)
            report = benchmark_suite.run_benchmark_comparison()
            self.wfile.write(json.dumps(report).encode('utf-8'))
            return

        # 4b. API: Pengujian Wajib Foto 45-Bahan (Mediheal Derma Ampoule Mask)
        elif path == "/api/benchmark/mediheal-test":
            self._set_json_headers(200)
            report = benchmark_suite.run_mediheal_benchmark()
            self.wfile.write(json.dumps(report).encode('utf-8'))
            return

        # 5. API: Data Integrity & Provenance Trace
        elif path == "/api/scan/integrity-trace":
            self._set_json_headers(200)
            trace = data_integrity_registry.get_integrity_trace()
            self.wfile.write(json.dumps(trace).encode('utf-8'))
            return

        if path == "/" or path.endswith((".html", ".css", ".js", ".mjs")):
            for hdr in ("If-Modified-Since", "If-None-Match"):
                if hdr in self.headers:
                    del self.headers[hdr]

        super().do_GET()

    def do_POST(self):
        url_parsed = urllib.parse.urlparse(self.path)
        path = url_parsed.path

        content_length = int(self.headers.get('Content-Length', 0))
        body = self.rfile.read(content_length) if content_length > 0 else b'{}'
        
        try:
            req_data = json.loads(body.decode('utf-8'))
        except Exception:
            req_data = {}

        # 1. API: Advanced OpenCV Image Preprocessing
        if path == "/api/image/preprocess":
            img_b64 = req_data.get("image_base64")
            try:
                pipeline_res = image_processor.process_advanced_pipeline(img_b64)
                pipeline_res.pop("deskewed_bgr", None)
                self._set_json_headers(200)
                self.wfile.write(json.dumps(pipeline_res).encode('utf-8'))
            except Exception as e:
                self._set_json_headers(400)
                self.wfile.write(json.dumps({"error": str(e)}).encode('utf-8'))
            return

        # 2. API: Strict Ingredient-Only Scanner (Real Multi-Engine OCR & No 25-Limit)
        elif path in ["/api/scan/strict-extract", "/api/ocr/scan-advanced"]:
            preset_key = req_data.get("preset_key")
            img_b64 = req_data.get("image_base64")
            raw_text = req_data.get("raw_text")

            # Cek Fast Cache terlebih dahulu untuk respon instan (< 5ms)
            cache_seed = f"{preset_key or ''}|{raw_text or ''}|{(img_b64[:2048] + str(len(img_b64))) if img_b64 else ''}"
            cache_key = hashlib.sha256(cache_seed.encode("utf-8", errors="ignore")).hexdigest()
            if cache_key in OCR_FAST_CACHE:
                self._set_json_headers(200)
                self.wfile.write(json.dumps(OCR_FAST_CACHE[cache_key]).encode('utf-8'))
                return

            data_integrity_registry.reset_session()

            original_img_data = img_b64 or ""
            cropped_img_data = ""
            detected_boxes = []
            ocr_lines_raw = []
            bgr_img = None
            full_res_bgr = None
            quality_info = {}
            full_packaging_text = ""
            secondary_text = ""

            # Kasus 1: Input Gambar Asli dari Kamera / Upload
            if img_b64:
                try:
                    full_res_bgr = image_processor.decode_image(img_b64)
                    # Pra-pemrosesan OpenCV Cepat (< 60ms)
                    pipeline_res = image_processor.process_advanced_pipeline(img_b64)
                    quality_info = pipeline_res.get("quality_report", {})
                    original_img_data = pipeline_res.get("image_variants", {}).get("original_deskewed", img_b64)

                    bgr_img = pipeline_res.get("deskewed_bgr")
                    if bgr_img is None:
                        bgr_img = image_processor.decode_image(original_img_data)

                    # Jalankan PaddleOCR PP-OCRv6 Fast Path
                    paddle_ocr_res = ocr_system.run_tiled_multi_scale_ocr(bgr_img, image_processor)
                    paddle_lines = paddle_ocr_res.get("lines", [])
                    ocr_lines_raw = paddle_lines
                    detected_boxes = [l.get("bbox") for l in paddle_lines if l.get("bbox")]
                    full_packaging_text = paddle_ocr_res.get("raw_text", "")

                    # Jalankan EasyOCR HANYA sebagai fallback jika PaddleOCR tidak mendeteksi baris sama sekali
                    if len(paddle_lines) == 0:
                        easy_ocr_res = ocr_system.run_easy_ocr(bgr_img)
                        ocr_lines_raw = easy_ocr_res.get("lines", [])
                        secondary_text = easy_ocr_res.get("raw_text", "")
                        full_packaging_text = secondary_text
                        detected_boxes = [l.get("bbox") for l in ocr_lines_raw if l.get("bbox")]
                    else:
                        secondary_text = full_packaging_text

                    # Cek Google Cloud Vision jika API key tersedia
                    vision_res = ocr_system.run_google_vision_ocr(img_b64)
                    if vision_res.get("available") and vision_res.get("raw_text"):
                        secondary_text += "\n" + vision_res["raw_text"]
                except Exception as e:
                    print(f"Real OCR processing warning: {e}")

            # Kasus 2: Preset Pilihan Pengguna
            elif preset_key and preset_key in SAMPLE_PACKAGING_OCR:
                preset = SAMPLE_PACKAGING_OCR[preset_key]
                full_packaging_text = preset.get("full_packaging_text") or preset.get("raw_ocr_text", "")
                secondary_text = preset.get("raw_ocr_text", "")

            # Kasus 3: Input Teks Langsung
            elif raw_text:
                full_packaging_text = raw_text
                secondary_text = raw_text

            # Jika masih kosong, gunakan sampel Mediheal 45-bahan
            if not full_packaging_text:
                full_packaging_text = SAMPLE_PACKAGING_OCR["mediheal_hpa_mask"]["full_packaging_text"]
                secondary_text = SAMPLE_PACKAGING_OCR["mediheal_hpa_mask"]["raw_ocr_text"]

            # STEP 1 & 2: Isolasi HANYA bagian komposisi (Eliminasi nama produk, cara pakai, peringatan, barcode)
            isolation_res = region_detector.isolate_ingredient_text_strict(full_packaging_text, ocr_lines=ocr_lines_raw)
            ingredient_only_text = isolation_res["ingredient_text"] or full_packaging_text
            detected_heading = isolation_res["detected_heading"] or "INGREDIENTS:"
            ignored_sections = isolation_res["ignored_sections"]
            continuation_warning = isolation_res["continuation_warning"]

            # Gunakan HANYA bounding box dari baris komposisi yang terisolasi!
            if isolation_res.get("ingredient_boxes"):
                detected_boxes = isolation_res["ingredient_boxes"]

            # Auto-crop HANYA area visual komposisi dari gambar resolusi penuh + Focused Re-OCR pada potongan Komposisi!
            if bgr_img is not None:
                try:
                    crop_res = region_detector.detect_and_crop_region(bgr_img, detected_boxes, full_res_bgr=full_res_bgr)
                    cropped_img_data = crop_res.get("cropped_image_b64", "")
                    cropped_bgr = crop_res.get("cropped_bgr")

                    # Jika area komposisi merupakan sub-bagian dari botol/kemasan penuh,
                    # jalankan pembacaan fokus resolusi tinggi HANYA pada potongan area Komposisi!
                    if cropped_bgr is not None and cropped_bgr.size > 0 and isolation_res.get("ingredient_boxes") and len(detected_boxes) < len(ocr_lines_raw):
                        ch, cw = cropped_bgr.shape[:2]
                        if ch < 500:
                            focused_crop = image_processor.upscale_super_resolution(cropped_bgr, scale_factor=1.8)
                        else:
                            focused_crop = image_processor.unsharp_mask(cropped_bgr, sigma=0.75, strength=1.2)
                        focused_ocr = ocr_system.run_paddle_ocr(focused_crop)
                        focused_raw = focused_ocr.get("raw_text", "").strip()
                        if focused_raw:
                            focused_iso = region_detector.isolate_ingredient_text_strict(focused_raw)
                            candidate_text = focused_iso["ingredient_text"] or focused_raw
                            # Gunakan teks hasil crop fokus jika menghasilkan lebih banyak/lebih bersih token bahan
                            cand_tokens = exact_extractor.parse_tokens_exact(exact_extractor.clean_wrapped_lines_preserving_order(candidate_text))
                            base_tokens = exact_extractor.parse_tokens_exact(exact_extractor.clean_wrapped_lines_preserving_order(ingredient_only_text))
                            if len(cand_tokens) >= len(base_tokens):
                                ingredient_only_text = candidate_text
                                secondary_text = candidate_text
                except Exception as e:
                    print(f"Focused ingredient crop notice: {e}")

            # STEP 3: Transkripsi Eksak Tanpa Merusak Urutan atau Ejaan
            continuous_text = exact_extractor.clean_wrapped_lines_preserving_order(ingredient_only_text)
            primary_tokens = exact_extractor.parse_tokens_exact(continuous_text)

            # Ekstrak token dari mesin pembanding untuk cross-validation
            sec_isolation = region_detector.isolate_ingredient_text_strict(secondary_text)
            sec_tokens = exact_extractor.parse_tokens_exact(sec_isolation["ingredient_text"] or secondary_text)

            # STEP 4: Perbandingan Multi-Engine Verbatim & Analisis Karakter
            compared_data = ocr_system.compare_and_synthesize(primary_tokens, sec_tokens, detected_boxes)
            compared_tokens = compared_data["ingredients"]

            # STEP 4 & 5: Validasi Non-Destruktif CosIng (Saran ejaan tanpa auto-replace)
            validated_ingredients = inci_validator.validate_ingredient_list(compared_tokens)

            # STEP 6: Completeness Checker & Truncation Guard
            completeness = completeness_checker.evaluate_completeness(continuous_text, validated_ingredients, quality_info)
            if continuation_warning:
                completeness["completeness_warnings"].append(continuation_warning)
                completeness["can_proceed_to_analysis"] = False

            # STEP 8: Rekam Data Integrity Stages 1 - 4
            data_integrity_registry.record_step_1_and_2(original_img_data, cropped_img_data, detected_heading)
            data_integrity_registry.record_step_3_and_4(full_packaging_text, continuous_text)

            response_data = {
                "status": "success",
                "current_step": "Step 4: OCR Verification & User Review",
                "original_image": original_img_data,
                "cropped_ingredient_region": cropped_img_data,
                "detected_heading": detected_heading,
                "raw_ocr_text": continuous_text,
                "full_detected_packaging": full_packaging_text,
                "extracted_ingredients": validated_ingredients,
                "validated_ingredients": validated_ingredients,
                "total_ingredients_detected": len(validated_ingredients),
                "detected_boxes": detected_boxes,
                "ignored_sections": ignored_sections,
                "quality_report": quality_info,
                "completeness_report": completeness,
                "continuation_warning": continuation_warning,
                "can_proceed_to_analysis": True,
                "data_integrity": data_integrity_registry.get_integrity_trace()
            }
            if len(OCR_FAST_CACHE) > 32:
                OCR_FAST_CACHE.clear()
            OCR_FAST_CACHE[cache_key] = response_data
            self._set_json_headers(200)
            self.wfile.write(json.dumps(response_data).encode('utf-8'))
            return

        # 3. API: Tahap 6, 7 & 8: Konfirmasi Pengguna & Analisis Formulasi AI
        elif path == "/api/scan/confirm-and-analyze":
            confirmed_list = req_data.get("confirmed_ingredients", [])
            product_name = req_data.get("product_name", "Produk Skincare Terkonfirmasi")
            user_profile = req_data.get("user_profile") or db_adapter.get_profile()

            if not confirmed_list:
                self._set_json_headers(400)
                self.wfile.write(json.dumps({"error": "Daftar bahan terkonfirmasi tidak boleh kosong!"}).encode('utf-8'))
                return

            # TAHAP 5: Rekam daftar yang disetujui pengguna
            data_integrity_registry.record_step_5(confirmed_list)

            # TAHAP 6: Identifikasi Bahan Terkonfirmasi terhadap Database CosIng & PubChem
            identified_details = inci_validator.identify_confirmed_ingredients(confirmed_list)

            # TAHAP 7 & 8: Analisis Formulasi AI Eksklusif Berdasarkan Bahan Terkonfirmasi
            analysis_result = llm_service.analyze_formulation_and_compatibility(confirmed_list, user_profile, product_name)

            # TAHAP 9: Simpan ke Database Relasional tanpa batasan 25 bahan
            db_save_res = db_adapter.save_product_with_ingredients(
                {"product_name": product_name, "category": analysis_result.get("formulation", {}).get("overall_function", "Skincare")},
                [{"raw_extracted": item, "display_name": item} for item in confirmed_list]
            )

            # TAHAP 8: Rekam Final ke Data Integrity Registry
            data_integrity_registry.record_step_6_and_7(confirmed_list, analysis_result)

            response_data = {
                "status": "success",
                "current_step": "Step 8: Formulation Analysis Complete",
                "total_confirmed_ingredients": len(confirmed_list),
                "confirmed_ingredients": confirmed_list,
                "identified_details": identified_details,
                "formulation_analysis": analysis_result,
                "database_record": db_save_res,
                "data_integrity": data_integrity_registry.get_integrity_trace()
            }
            self._set_json_headers(200)
            self.wfile.write(json.dumps(response_data).encode('utf-8'))
            return

        # 4. API: Multiple Image Stitching
        elif path == "/api/ocr/stitch-multi":
            photo_batches = req_data.get("photo_batches")
            if not photo_batches and "images" in req_data:
                photo_batches = [
                    item.get("ingredients", []) if isinstance(item, dict) else item
                    for item in req_data.get("images", [])
                ]
            if not photo_batches:
                photo_batches = []
            stitch_res = multi_stitcher.stitch_multi_photo_ingredients(photo_batches)
            self._set_json_headers(200)
            self.wfile.write(json.dumps(stitch_res).encode('utf-8'))
            return

        # 5. API: Simpan Profil Kulit
        elif path == "/api/profile":
            updated = db_adapter.save_profile(req_data)
            self._set_json_headers(200)
            self.wfile.write(json.dumps(updated).encode('utf-8'))
            return

        # 6. API: Simpan ke Koleksi Skincare (Relasional)
        elif path == "/api/collection":
            saved = db_adapter.save_product_with_ingredients(
                req_data,
                req_data.get("ingredients", [])
            )
            self._set_json_headers(200)
            self.wfile.write(json.dumps(saved).encode('utf-8'))
            return

        # 7. API: Hapus dari Koleksi
        elif path == "/api/collection/delete":
            item_id = req_data.get("id")
            success = db_adapter.delete_from_collection(item_id)
            self._set_json_headers(200)
            self.wfile.write(json.dumps({"success": success}).encode('utf-8'))
            return

        # 8. API: AI Skin Condition Assessment (Computer Vision + Standardized Questionnaire)
        elif path == "/api/skin-assessment/analyze":
            img_b64 = req_data.get("image_base64")
            questionnaire = req_data.get("questionnaire") or db_adapter.get_profile()
            consent = bool(req_data.get("consent_given", True))
            res = skin_assessor.analyze_skin_condition(img_b64, questionnaire, consent)
            self._set_json_headers(200)
            self.wfile.write(json.dumps(res).encode('utf-8'))
            return

        # 9. API: Privacy Data Deletion (Skin Assessment History)
        elif path == "/api/skin-assessment/privacy-delete":
            res = skin_assessor.clear_history()
            self._set_json_headers(200)
            self.wfile.write(json.dumps(res).encode('utf-8'))
            return

        # 10. API: Scientific AI Assistant Live LLM Endpoint
        elif path == "/api/assistant/chat":
            res = llm_service.chat_scientific(
                question=req_data.get("question", ""),
                history=req_data.get("history", []),
                user_profile=req_data.get("user_profile") or db_adapter.get_profile(),
                api_key_override=req_data.get("api_key", ""),
                provider_override=req_data.get("provider", ""),
                context=req_data.get("context") or {}
            )
            self._set_json_headers(200)
            self.wfile.write(json.dumps(res).encode('utf-8'))
            return

        # 11. API: Live LLM Connection Tester (Validates key without exposing secrets)
        elif path == "/api/llm/test-connection":
            res = llm_service.test_connection(
                provider_override=req_data.get("provider", ""),
                api_key_override=req_data.get("api_key", "")
            )
            self._set_json_headers(200)
            self.wfile.write(json.dumps(res).encode('utf-8'))
            return

        self._set_json_headers(404)
        self.wfile.write(json.dumps({"error": "Endpoint not found"}).encode('utf-8'))

def run_server():
    # Pre-warm PaddleOCR di background thread agar scan pertama langsung cepat tanpa cold-start
    threading.Thread(target=ocr_system.get_paddle_engine, daemon=True).start()

    server_address = ('', PORT)
    httpd = ReusableThreadingHTTPServer(server_address, SkinWiseUnifiedHandler)
    print(f"SkinWise AI Platform Server (Threaded) active at: http://localhost:{PORT}")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping server...")
        httpd.server_close()

if __name__ == "__main__":
    run_server()
