// ==============================================================================
// SkinWise AI — Phase 2: Live WebRTC Camera, MediaPipe Face Landmarks,
// Client-Side Tesseract.js Helper & Native BarcodeDetector Integration
// ==============================================================================

const MEDIAPIPE_VISION_CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";
const MEDIAPIPE_WASM_ROOT = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MEDIAPIPE_FACE_MODEL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
const TESSERACT_CDN = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.esm.min.js";

function mapCameraError(err) {
  const name = err?.name || "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") {
    return {
      code: "PERMISSION_DENIED",
      title: "Camera Permission Denied",
      message: "Browser camera access was blocked. Allow camera permission for localhost:3000 in Safari/Chrome site settings, or upload a photo manually."
    };
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return {
      code: "NO_CAMERA",
      title: "No Camera Hardware Detected",
      message: "No physical camera device was found on this device. Connect a webcam or use the photo upload / catalog preset options."
    };
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return {
      code: "CAMERA_IN_USE",
      title: "Camera In Use By Another App",
      message: "The camera stream could not start because another application holds the device lock. Close other video apps and retry."
    };
  }
  if (name === "OverconstrainedError") {
    return {
      code: "CONSTRAINT_ERROR",
      title: "Requested Camera Mode Unavailable",
      message: "This device does not support the requested front/rear camera lens or resolution."
    };
  }
  return {
    code: "CAMERA_UNAVAILABLE",
    title: "Camera Initialization Failed",
    message: err?.message || "Unable to initialize WebRTC camera stream."
  };
}

export class LiveCameraManager {
  constructor(options = {}) {
    this.facingMode = options.defaultFacingMode || "user";
    this.enableFaceMesh = Boolean(options.enableFaceMesh);
    this.videoEl = null;
    this.overlayCanvas = null;
    this.stream = null;
    this.isActive = false;
    this.rafId = null;
    this.sampleCanvas = null;
    this.faceLandmarker = null;
    this.faceLandmarkerStatus = "uninitialized"; // uninitialized | loading | ready | unavailable
    this.lastQuality = null;
    this.onTelemetry = options.onTelemetry || null;
  }

  attachElements(videoEl, overlayCanvas) {
    this.videoEl = videoEl || null;
    this.overlayCanvas = overlayCanvas || null;
  }

  isSecureForCamera() {
    if (typeof window === "undefined") return false;
    const host = window.location?.hostname || "";
    const isLocal = host === "localhost" || host === "127.0.0.1" || host === "[::1]";
    return Boolean(window.isSecureContext || isLocal || window.location?.protocol === "https:");
  }

  async start(facingModeOverride = null) {
    if (facingModeOverride) this.facingMode = facingModeOverride;
    this.stop();

    if (!this.isSecureForCamera()) {
      return {
        ok: false,
        error: {
          code: "INSECURE_CONTEXT",
          title: "HTTPS / Localhost Context Required",
          message: "Browsers restrict navigator.mediaDevices.getUserMedia() to HTTPS or http://localhost."
        }
      };
    }

    const mediaDevices = typeof navigator !== "undefined" ? navigator.mediaDevices : null;
    if (!mediaDevices || typeof mediaDevices.getUserMedia !== "function") {
      return {
        ok: false,
        error: {
          code: "UNSUPPORTED_API",
          title: "Camera API Unsupported",
          message: "This browser environment does not expose navigator.mediaDevices.getUserMedia()."
        }
      };
    }

    const baseVideo = {
      width: { ideal: 1280 },
      height: { ideal: 720 }
    };

    try {
      try {
        this.stream = await mediaDevices.getUserMedia({
          audio: false,
          video: { ...baseVideo, facingMode: { ideal: this.facingMode } }
        });
      } catch (firstErr) {
        if (firstErr?.name === "OverconstrainedError") {
          this.stream = await mediaDevices.getUserMedia({ audio: false, video: true });
        } else {
          throw firstErr;
        }
      }

      if (this.videoEl) {
        this.videoEl.srcObject = this.stream;
        if (typeof this.videoEl.play === "function") {
          try { await this.videoEl.play(); } catch (e) {}
        }
      }
      this.isActive = true;

      if (this.enableFaceMesh) {
        this.loadFaceLandmarker().catch(() => {});
      }
      this._startMonitorLoop();

      return {
        ok: true,
        facingMode: this.facingMode,
        mediaPipeStatus: this.faceLandmarkerStatus
      };
    } catch (err) {
      this.stop();
      return { ok: false, error: mapCameraError(err) };
    }
  }

  async switchCamera() {
    const nextMode = this.facingMode === "user" ? "environment" : "user";
    return await this.start(nextMode);
  }

  stop() {
    if (this.rafId !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(this.rafId);
    }
    this.rafId = null;
    this.isActive = false;

    if (this.stream && typeof this.stream.getTracks === "function") {
      this.stream.getTracks().forEach(track => {
        try { track.stop(); } catch (e) {}
      });
    }
    this.stream = null;
    if (this.videoEl) {
      try { this.videoEl.srcObject = null; } catch (e) {}
    }
    if (this.overlayCanvas) {
      try {
        const ctx = this.overlayCanvas.getContext?.("2d");
        if (ctx) ctx.clearRect(0, 0, this.overlayCanvas.width || 0, this.overlayCanvas.height || 0);
      } catch (e) {}
    }
  }

