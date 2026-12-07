export type CameraFacingMode = 'environment' | 'user';

export interface CameraStartResult {
  ok: boolean;
  facingMode: CameraFacingMode;
  torchSupported: boolean;
  autofocusSupported?: boolean;
  resolutionLabel?: string;
  initMs?: number;
  errorTitle?: string;
  errorMessage?: string;
}

export interface ImageQualityReport {
  brightness: number;
  blurScore: number;
  width?: number;
  height?: number;
  isLowResolution?: boolean;
  isTooDark: boolean;
  isTooBright: boolean;
  isBlurry: boolean;
  suitableForOcr?: boolean;
  warnings: string[];
}

export class BrowserCameraController {
  private stream: MediaStream | null = null;
  private facingMode: CameraFacingMode = 'environment';
  private torchEnabled = false;
  private startGeneration = 0;

  isActive(): boolean {
    return Boolean(this.stream && this.stream.getVideoTracks().some((t) => t.readyState === 'live'));
  }

  isSecureContextForCamera(): boolean {
    const host = window.location.hostname;
    const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
    return Boolean(window.isSecureContext || isLocal || window.location.protocol === 'https:');
  }

  async start(
    videoEl: HTMLVideoElement,
    facingMode: CameraFacingMode = this.facingMode,
    options?: { onStreamEnded?: () => void },
  ): Promise<CameraStartResult> {
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.stop(videoEl);
    const gen = ++this.startGeneration;
    this.facingMode = facingMode;

    if (!this.isSecureContextForCamera()) {
      return {
        ok: false,
        facingMode,
        torchSupported: false,
        errorTitle: 'HTTPS / Localhost Required',
        errorMessage: 'Browser camera API requires HTTPS or localhost.',
      };
    }

    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
      return {
        ok: false,
        facingMode,
        torchSupported: false,
        errorTitle: 'Camera API Unavailable',
        errorMessage: 'navigator.mediaDevices.getUserMedia() is not supported in this browser.',
      };
    }

