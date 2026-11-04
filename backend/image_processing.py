"""
SkinWise AI - Advanced OpenCV Image Processing Engine
Pra-pemrosesan gambar adaptif berbasis kondisi (Condition-Aware Preprocessing):
- Quality Assessment: Laplacian Blur, Brightness, Contrast, Skew Angle
- Condition-aware filter selection: Menghindari filter berlebihan yang menghapus titik/koma/karakter tipis
- Deskew & Auto-Rotation (Hough & MinAreaRect)
- Uneven Lighting & Shadow Removal via Morphological Division Normalization
- CLAHE Contrast Enhancement
- Bilateral Edge-Preserving Denoising & Unsharp Masking
- Multi-Scale Image Tiling: Memotong area teks panjang menjadi tile dengan overlap terkalibrasi
- Penyimpanan terpisah untuk gambar asli dan seluruh varian pra-pemrosesan
"""

import cv2
import numpy as np
import base64
import os
import io
from PIL import Image

class AdvancedImageProcessor:
    def __init__(self):
        pass

    def decode_image(self, image_bytes_or_b64) -> np.ndarray:
        """Mengonversi input bytes atau Base64 menjadi array NumPy BGR OpenCV."""
        if isinstance(image_bytes_or_b64, str):
            if "," in image_bytes_or_b64:
                image_bytes_or_b64 = image_bytes_or_b64.split(",")[1]
            image_bytes = base64.b64decode(image_bytes_or_b64)
        else:
            image_bytes = image_bytes_or_b64

        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        return img

    def encode_image_to_b64(self, img_np: np.ndarray, ext: str = ".jpg") -> str:
        """Mengonversi array NumPy OpenCV kembali ke string Base64 data URI."""
        if img_np is None or img_np.size == 0:
            return ""
        success, buffer = cv2.imencode(ext, img_np, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
        if not success:
            return ""
        b64_str = base64.b64encode(buffer).decode("utf-8")
        mime = "image/png" if ext == ".png" else "image/jpeg"
        return f"data:{mime};base64,{b64_str}"

    def assess_image_quality(self, img: np.ndarray) -> dict:
        """
        Mengevaluasi kualitas gambar kemasan secara obyektif:
        - Variansi Laplacian untuk ketajaman (blur score)
        - Mean brightness dan kontras deviasi standar
        - Estimasi sudut kemiringan (skew angle)
        """
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        h, w = gray.shape[:2]

        # 1. Blur Score (Laplacian Variance)
        laplacian_var = float(cv2.Laplacian(gray, cv2.CV_64F).var())
        is_blurry = laplacian_var < 65.0

        # 2. Brightness & Contrast
        mean_brightness = float(np.mean(gray))
        std_contrast = float(np.std(gray))
        is_dark = mean_brightness < 75.0
        is_overexposed = mean_brightness > 220.0
        is_low_contrast = std_contrast < 38.0

        # 3. Estimasi Kemiringan (Skew Angle)
        skew_angle = self.detect_skew_angle(gray)

        guidance = []
        if is_blurry:
            guidance.append("Kamera terdeteksi buram. Posisikan stabil dan gunakan pencahayaan cukup.")
        if is_dark:
            guidance.append("Pencahayaan redup. Sistem mencerahkan latar secara adaptif.")
        if is_overexposed:
            guidance.append("Silau pantulan cahaya terdeteksi. Hindari lampu langsung ke botol.")
        if abs(skew_angle) > 2.0:
            guidance.append(f"Kemiringan terdeteksi {skew_angle:.1f}°. Sistem mengoreksi rotasi secara otomatis.")
        if not guidance:
            guidance.append("Kualitas gambar optimal untuk pembacaan teks presisi.")

        quality_level = "Good"
        if is_blurry or is_dark or is_overexposed or is_low_contrast:
            quality_level = "Moderate" if not is_blurry else "Poor"

        return {
            "width": w,
            "height": h,
            "laplacian_variance": round(laplacian_var, 2),
            "is_blurry": bool(is_blurry),
            "mean_brightness": round(mean_brightness, 2),
            "contrast_std": round(std_contrast, 2),
            "is_dark": bool(is_dark),
            "is_overexposed": bool(is_overexposed),
            "is_low_contrast": bool(is_low_contrast),
            "skew_angle": round(float(skew_angle), 2),
            "quality_level": quality_level,
            "guidance_instructions": guidance
        }

    def detect_skew_angle(self, gray: np.ndarray) -> float:
        """Mendeteksi sudut kemiringan teks dengan kontur baris horizontal."""
        try:
            thresh = cv2.adaptiveThreshold(
                gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, 21, 5
            )
            kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (25, 3))
            dilated = cv2.dilate(thresh, kernel, iterations=2)
            contours, _ = cv2.findContours(dilated, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
            
            angles = []
            for c in contours:
                if cv2.contourArea(c) > 400:
                    min_rect = cv2.minAreaRect(c)
                    angle = min_rect[-1]
                    if angle < -45:
                        angle = -(90 + angle)
                    else:
                        angle = -angle
                    if abs(angle) < 35:
                        angles.append(angle)
            if angles:
                return float(np.median(angles))
        except Exception:
            pass
        return 0.0

    def correct_skew(self, img: np.ndarray, angle: float) -> np.ndarray:
        """Memutar gambar untuk mengoreksi kemiringan (deskew)."""
        if abs(angle) < 0.5:
            return img
        (h, w) = img.shape[:2]
        center = (w // 2, h // 2)
        M = cv2.getRotationMatrix2D(center, angle, 1.0)
        rotated = cv2.warpAffine(
            img, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE
        )
        return rotated

    def remove_shadows_and_uneven_lighting(self, gray: np.ndarray) -> np.ndarray:
        """
        Menghilangkan bayangan dan pencahayaan tidak merata menggunakan
        Background Estimation via Morphological Closing & Division Normalization.
        """
        # Morphological Closing dengan kernel besar untuk mengekstrak background
        kernel_size = max(25, int(min(gray.shape) * 0.04))
        if kernel_size % 2 == 0:
            kernel_size += 1
        kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (kernel_size, kernel_size))
        bg_illumination = cv2.morphologyEx(gray, cv2.MORPH_CLOSE, kernel)
        bg_illumination = cv2.GaussianBlur(bg_illumination, (21, 21), 0)
        
        # Pembagian normalisasi untuk meratakan intensitas background
        normalized = cv2.divide(gray, bg_illumination, scale=255)
        return normalized

    def apply_clahe(self, gray: np.ndarray, clip_limit: float = 2.4, grid_size: int = 8) -> np.ndarray:
        """Meningkatkan kontras lokal teks halus menggunakan CLAHE."""
        clahe = cv2.createCLAHE(clipLimit=clip_limit, tileGridSize=(grid_size, grid_size))
        return clahe.apply(gray)

    def unsharp_mask(self, img: np.ndarray, sigma: float = 0.8, strength: float = 1.3) -> np.ndarray:
        """Mempertajam detail tepi tulisan kecil tanpa merusak tanda baca halus (koma, titik, tanda hubung)."""
        blurred = cv2.GaussianBlur(img, (0, 0), sigma)
        sharpened = cv2.addWeighted(img, 1.0 + strength, blurred, -strength, 0)
        return sharpened

    def upscale_super_resolution(self, img: np.ndarray, scale_factor: float = 1.8) -> np.ndarray:
        """
        Upscaling resolusi tinggi menggunakan interpolasi Lanczos-4
        dikombinasikan dengan unsharp masking tepi halus.
        """
        h, w = img.shape[:2]
        new_w, new_h = int(w * scale_factor), int(h * scale_factor)
        upscaled = cv2.resize(img, (new_w, new_h), interpolation=cv2.INTER_LANCZOS4)
        return self.unsharp_mask(upscaled, sigma=0.7, strength=1.1)

    def generate_overlapping_tiles(self, img: np.ndarray, tile_height: int = 800, tile_width: int = 1200, overlap_pct: float = 0.25) -> list:
        """
        Multi-Scale OCR Image Tiling:
        Membagi gambar/region menjadi beberapa potongan kecil yang saling tumpang tindih (overlap).
        Menghindari tulisan terpotong di batas potongan gambar.
        Mengembalikan list potongan beserta koordinat offset global:
        [{'tile': np.ndarray, 'x': int, 'y': int, 'w': int, 'h': int, 'tile_id': int}]
        """
        h, w = img.shape[:2]

        # Jika gambar cukup kecil, tidak perlu tiling
        if h <= tile_height * 1.25 and w <= tile_width * 1.25:
            return [{
                "tile_id": 0,
                "tile": img,
                "x": 0,
                "y": 0,
                "w": w,
                "h": h,
                "is_full": True
            }]

        step_y = int(tile_height * (1.0 - overlap_pct))
        step_x = int(tile_width * (1.0 - overlap_pct))

        tiles = []
        tile_id = 0

        y = 0
        while y < h:
            y_end = min(y + tile_height, h)
            actual_th = y_end - y

            x = 0
            while x < w:
                x_end = min(x + tile_width, w)
                actual_tw = x_end - x

                tile_crop = img[y:y_end, x:x_end]
                tiles.append({
                    "tile_id": tile_id,
                    "tile": tile_crop,
                    "x": x,
                    "y": y,
                    "w": actual_tw,
                    "h": actual_th,
                    "is_full": False
                })
                tile_id += 1

                if x_end >= w:
                    break
                x += step_x

            if y_end >= h:
                break
            y += step_y

        return tiles

    def process_advanced_pipeline(self, image_bytes_or_b64) -> dict:
        """
        Pipeline Pra-Pemrosesan Lengkap Berstandar Klinis:
        1. Decode & Nilai Kualitas
        2. Koreksi Kemiringan (Deskew)
        3. Normalisasi Bayangan (Morphological Division)
        4. Denoising Bilateral Adaptif
        5. Peningkatan Kontras CLAHE
        6. Sharpening & Super-Resolution bila teks halus
        7. Pembuatan Varian Gambar untuk Multi-Engine Consensus
        """
        original_bgr = self.decode_image(image_bytes_or_b64)
        if original_bgr is None:
            raise ValueError("Gagal membaca atau mendekode data gambar!")

        quality_report = self.assess_image_quality(original_bgr)
        angle = quality_report["skew_angle"]

        # 1. Deskew
        deskewed_bgr = self.correct_skew(original_bgr, angle)
        gray = cv2.cvtColor(deskewed_bgr, cv2.COLOR_BGR2GRAY)
        h, w = gray.shape[:2]

        # 2. Pilihan Filter Adaptif Sesuai Kondisi
        # Jika ada bayangan atau pencahayaan tidak merata, normalisasi background
        if quality_report["is_dark"] or quality_report["is_low_contrast"]:
            even_gray = self.remove_shadows_and_uneven_lighting(gray)
        else:
            even_gray = gray

        # 3. Bilateral Filter: Haluskan noise tanpa mengaburkan tepi huruf/tanda baca
        denoised = cv2.bilateralFilter(even_gray, 5, 45, 45)

        # 4. CLAHE Contrast Enhancement
        clahe_enhanced = self.apply_clahe(denoised, clip_limit=2.2, grid_size=8)

        # 5. Super-Resolution Upscaling jika dimensi gambar kecil
        needs_upscaling = (w < 1400 or h < 1400)
        if needs_upscaling:
            sharpened_gray = self.upscale_super_resolution(clahe_enhanced, scale_factor=1.75)
        else:
            sharpened_gray = self.unsharp_mask(clahe_enhanced, sigma=0.75, strength=1.25)

        # 6. Adaptive Thresholding Variant (untuk evaluasi binarisasi)
        adaptive_binary = cv2.adaptiveThreshold(
            clahe_enhanced, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 17, 4
        )

        # Encode Varian ke Base64
        original_b64 = self.encode_image_to_b64(deskewed_bgr)
        enhanced_b64 = self.encode_image_to_b64(sharpened_gray)
        binary_b64 = self.encode_image_to_b64(adaptive_binary)

        return {
            "status": "success",
            "quality_report": quality_report,
            "dimensions": {"width": w, "height": h, "upscaled": needs_upscaling},
            "image_variants": {
                "original_deskewed": original_b64,
                "enhanced_clahe_sharpened": enhanced_b64,
                "adaptive_binary": binary_b64
            }
        }