  async loadFaceLandmarker() {
    if (this.faceLandmarkerStatus === "ready" || this.faceLandmarkerStatus === "loading") {
      return this.faceLandmarker;
    }
    if (typeof window === "undefined" || typeof document === "undefined") {
      this.faceLandmarkerStatus = "unavailable";
      return null;
    }

    this.faceLandmarkerStatus = "loading";
    try {
      const vision = await import(/* @vite-ignore */ MEDIAPIPE_VISION_CDN);
      const fileset = await vision.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_ROOT);
      this.faceLandmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: MEDIAPIPE_FACE_MODEL,
          delegate: "GPU"
        },
        outputFaceBlendshapes: false,
        runningMode: "VIDEO",
        numFaces: 1
      });
      this.faceLandmarkerStatus = "ready";
      return this.faceLandmarker;
    } catch (e) {
      this.faceLandmarkerStatus = "unavailable";
      this.faceLandmarker = null;
      return null;
    }
  }

  analyzeFrameQuality() {
    if (!this.videoEl || !this.videoEl.videoWidth || !this.videoEl.videoHeight) {
      return null;
    }
    try {
      if (!this.sampleCanvas && typeof document !== "undefined") {
        this.sampleCanvas = document.createElement("canvas");
      }
      if (!this.sampleCanvas) return null;

      const sw = 160;
      const sh = Math.max(90, Math.round((this.videoEl.videoHeight / this.videoEl.videoWidth) * sw));
      this.sampleCanvas.width = sw;
      this.sampleCanvas.height = sh;
      const ctx = this.sampleCanvas.getContext("2d", { willReadFrequently: true });
      if (!ctx || typeof ctx.getImageData !== "function") return null;

      ctx.drawImage(this.videoEl, 0, 0, sw, sh);
      const pixels = ctx.getImageData(0, 0, sw, sh).data;
      const gray = new Float32Array(sw * sh);
      let lumSum = 0;

      for (let i = 0, p = 0; i < pixels.length; i += 4, p++) {
        const y = 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
        gray[p] = y;
        lumSum += y;
      }
      const meanLum = lumSum / Math.max(1, sw * sh);

      // Fast central Laplacian focus proxy
      let lapSum = 0;
      let lapSq = 0;
      let count = 0;
      for (let y = 1; y < sh - 1; y++) {
        for (let x = 1; x < sw - 1; x++) {
          const c = y * sw + x;
          const lap = -4 * gray[c] + gray[c - 1] + gray[c + 1] + gray[c - sw] + gray[c + sw];
          lapSum += lap;
          lapSq += lap * lap;
          count++;
        }
      }
      const lapMean = lapSum / Math.max(1, count);
      const lapVar = Math.max(0, (lapSq / Math.max(1, count)) - lapMean * lapMean);

      let lightingLabel = "Optimal Lighting";
      let lightingOk = true;
      if (meanLum < 55) { lightingLabel = "Too Dark — Increase Light"; lightingOk = false; }
      else if (meanLum > 225) { lightingLabel = "Overexposed — Reduce Glare"; lightingOk = false; }

      let focusLabel = "Sharp Focus";
      let focusOk = true;
      if (lapVar < 28) { focusLabel = "Soft Focus — Hold Steady"; focusOk = false; }

      return {
        meanLuminance: Math.round(meanLum),
        sharpnessVariance: Math.round(lapVar),
        lightingOk,
        lightingLabel,
        focusOk,
        focusLabel
      };
    } catch (e) {
      return null;
    }
  }

  _startMonitorLoop() {
    if (typeof requestAnimationFrame !== "function") return;
    let frameTick = 0;
    const step = () => {
      if (!this.isActive) return;
      frameTick++;

      let faceInfo = {
        detected: null,
        centered: false,
        statusLabel: this.faceLandmarkerStatus === "ready"
          ? "Scanning for face..."
          : (this.faceLandmarkerStatus === "loading" ? "Loading MediaPipe model..." : "Oval Guide Mode")
      };

      // Run quality & optional MediaPipe inference every ~6 frames
      if (frameTick % 6 === 0) {
        const quality = this.analyzeFrameQuality();
        if (quality) this.lastQuality = quality;

        if (this.enableFaceMesh && this.faceLandmarker && this.videoEl?.readyState >= 2) {
          try {
            const mpRes = this.faceLandmarker.detectForVideo(this.videoEl, performance.now());
            const landmarks = mpRes?.faceLandmarks?.[0];
            if (landmarks && landmarks.length > 0) {
              let minX = 1, maxX = 0, minY = 1, maxY = 0;
              landmarks.forEach(pt => {
                if (pt.x < minX) minX = pt.x;
                if (pt.x > maxX) maxX = pt.x;
                if (pt.y < minY) minY = pt.y;
                if (pt.y > maxY) maxY = pt.y;
              });
              const cx = (minX + maxX) / 2;
              const cy = (minY + maxY) / 2;
              const boxW = maxX - minX;
              const centered = cx > 0.3 && cx < 0.7 && cy > 0.25 && cy < 0.75 && boxW > 0.18 && boxW < 0.75;
              faceInfo = {
                detected: true,
                centered,
                landmarkCount: landmarks.length,
                box: { minX, minY, maxX, maxY },
                statusLabel: centered
                  ? `MediaPipe Active: Face Centered (${landmarks.length} pts)`
                  : (boxW <= 0.18 ? "Move Slightly Closer to Guide" : "Center Face Within Oval Guide")
              };
              this._drawFaceLandmarks(landmarks, centered);
            } else {
              faceInfo = { detected: false, centered: false, statusLabel: "No Face Detected Inside Frame" };
              this._clearOverlay();
            }
          } catch (e) {}
        }

        if (this.onTelemetry) {
          this.onTelemetry({
            quality: this.lastQuality,
            face: faceInfo,
            mediaPipeStatus: this.faceLandmarkerStatus
          });
        }
      }

      this.rafId = requestAnimationFrame(step);
    };
    this.rafId = requestAnimationFrame(step);
  }

  _clearOverlay() {
    if (!this.overlayCanvas) return;
    const ctx = this.overlayCanvas.getContext?.("2d");
    if (ctx) ctx.clearRect(0, 0, this.overlayCanvas.width || 0, this.overlayCanvas.height || 0);
  }

  _drawFaceLandmarks(landmarks, centered) {
    if (!this.overlayCanvas || !this.videoEl) return;
    const w = this.videoEl.clientWidth || this.videoEl.videoWidth || 420;
    const h = this.videoEl.clientHeight || this.videoEl.videoHeight || 320;
    this.overlayCanvas.width = w;
    this.overlayCanvas.height = h;
    const ctx = this.overlayCanvas.getContext?.("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = centered ? "rgba(31, 110, 74, 0.78)" : "rgba(180, 83, 9, 0.8)";
    // Sample every 4th landmark point cleanly to avoid cluttering face skin
    for (let i = 0; i < landmarks.length; i += 4) {
      const pt = landmarks[i];
      ctx.beginPath();
      ctx.arc(pt.x * w, pt.y * h, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  captureFrame(maxDim = 1280) {
    if (!this.videoEl || !this.videoEl.videoWidth || !this.videoEl.videoHeight) {
      return null;
    }
    const vw = this.videoEl.videoWidth;
    const vh = this.videoEl.videoHeight;
    let w = vw;
    let h = vh;
    if (Math.max(w, h) > maxDim) {
      const s = maxDim / Math.max(w, h);
      w = Math.round(w * s);
      h = Math.round(h * s);
    }
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(this.videoEl, 0, 0, w, h);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    const quality = this.analyzeFrameQuality();
    return {
      dataUrl,
      width: w,
      height: h,
      quality,
      facingMode: this.facingMode
    };
  }
}

export const SmartOcrAndBarcodeHelper = {
  isBarcodeDetectorSupported() {
    return typeof window !== "undefined" && typeof window.BarcodeDetector === "function";
  },

  async detectBarcodeFromSource(sourceEl) {
    if (!this.isBarcodeDetectorSupported()) {
      return { supported: false, code: null, format: null };
    }
    try {
      const detector = new window.BarcodeDetector({
        formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "qr_code"]
      });
      const codes = await detector.detect(sourceEl);
      if (codes && codes.length > 0 && codes[0].rawValue) {
        return {
          supported: true,
          code: String(codes[0].rawValue).trim(),
          format: codes[0].format || "barcode"
        };
      }
      return { supported: true, code: null, format: null };
    } catch (e) {
      return { supported: false, code: null, error: e?.message || "BarcodeDetector error" };
    }
  },

  async runClientTesseractOcr(imageDataUrl, onProgress = null) {
    if (!imageDataUrl) throw new Error("No image supplied for client OCR.");
    let tesseractMod;
    try {
      tesseractMod = await import(/* @vite-ignore */ TESSERACT_CDN);
    } catch (e) {
      throw new Error("Client-side Tesseract.js could not be fetched (offline or CDN blocked). Switch to Local Backend PaddleOCR/EasyOCR.");
    }
    const Tesseract = tesseractMod.default || tesseractMod;
    if (!Tesseract || typeof Tesseract.recognize !== "function") {
      throw new Error("Loaded Tesseract module does not expose recognize().");
    }
    const res = await Tesseract.recognize(imageDataUrl, "eng", {
      logger: (m) => {
        if (onProgress && m.status === "recognizing text") {
          onProgress(Math.round((m.progress || 0) * 100));
        }
      }
    });
    return {
      text: res?.data?.text || "",
      confidence: Math.round(res?.data?.confidence || 0),
      engine: "Tesseract.js v5 (Client WASM)"
    };
  }
};