    const attempts: MediaStreamConstraints[] = [
      { audio: false, video: { width: { ideal: 1920 }, height: { ideal: 1080 }, facingMode: { ideal: facingMode } } },
      { audio: false, video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: { ideal: facingMode } } },
      { audio: false, video: { facingMode: { ideal: facingMode } } },
      { audio: false, video: true },
    ];

    let acquiredStream: MediaStream | null = null;
    let lastErr: unknown = null;
    for (const constraints of attempts) {
      try {
        acquiredStream = await navigator.mediaDevices.getUserMedia(constraints);
        lastErr = null;
        break;
      } catch (err) {
        lastErr = err;
        const name = (err as Error)?.name || '';
        if (!['OverconstrainedError', 'ConstraintNotSatisfiedError', 'NotFoundError', 'AbortError'].includes(name)) {
          break;
        }
      }
    }

    // If a newer start() or stop() happened while awaiting getUserMedia, release the stale stream
    if (gen !== this.startGeneration) {
      acquiredStream?.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // Ignore track stop errors
        }
      });
      return {
        ok: false,
        facingMode,
        torchSupported: false,
        errorTitle: 'Camera Cancelled',
        errorMessage: 'Camera initialization was superseded by another request.',
      };
    }

    this.stream = acquiredStream;

    if (!this.stream) {
      const name = (lastErr as Error)?.name || '';
      const msg =
        name === 'NotAllowedError' || name === 'PermissionDeniedError'
          ? 'Camera permission was denied. Allow permission in browser site settings or upload an image.'
          : name === 'NotFoundError'
          ? 'No camera device was detected on this device. Use image upload fallback.'
          : name === 'NotReadableError' || name === 'TrackStartError'
          ? 'Camera is currently in use by another application or tab. Close other camera apps and retry.'
          : name === 'SecurityError'
          ? 'Camera access was blocked by browser security policy.'
          : (lastErr as Error)?.message || 'Unable to access camera hardware.';
      return {
        ok: false,
        facingMode,
        torchSupported: false,
        errorTitle:
          name === 'NotAllowedError' || name === 'PermissionDeniedError'
            ? 'Camera Permission Denied'
            : name === 'NotReadableError' || name === 'TrackStartError'
            ? 'Camera Already In Use'
            : 'Camera Unavailable',
        errorMessage: msg,
      };
    }

    if (options?.onStreamEnded) {
      const videoTrack = this.stream.getVideoTracks()[0];
      videoTrack?.addEventListener(
        'ended',
        () => {
          if (gen === this.startGeneration) {
            this.stop(videoEl);
            options.onStreamEnded?.();
          }
        },
        { once: true },
      );
    }

    videoEl.setAttribute('playsinline', '');
    videoEl.playsInline = true;
    videoEl.muted = true;
    videoEl.autoplay = true;
    videoEl.srcObject = this.stream;

    await new Promise<void>((resolve) => {
      if (videoEl.readyState >= 1 && videoEl.videoWidth > 0) {
        resolve();
        return;
      }
      const timer = window.setTimeout(resolve, 1600);
      videoEl.addEventListener(
        'loadedmetadata',
        () => {
          window.clearTimeout(timer);
          resolve();
        },
        { once: true }
      );
    });

    try {
      await videoEl.play();
    } catch {
      // Ignore autoplay promise restrictions
    }

    const autofocusSupported = await this.enableContinuousAutofocusIfSupported();
    const resolutionLabel =
      videoEl.videoWidth && videoEl.videoHeight
        ? `${videoEl.videoWidth}x${videoEl.videoHeight}`
        : undefined;

    const initMs = Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0);
    return {
      ok: true,
      facingMode: this.facingMode,
      torchSupported: this.isTorchSupported(),
      autofocusSupported,
      resolutionLabel,
      initMs,
    };
  }

  private async enableContinuousAutofocusIfSupported(): Promise<boolean> {
    const track = this.stream?.getVideoTracks?.()[0];
    if (!track || typeof track.getCapabilities !== 'function' || typeof track.applyConstraints !== 'function') {
      return false;
    }
    try {
      const caps = track.getCapabilities() as MediaTrackCapabilities & { focusMode?: string[] };
      if (Array.isArray(caps?.focusMode) && caps.focusMode.includes('continuous')) {
        await track.applyConstraints({
          advanced: [{ focusMode: 'continuous' } as MediaTrackConstraintSet],
        });
        return true;
      }
    } catch {
      // Safely ignore on devices/drivers that reject focusMode constraints
    }
    return false;
  }

  isTorchSupported(): boolean {
    const track = this.stream?.getVideoTracks?.()[0];
    if (!track || typeof track.getCapabilities !== 'function') return false;
    const caps = track.getCapabilities() as MediaTrackCapabilities & { torch?: boolean };
    return Boolean(caps?.torch);
  }

  async toggleTorch(): Promise<boolean> {
    const track = this.stream?.getVideoTracks?.()[0];
    if (!track || !this.isTorchSupported()) return false;
    const next = !this.torchEnabled;
    await track.applyConstraints({ advanced: [{ torch: next } as MediaTrackConstraintSet] });
    this.torchEnabled = next;
    return next;
  }

  async captureBlob(videoEl: HTMLVideoElement, maxDim = 0): Promise<{ blob: Blob; previewUrl: string } | null> {
    if (!videoEl.videoWidth || !videoEl.videoHeight) return null;
    let w = videoEl.videoWidth;
    let h = videoEl.videoHeight;
    if (maxDim > 0 && Math.max(w, h) > maxDim) {
      const s = maxDim / Math.max(w, h);
      w = Math.round(w * s);
      h = Math.round(h * s);
    }
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(videoEl, 0, 0, w, h);
    // Single high-quality JPEG encode via toBlob + ObjectURL (preserves native camera resolution)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.95));
    if (!blob) return null;
    const previewUrl = URL.createObjectURL(blob);
    return { blob, previewUrl };
  }

  stop(videoEl?: HTMLVideoElement | null): void {
    this.startGeneration += 1;
    this.torchEnabled = false;
    if (this.stream) {
      this.stream.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // Ignore track stop errors
        }
      });
      this.stream = null;
    }
    if (videoEl) {
      videoEl.srcObject = null;
    }
  }
}

export async function rotateImageBlob90(blob: Blob): Promise<{ blob: Blob; previewUrl: string }> {
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.height;
  canvas.height = bitmap.width;
  const ctx = canvas.getContext('2d')!;
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(Math.PI / 2);
  ctx.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2);
  bitmap.close();
  const rotated = await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b || blob), 'image/jpeg', 0.92)
  );
  const previewUrl = URL.createObjectURL(rotated);
  return { blob: rotated, previewUrl };
}

export async function cropImageCenterRegion(
  blob: Blob,
  fraction = 0.78,
): Promise<{ blob: Blob; previewUrl: string }> {
  const bitmap = await createImageBitmap(blob);
  const f = Math.max(0.35, Math.min(0.95, fraction));
  const sw = Math.max(64, Math.round(bitmap.width * f));
  const sh = Math.max(64, Math.round(bitmap.height * f));
  const sx = Math.round((bitmap.width - sw) / 2);
  const sy = Math.round((bitmap.height - sh) / 2);

  const canvas = document.createElement('canvas');
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, sw, sh);
  bitmap.close();

  const cropped = await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b || blob), 'image/jpeg', 0.92)
  );
  const previewUrl = URL.createObjectURL(cropped);
  return { blob: cropped, previewUrl };
}

