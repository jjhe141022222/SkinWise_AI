"""
SkinWise AI - Advanced Image Processing Engine (OpenCV & NumPy)
Melakukan pra-pemrosesan gambar berstandar industri sebelum proses OCR:
- Automatic Image Enhancement & Quality Assessment (Laplacian Blur & Brightness)
- Super-Resolution / Bicubic-Lanczos4 2x/4x Upscaling & High-Pass Unsharp Masking
- Bilateral Filtering & Denoising
- Shadow & Uneven Lighting Correction via Morphological Division
- CLAHE (Contrast Limited Adaptive Histogram Equalization)
- Deskew & Automatic Rotation Correction (MinAreaRect & Hough Text Orientation)
- Adaptive Gaussian & Otsu Binarization
- Automatic Text Region Detection (Morphological Gradient & Contours)
- Multi-pipeline variant generation for Multi-Engine OCR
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
            # Jika mengandung header data URI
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
        success, buffer = cv2.imencode(ext, img_np, [int(cv2.IMWRITE_JPEG_QUALITY), 92])
        if not success:
            return ""
        b64_str = base64.b64encode(buffer).decode("utf-8")
        return f"data:image/jpeg;base64,{b64_str}"

    def assess_image_quality(self, img: np.ndarray) -> dict:
        """
        Mengevaluasi kualitas gambar kemasan:
        - Blur score (Variansi Laplacian)
        - Brightness & Contrast
        - Skew angle
        """
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        
        # 1. Blur Score (Laplacian Variance)
        laplacian_var = cv2.Laplacian(gray, cv2.CV_64F).var()
        is_blurry = laplacian_var < 80.0

        # 2. Brightness & Contrast
        mean_brightness = np.mean(gray)
        std_contrast = np.std(gray)
        is_dark = mean_brightness < 70.0
        is_overexposed = mean_brightness > 215.0

        # 3. Estimasi Kemiringan (Skew Angle)
        skew_angle = self.detect_skew_angle(gray)

        guidance = []
        if is_blurry:
            guidance.append("Kamera terdeteksi goyang/buram. Pegang stabil dan fokuskan ke teks.")
        if is_dark:
            guidance.append("Pencahayaan redup. Nyalakan flash atau tambah sumber cahaya.")
        if is_overexposed:
            guidance.append("Terlalu banyak pantulan cahaya/silau. Hindari pantulan langsung pada botol.")
        if abs(skew_angle) > 5.0:
            guidance.append(f"Kemiringan terdeteksi {skew_angle:.1f}°. Sistem mengoreksi rotasi secara otomatis.")

        return {
            "laplacian_variance": round(float(laplacian_var), 2),
            "is_blurry": bool(is_blurry),
            "mean_brightness": round(float(mean_brightness), 2),
            "contrast_std": round(float(std_contrast), 2),
            "is_dark": bool(is_dark),
            "is_overexposed": bool(is_overexposed),
            "skew_angle": round(float(skew_angle), 2),
            "quality_level": "Good" if (not is_blurry and not is_dark and not is_overexposed) else ("Moderate" if not is_blurry else "Poor"),
            "guidance_instructions": guidance
        }

    def detect_skew_angle(self, gray: np.ndarray) -> float:
        """Mendeteksi sudut kemiringan teks menggunakan deteksi kontur garis teks."""
        try:
            thresh = cv2.adaptiveThreshold(
                gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, 15, 3
            )
            # Dilasi horizontal untuk menyatukan kata menjadi garis horizontal
            kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (30, 3))
            dilated = cv2.dilate(thresh, kernel, iterations=2)
            
            contours, _ = cv2.findContours(dilated, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
            angles = []
            for c in contours:
                if cv2.contourArea(c) > 500:
                    min_rect = cv2.minAreaRect(c)
                    angle = min_rect[-1]
                    if angle < -45:
                        angle = -(90 + angle)
                    else:
                        angle = -angle
                    if abs(angle) < 45:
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
        rotated = cv2.warpAffine(img, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        return rotated

    def remove_shadows_and_uneven_lighting(self, gray: np.ndarray) -> np.ndarray:
        """
        Menghilangkan bayangan dan pencahayaan tidak merata menggunakan
        Background Estimation via Morphological Closing & Division Normalization.
        """
        kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (25, 25))
        bg_illumination = cv2.morphologyEx(gray, cv2.MORPH_CLOSE, kernel)
        # Pembagian normalisasi untuk meratakan intensitas background
        normalized = cv2.divide(gray, bg_illumination, scale=255)
        return normalized

    def apply_clahe(self, gray: np.ndarray, clip_limit: float = 2.5) -> np.ndarray:
        """Meningkatkan kontras lokal teks halus menggunakan CLAHE."""
        clahe = cv2.createCLAHE(clipLimit=clip_limit, tileGridSize=(8, 8))
        return clahe.apply(gray)

    def unsharp_mask(self, img: np.ndarray, sigma: float = 1.0, strength: float = 1.5) -> np.ndarray:
        """Mempertajam detail tepi tulisan kecil (Image Sharpening via Unsharp Mask)."""
        blurred = cv2.GaussianBlur(img, (0, 0), sigma)
        sharpened = cv2.addWeighted(img, 1.0 + strength, blurred, -strength, 0)
        return sharpened

    def upscale_super_resolution(self, img: np.ndarray, scale_factor: float = 2.0) -> np.ndarray:
        """
        Melakukan upscaling cerdas berbasis interpolasi Lanczos-4 resolusi tinggi
        dikombinasikan dengan rekonstruksi tepi unsharp mask.
        """
        h, w = img.shape[:2]
        new_w, new_h = int(w * scale_factor), int(h * scale_factor)
        upscaled = cv2.resize(img, (new_w, new_h), interpolation=cv2.INTER_LANCZOS4)
        return self.unsharp_mask(upscaled, sigma=0.8, strength=1.2)

    def detect_text_regions(self, gray: np.ndarray) -> list:
        """
        Mendeteksi koordinat bounding boxes [x, y, w, h] dari blok-blok teks
        kandungan skincare pada kemasan.
        """
        boxes = []
        try:
            # Gradien morfologis untuk mendeteksi tepi teks padat
            kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
            grad = cv2.morphologyEx(gray, cv2.MORPH_GRADIENT, kernel)
            
            # Binarize gradien
            _, bw = cv2.threshold(grad, 0, 255, cv2.THRESH_BINARY | cv2.THRESH_OTSU)
            
            # Hubungkan huruf-huruf horizontal menjadi kata & kalimat
            connect_kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (15, 3))
            connected = cv2.morphologyEx(bw, cv2.MORPH_CLOSE, connect_kernel)
            
            contours, _ = cv2.findContours(connected, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            h_img, w_img = gray.shape[:2]
            
            for c in contours:
                x, y, w, h = cv2.boundingRect(c)
                # Filter dimensi bounding box yang masuk akal sebagai baris teks
                if w > 25 and h > 8 and w < w_img * 0.98 and h < h_img * 0.8:
                    boxes.append({
                        "x": int(x), "y": int(y), "w": int(w), "h": int(h),
                        "norm_box": [
                            round(x / w_img, 4),
                            round(y / h_img, 4),
                            round((x + w) / w_img, 4),
                            round((y + h) / h_img, 4)
                        ]
                    })
            # Urutkan berdasarkan posisi vertikal Y dari atas ke bawah
            boxes.sort(key=lambda b: (b["y"] // 20, b["x"]))
        except Exception as e:
            print(f"Error detecting text regions: {e}")
        return boxes

    def process_advanced_pipeline(self, image_bytes_or_b64) -> dict:
        """
        Eksekusi Pipeline Lengkap:
        1. Decode & Nilai Kualitas
        2. Koreksi Skew & Rotasi
        3. Normalisasi Bayangan & Pencahayaan
        4. Peningkatan Kontras CLAHE & Denoising
        5. Sharpening & Super-Resolution Upscaling
        6. Deteksi Region Bounding Box
        7. Pembuatan 3 Varian Gambar untuk Multi-Engine OCR
        """
        original_bgr = self.decode_image(image_bytes_or_b64)
        if original_bgr is None:
            raise ValueError("Gagal membaca atau mendekode data gambar!")

        # 1. Penilaian Kualitas Gambar Awal
        quality_report = self.assess_image_quality(original_bgr)
        angle = quality_report["skew_angle"]

        # 2. Deskew Correction
        deskewed_bgr = self.correct_skew(original_bgr, angle)
        gray = cv2.cvtColor(deskewed_bgr, cv2.COLOR_BGR2GRAY)

        # 3. Shadow & Uneven Lighting Normalization
        shadow_free_gray = self.remove_shadows_and_uneven_lighting(gray)

        # 4. Bilateral Denoising (Membersihkan bintik noise tanpa mengaburkan tepi huruf)
        denoised = cv2.bilateralFilter(shadow_free_gray, 7, 50, 50)

        # 5. CLAHE Contrast Enhancement
        clahe_enhanced = self.apply_clahe(denoised, clip_limit=2.8)

        # 6. Sharpening & Super-Resolution Upscaling (khusus jika teks kecil / resolusi rendah)
        h, w = gray.shape[:2]
        needs_upscaling = (w < 1200 or h < 1200)
        if needs_upscaling:
            upscaled_gray = self.upscale_super_resolution(clahe_enhanced, scale_factor=1.75)
            sharpened_gray = upscaled_gray
        else:
            sharpened_gray = self.unsharp_mask(clahe_enhanced, sigma=0.8, strength=1.3)

        # 7. Adaptive Binarization (Variant Binary)
        adaptive_binary = cv2.adaptiveThreshold(
            clahe_enhanced, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 15, 3
        )

        # 8. Deteksi Region Teks (Bounding Boxes)
        text_boxes = self.detect_text_regions(clahe_enhanced)

        # 9. Encode Varian Gambar ke Base64
        original_b64 = self.encode_image_to_b64(deskewed_bgr)
        enhanced_b64 = self.encode_image_to_b64(sharpened_gray)
        binary_b64 = self.encode_image_to_b64(adaptive_binary)

        return {
            "status": "success",
            "quality_report": quality_report,
            "dimensions": {"width": w, "height": h, "upscaled": needs_upscaling},
            "detected_text_boxes": text_boxes,
            "total_boxes_detected": len(text_boxes),
            "image_variants": {
                "original_deskewed": original_b64,
                "enhanced_clahe_sharpened": enhanced_b64,
                "adaptive_binary": binary_b64
            }
        }
