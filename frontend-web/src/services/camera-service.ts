export type CameraFacingMode = 'environment' | 'user';

export interface CameraStartResult {
  ok: boolean;
  facingMode: CameraFacingMode;
  torchSupported: boolean;
  errorTitle?: string;
  errorMessage?: string;
}

export class BrowserCameraController {
  private stream: MediaStream | null = null;
  private facingMode: CameraFacingMode = 'environment';
  private torchEnabled = false;

  isSecureContextForCamera(): boolean {
    const host = window.location.hostname;
    const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
    return Boolean(window.isSecureContext || isLocal || window.location.protocol === 'https:');
  }

  async start(videoEl: HTMLVideoElement, facingMode: CameraFacingMode = this.facingMode): Promise<CameraStartResult> {
    this.stop(videoEl);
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
      { audio: false, video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: { ideal: facingMode } } },
      { audio: false, video: { facingMode: { ideal: facingMode } } },
      { audio: false, video: true },
    ];

    let lastErr: unknown = null;
    for (const constraints of attempts) {
      try {
        this.stream = await navigator.mediaDevices.getUserMedia(constraints);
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

    if (!this.stream) {
      const name = (lastErr as Error)?.name || '';
      const msg =
        name === 'NotAllowedError' || name === 'PermissionDeniedError'
          ? 'Camera permission was denied. Allow permission in browser site settings or upload an image.'
          : name === 'NotFoundError'
          ? 'No camera device was detected on this device. Use image upload fallback.'
          : (lastErr as Error)?.message || 'Unable to access camera hardware.';
      return {
        ok: false,
        facingMode,
        torchSupported: false,
        errorTitle: name === 'NotAllowedError' ? 'Camera Permission Denied' : 'Camera Unavailable',
        errorMessage: msg,
      };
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

    return {
      ok: true,
      facingMode: this.facingMode,
      torchSupported: this.isTorchSupported(),
    };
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

  async captureBlob(videoEl: HTMLVideoElement, maxDim = 1600): Promise<{ blob: Blob; previewUrl: string } | null> {
    if (!videoEl.videoWidth || !videoEl.videoHeight) return null;
    let w = videoEl.videoWidth;
    let h = videoEl.videoHeight;
    if (Math.max(w, h) > maxDim) {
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
    const previewUrl = canvas.toDataURL('image/jpeg', 0.92);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
    if (!blob) return null;
    return { blob, previewUrl };
  }

  stop(videoEl?: HTMLVideoElement | null): void {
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
  const previewUrl = canvas.toDataURL('image/jpeg', 0.92);
  const rotated = await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b || blob), 'image/jpeg', 0.92)
  );
  return { blob: rotated, previewUrl };
}