export async function assessImageQuality(blob: Blob): Promise<ImageQualityReport | null> {
  if (typeof createImageBitmap !== 'function' || typeof document === 'undefined') {
    return null;
  }
  try {
    const bitmap = await createImageBitmap(blob);
    const origW = bitmap.width;
    const origH = bitmap.height;
    const targetW = Math.min(480, Math.max(64, origW));
    const targetH = Math.max(48, Math.round((origH / Math.max(1, origW)) * targetW));
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      return null;
    }
    ctx.drawImage(bitmap, 0, 0, targetW, targetH);
    bitmap.close();

    const { data } = ctx.getImageData(0, 0, targetW, targetH);
    const total = targetW * targetH;
    const gray = new Float32Array(total);
    let sumLuma = 0;
    for (let i = 0, p = 0; i < data.length; i += 4, p += 1) {
      const luma = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      gray[p] = luma;
      sumLuma += luma;
    }
    const brightness = Math.round(sumLuma / total);

    // Compute 4-neighbor Laplacian variance for quick blur estimation
    let lapSum = 0;
    let lapSqSum = 0;
    let lapCount = 0;
    for (let y = 1; y < targetH - 1; y += 1) {
      for (let x = 1; x < targetW - 1; x += 1) {
        const idx = y * targetW + x;
        const lap = 4 * gray[idx] - gray[idx - 1] - gray[idx + 1] - gray[idx - targetW] - gray[idx + targetW];
        lapSum += lap;
        lapSqSum += lap * lap;
        lapCount += 1;
      }
    }
    const meanLap = lapCount ? lapSum / lapCount : 0;
    const blurScore = Math.round(lapCount ? lapSqSum / lapCount - meanLap * meanLap : 0);

    const isLowResolution = Math.min(origW, origH) < 420;
    const isTooDark = brightness < 45;
    const isTooBright = brightness > 235;
    const isBlurry = blurScore < 35;
    const suitableForOcr = !isLowResolution && !isTooDark && !isTooBright && !isBlurry;
    const warnings: string[] = [];
    if (isLowResolution) {
      warnings.push(
        `Resolusi foto rendah (${origW}×${origH}px) — dekatkan kamera secara perlahan agar tulisan kecil terbaca.`,
      );
    }
    if (isTooDark) {
      warnings.push('Foto terlalu gelap — gunakan pencahayaan cukup atau nyalakan lampu/flash.');
    }
    if (isTooBright) {
      warnings.push('Foto terlalu terang / silau — hindari bayangan dan pantulan cahaya langsung.');
    }
    if (isBlurry) {
      warnings.push(
        'Foto terlihat buram — pastikan tulisan berada dalam fokus, tahan kamera stabil, dan ambil ulang foto jika diperlukan.',
      );
    }

    return {
      brightness,
      blurScore,
      width: origW,
      height: origH,
      isLowResolution,
      isTooDark,
      isTooBright,
      isBlurry,
      suitableForOcr,
      warnings,
    };
  } catch {
    return null;
  }
}

export type ImageOptimizationTask = 'ingredient_label' | 'packaging' | 'skin_analysis';

const TASK_PRESETS: Record<
  ImageOptimizationTask,
  { maxDim: number; quality: number; passthroughBytes: number }
> = {
  // Preserve crisp small INCI text for OCR; pass through original up to 2.5 MB / 2400px
  ingredient_label: { maxDim: 2400, quality: 0.95, passthroughBytes: 2500 * 1024 },
  packaging: { maxDim: 1280, quality: 0.82, passthroughBytes: 450 * 1024 },
  skin_analysis: { maxDim: 1024, quality: 0.82, passthroughBytes: 450 * 1024 },
};

const ALLOWED_UPLOAD_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_RAW_UPLOAD_BYTES = 15 * 1024 * 1024;

export function validateImageUploadInput(file: Blob): void {
  if (file.size === 0) {
    throw new Error('Selected image is empty.');
  }
  if (file.size > MAX_RAW_UPLOAD_BYTES) {
    throw new Error('Image exceeds 15 MB limit. Please choose a smaller photo.');
  }
  if (file.type && !ALLOWED_UPLOAD_TYPES.has(file.type.toLowerCase())) {
    throw new Error('Unsupported image format. Please use JPEG, PNG, or WEBP.');
  }
}

export async function optimizeImageForUpload(
  blob: Blob,
  task: ImageOptimizationTask,
): Promise<Blob> {
  validateImageUploadInput(blob);
  if (typeof createImageBitmap !== 'function' || typeof document === 'undefined') {
    return blob;
  }
  const preset = TASK_PRESETS[task];
  const bitmap = await createImageBitmap(blob);
  const { width, height } = bitmap;
  const maxSide = Math.max(width, height);

  if (maxSide <= preset.maxDim && blob.size <= preset.passthroughBytes) {
    bitmap.close();
    return blob;
  }

  const scale = maxSide > preset.maxDim ? preset.maxDim / maxSide : 1;
  const outW = Math.max(1, Math.round(width * scale));
  const outH = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    return blob;
  }
  ctx.drawImage(bitmap, 0, 0, outW, outH);
  bitmap.close();

  const optimized = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', preset.quality),
  );
  if (!optimized || optimized.size >= blob.size * 1.05 && maxSide <= preset.maxDim) {
    return blob;
  }
  return optimized;
}
