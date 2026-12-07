import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  Check,
  Crop,
  FileText,
  Flashlight,
  QrCode,
  RefreshCw,
  RotateCw,
  ShieldCheck,
  SwitchCamera,
  Trash2,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Tabs } from '@/components/ui/Tabs';
import { ConfidenceIndicator } from '@/components/ui/ConfidenceIndicator';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { useAppState } from '@/store/useAppState';
import {
  BrowserCameraController,
  assessImageQuality,
  cropImageCenterRegion,
  optimizeImageForUpload,
  rotateImageBlob90,
  validateImageUploadInput,
  type CameraFacingMode,
  type ImageQualityReport,
} from '@/services/camera-service';
import type { ProductRecord } from '@/types';
import { barcodeService } from '@/services/barcode-service';
import { scannerService, type CaptureCategory } from '@/services/scanner-service';
import { hasInMemoryAccessToken, refreshSessionToken } from '@/services/api-client';
import { getStatusBadgeLabel, type OcrTokenDto } from '@/services/ocr-service';
import { UI_COPY } from '@/i18n/translations';
import { ScanResultSummary } from './ScanResultSummary';

interface QueuedPackagingImage {
  id: string;
  category: CaptureCategory;
  blob: Blob;
  previewUrl: string;
  sourceBlob: Blob;
  sourcePreviewUrl: string;
  name: string;
  quality?: ImageQualityReport | null;
}

const CATEGORY_OPTIONS: Array<{ value: CaptureCategory; label: string }> = [
  { value: 'ingredient_label', label: 'Ingredient Label (Priority)' },
  { value: 'front', label: 'Front Packaging' },
  { value: 'back', label: 'Back Packaging' },
  { value: 'side', label: 'Side Packaging' },
  { value: 'barcode', label: 'Barcode Area' },
  { value: 'additional', label: 'Additional Label' },
];

export const UniversalScannerPage: React.FC = () => {
  const navigate = useNavigate();
  const { addCustomProduct, pushToast, profile, routines, language, setLanguage } = useAppState();
  const isId = language === 'id';
  const copy = UI_COPY[language];
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraRef = useRef(new BrowserCameraController());

  const [inputTab, setInputTab] = useState('camera');
  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<CameraFacingMode>('environment');
  const [torchSupported, setTorchSupported] = useState(false);
  const [autofocusSupported, setAutofocusSupported] = useState(false);
  const [cameraResolution, setCameraResolution] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [qualityBlockedNotice, setQualityBlockedNotice] = useState<string | null>(null);

  const [captureCategory, setCaptureCategory] = useState<CaptureCategory>('ingredient_label');
  const [queuedImages, setQueuedImages] = useState<QueuedPackagingImage[]>([]);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomLevel, setZoomLevel] = useState(1);

  const [barcodeInput, setBarcodeInput] = useState('');
  const [barcodeStatusMsg, setBarcodeStatusMsg] = useState<string | null>(null);

  const [manualInciText, setManualInciText] = useState(
    'Aqua, Glycerin, Niacinamide, Panthenol, Ceramide NP'
  );
  const [unknownProductName, setUnknownProductName] = useState('');
  const [unknownBrand, setUnknownBrand] = useState('');
  const [unknownCategory, setUnknownCategory] = useState<ProductRecord['category']>('Serum');
  const [rawExtractedText, setRawExtractedText] = useState<string>('');
  const [showRawText, setShowRawText] = useState(false);
  const [confirmedProduct, setConfirmedProduct] = useState<ProductRecord | null>(null);

  const [processing, setProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState<string>('');
  const [lastProcessedSig, setLastProcessedSig] = useState<string | null>(null);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [activeScanId, setActiveScanId] = useState<string | null>(null);
  const [tokens, setTokens] = useState<OcrTokenDto[]>([]);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [newTokenInput, setNewTokenInput] = useState('');

  // Stop camera hardware stream and revoke queued blob URLs on unmount
  const queuedUrlsRef = useRef<string[]>([]);
  useEffect(() => {
    queuedUrlsRef.current = queuedImages.map((q) => q.previewUrl);
  }, [queuedImages]);

  useEffect(() => {
    const cam = cameraRef.current;
    const vid = videoRef.current;
    return () => {
      cam.stop(vid);
      queuedUrlsRef.current.forEach((u) => {
        if (u.startsWith('blob:')) URL.revokeObjectURL(u);
      });
    };
  }, []);

  useEffect(() => {
    if (inputTab !== 'camera' && cameraActive) {
      cameraRef.current.stop(videoRef.current);
      setCameraActive(false);
    }
  }, [inputTab, cameraActive]);

  const startCamera = async (mode: CameraFacingMode = facingMode) => {
    if (!videoRef.current) return;
    setCameraError(null);
    const res = await cameraRef.current.start(videoRef.current, mode, {
      onStreamEnded: () => {
        setCameraActive(false);
        setTorchSupported(false);
        setCameraError('Camera stream interrupted. Tap Start Camera to retry or upload an image.');
      },
    });
    if (!res.ok) {
      setCameraActive(false);
      setTorchSupported(false);
      setCameraError(`${res.errorTitle}: ${res.errorMessage}`);
      pushToast(res.errorTitle || 'Camera unavailable', 'error');
      return;
    }
    setFacingMode(res.facingMode);
    setTorchSupported(res.torchSupported);
    setAutofocusSupported(Boolean(res.autofocusSupported));
    setCameraResolution(res.resolutionLabel || null);
    setCameraActive(true);
    pushToast(
      `Camera active (${res.facingMode === 'environment' ? 'Rear' : 'Front'}${res.resolutionLabel ? ` · ${res.resolutionLabel}` : ''}${res.initMs ? ` · ${res.initMs}ms` : ''}).`,
      'success',
    );
  };

  const handleCaptureImage = async () => {
    if (!videoRef.current) return;
    const shot = await cameraRef.current.captureBlob(videoRef.current);
    if (!shot) {
      pushToast('Camera frame is not ready yet.', 'warning');
      return;
    }
    const id = `img-${Date.now()}`;
    const item: QueuedPackagingImage = {
      id,
      category: captureCategory,
      blob: shot.blob,
      previewUrl: shot.previewUrl,
      sourceBlob: shot.blob,
      sourcePreviewUrl: shot.previewUrl,
      name: `${captureCategory}_${queuedImages.length + 1}.jpg`,
    };
    setQualityBlockedNotice(null);
    setQueuedImages((prev) => {
      const next = [...prev, item];
      setActiveImageIdx(next.length - 1);
      return next;
    });
    pushToast(`Captured ${captureCategory} frame.`, 'success');
    assessImageQuality(shot.blob).then((rep) => {
      if (!rep) return;
      setQueuedImages((prev) => prev.map((q) => (q.id === id ? { ...q, quality: rep } : q)));
    });
  };

  const handleUploadFiles = (files: FileList | null) => {
    if (!files) return;
    const added: QueuedPackagingImage[] = [];
    Array.from(files).forEach((f, idx) => {
      try {
        validateImageUploadInput(f);
      } catch (err) {
        pushToast(err instanceof Error ? err.message : 'Invalid image file.', 'error');
        return;
      }
      const id = `up-${Date.now()}-${idx}`;
      const url = URL.createObjectURL(f);
      added.push({
        id,
        category: captureCategory,
        blob: f,
        previewUrl: url,
        sourceBlob: f,
        sourcePreviewUrl: url,
        name: f.name,
      });
      assessImageQuality(f).then((rep) => {
        if (!rep) return;
        setQueuedImages((prev) => prev.map((q) => (q.id === id ? { ...q, quality: rep } : q)));
      });
    });
    if (added.length === 0) return;
    setQualityBlockedNotice(null);
    setQueuedImages((prev) => {
      const next = [...prev, ...added];
      setActiveImageIdx(next.length - 1);
      return next;
    });
    pushToast(`Queued ${added.length} packaging image(s).`, 'success');
  };

  const handleResetToOriginal = () => {
    const target = queuedImages[activeImageIdx];
    if (!target || target.blob === target.sourceBlob) return;
    if (target.previewUrl.startsWith('blob:') && target.previewUrl !== target.sourcePreviewUrl) {
      URL.revokeObjectURL(target.previewUrl);
    }
    setQueuedImages((prev) =>
      prev.map((img, i) =>
        i === activeImageIdx ? { ...img, blob: img.sourceBlob, previewUrl: img.sourcePreviewUrl } : img
      )
    );
    pushToast(isId ? 'Gambar dikembalikan ke sumber asli.' : 'Restored original source image.', 'info');
  };

  const handleRotateActive = async () => {
    const target = queuedImages[activeImageIdx];
    if (!target) return;
    const rotated = await rotateImageBlob90(target.blob);
    if (target.previewUrl.startsWith('blob:') && target.previewUrl !== target.sourcePreviewUrl) {
      URL.revokeObjectURL(target.previewUrl);
    }
    setQueuedImages((prev) =>
      prev.map((img, i) =>
        i === activeImageIdx ? { ...img, blob: rotated.blob, previewUrl: rotated.previewUrl } : img
      )
    );
    pushToast('Rotated selected image 90°.', 'info');
  };

  const handleCropActive = async () => {
    const target = queuedImages[activeImageIdx];
    if (!target) return;
    const cropped = await cropImageCenterRegion(target.blob, 0.78);
    if (target.previewUrl.startsWith('blob:') && target.previewUrl !== target.sourcePreviewUrl) {
      URL.revokeObjectURL(target.previewUrl);
    }
    setQueuedImages((prev) =>
      prev.map((img, i) =>
        i === activeImageIdx ? { ...img, blob: cropped.blob, previewUrl: cropped.previewUrl } : img
      )
    );
    pushToast('Cropped to center label area.', 'info');
  };

  const handleBarcodeLookup = async (codeOverride?: string) => {
    const code = (codeOverride ?? barcodeInput).trim();
    if (!code) {
      pushToast('Enter a barcode value first.', 'warning');
      return;
    }
    try {
      const res = await barcodeService.lookup(code);
      setBarcodeStatusMsg(
        res.product
          ? `${res.status}: ${res.product.brand} — ${res.product.name}. (${res.disclaimer})`
          : `${res.status}: ${res.disclaimer}`
      );
    } catch (err) {
      setBarcodeStatusMsg(
        `Backend lookup unavailable (${(err as Error).message}). Continue with INCI packaging scan.`
      );
    }
  };

  const handleRunBackendOcr = async (bypassQualityCheck = false) => {
    if (processing) return;
    if (queuedImages.length === 0) {
      pushToast('Capture or upload at least one packaging image first.', 'warning');
      return;
    }
    if (!bypassQualityCheck) {
      const poor = queuedImages.find((q) => q.quality && q.quality.suitableForOcr === false);
      if (poor && poor.quality) {
        setQualityBlockedNotice(
          `${poor.quality.warnings.join(' ')} ${isId ? 'Ambil ulang foto jika diperlukan, atau klik Proses Tetap.' : 'Retake if needed, or click Process Anyway.'}`,
        );
        return;
      }
    }
    setQualityBlockedNotice(null);
    const currentSig = queuedImages.map((q) => `${q.id}:${q.blob.size}:${q.category}`).join('|');
    if (lastProcessedSig === currentSig && tokens.length > 0 && activeScanId) {
      pushToast('Reusing existing OCR extraction for unchanged images.', 'info');
      return;
    }
    setProcessing(true);
    setProcessingStage('Checking session & preparing images...');
    setBackendError(null);
    try {
      if (!hasInMemoryAccessToken()) {
        await refreshSessionToken();
      }
      if (!hasInMemoryAccessToken()) {
        setBackendError(
          'Please sign in using the top-right Sign In button to run server-side packaging OCR, or use Manual INCI Input below.'
        );
        return;
      }
      const scan = await scannerService.createScan({
        input_method: inputTab === 'camera' ? 'camera' : 'upload',
        detected_barcode: barcodeInput.trim() || undefined,
      });
      setActiveScanId(scan.id);
      for (let i = 0; i < queuedImages.length; i++) {
        const img = queuedImages[i];
        const optTask =
          img.category === 'ingredient_label' || img.category === 'back'
            ? 'ingredient_label'
            : 'packaging';
        setProcessingStage(`Optimizing & uploading image ${i + 1} of ${queuedImages.length}...`);
        const optimizedBlob = await optimizeImageForUpload(img.blob, optTask);
        await scannerService.uploadScanImage(scan.id, optimizedBlob, img.category, i + 1);
      }
      setProcessingStage('Running OpenCV preprocessing & OCR INCI extraction...');
      await scannerService.processScan(scan.id, true);
      const exts = await scannerService.getExtractions(scan.id);
      const latestTokens = exts[0]?.tokens || [];
      setRawExtractedText(exts[0]?.raw_text || '');
      setTokens(latestTokens);
      setLastProcessedSig(currentSig);
      if (latestTokens.length === 0) {
        setBackendError(
          'Beberapa tulisan belum terbaca dengan jelas. Silakan periksa atau ambil foto ulang.',
        );
      } else if (latestTokens.some((t) => t.needs_review || (t.ocr_confidence ?? 1) < 0.7)) {
        pushToast(
          'Beberapa tulisan belum terbaca dengan jelas. Silakan periksa atau ambil foto ulang.',
          'warning',
        );
      } else {
        pushToast(`OCR extracted ${latestTokens.length} INCI candidate(s).`, 'success');
      }
    } catch (err) {
      setBackendError(
        `Backend OCR service error or unauthenticated session: ${(err as Error).message}. You can retry, upload another image, or parse ingredients via Manual INCI Input.`
      );
    } finally {
      setProcessing(false);
      setProcessingStage('');
    }
  };

  const handleParseManualInci = () => {
    const list = manualInciText
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 2)
      .map((raw, idx): OcrTokenDto => ({
        sequence: idx + 1,
        original_ocr_text: raw,
        normalized_candidate: raw.toUpperCase(),
        matched_ingredient_id: null,
        match_method: 'manual_input',
        ocr_confidence: 1.0,
        matching_confidence: 0,
        verification_status: 'USER_CONFIRMED',
        needs_review: false,
      }));
    setTokens(list);
    setBackendError(null);
    pushToast(`Loaded ${list.length} manual INCI tokens for verification.`, 'success');
  };

  const handleConfirmAll = async () => {
    if (tokens.length === 0) return;
    if (activeScanId) {
      try {
        await scannerService.confirmScan(activeScanId, {
          product_name: unknownProductName.trim() || undefined,
          brand: unknownBrand.trim() || undefined,
          save_as_unknown_product: true,
        });
      } catch {
        // Proceed with local workspace state if unauthenticated
      }
    }
    const newProd: ProductRecord = {
      id: activeScanId || `scan-${Date.now()}`,
      name: unknownProductName.trim() || 'Scanned Unknown Product (Unverified)',
      brand: unknownBrand.trim() || 'Unverified Brand',
      category: unknownCategory,
      priceRangeIdr: 'Undisclosed',
      bpomStatus: 'pending',
      inciList: tokens.map((t) => t.user_edited_text || t.original_ocr_text),
      keyActives: tokens.slice(0, 3).map((t) => t.user_edited_text || t.original_ocr_text),
      heoBalance: { humectant: 50, emollient: 35, occlusive: 15 },
      estimatedPhWindow: 'Requires laboratory evaluation',
      potentialConcerns: ['User-confirmed INCI extraction'],
      isDemo: false,
      isUnknownProduct: true,
    };
    addCustomProduct(newProd);
    setConfirmedProduct(newProd);
    pushToast(
      language === 'id'
        ? 'Daftar bahan dikonfirmasi! Ringkasan hasil scan siap dibaca.'
        : 'Confirmed INCI list saved. Friendly scan summary ready below.',
      'success',
    );
  };

  const activeImg = queuedImages[activeImageIdx] || null;
  const detectedBpomNieMatch = rawExtractedText.match(/\b(NA|NB|NC|ND|NE)\s*\d{9,13}\b/i);
  const detectedBpomNie = detectedBpomNieMatch ? detectedBpomNieMatch[0].replace(/\s+/g, '').toUpperCase() : '';

  const handleOpenBpomCheck = () => {
    const params = new URLSearchParams({ tab: 'bpom' });
    if (detectedBpomNie) params.set('nie', detectedBpomNie);
    if (unknownProductName.trim()) params.set('name', unknownProductName.trim());
    if (unknownBrand.trim()) params.set('brand', unknownBrand.trim());
    navigate(`/product-scanner?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={isId ? 'Pemindai Produk & OCR Label INCI' : 'Universal Skincare Scanner & OCR'}
        description={
          isId
            ? 'Ambil foto atau unggah label komposisi, periksa teks INCI yang terbaca, lalu dapatkan ringkasan hasil yang mudah dipahami.'
            : 'Multi-angle camera capture, OpenCV quality gating, OCR extraction, barcode lookup, and human-in-the-loop INCI verification.'
        }
        badge={isId ? 'PEMINDAI UNIVERSAL' : 'UNIVERSAL SCANNER'}
        breadcrumbs={[{ label: isId ? 'Beranda' : 'Workspace' }, { label: isId ? 'Pemindai Produk' : 'Universal Scanner' }]}
        actions={
          <div className="inline-flex rounded-full border border-[var(--sw-border-accent)] bg-[var(--sw-surface)] p-0.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setLanguage('id')}
              className={`rounded-full px-2.5 py-1 transition-colors ${
                isId ? 'bg-[#5369D9] text-white' : 'text-[var(--sw-text-secondary)]'
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`rounded-full px-2.5 py-1 transition-colors ${
                !isId ? 'bg-[#5369D9] text-white' : 'text-[var(--sw-text-secondary)]'
              }`}
            >
              EN
            </button>
          </div>
        }
      />

      <div className="rounded-clinical border border-[#63D6CE]/40 bg-[var(--sw-surface-elevated)]/85 px-4 py-2.5 text-[11px] text-[var(--sw-text-secondary)]">
        <strong className="text-[var(--sw-text-primary)]">
          {language === 'id' ? 'Tips Foto Label Jelas: ' : 'Label Photo Tips: '}
        </strong>
        {language === 'id'
          ? 'Pastikan pencahayaan merata, hindari pantulan cahaya pada botol mengilap, dan posisikan daftar bahan (Komposisi / Ingredients) lurus memenuhi bingkai.'
          : 'Use even lighting, tilt glossy bottles slightly to avoid glare, and keep the full Ingredients / INCI list straight and in focus.'}
      </div>

      <Tabs
        activeTab={inputTab}
        onChange={setInputTab}
        tabs={[
          { id: 'camera', label: isId ? 'Kamera Langsung' : 'Live Camera', icon: <Camera className="h-3.5 w-3.5" /> },
          { id: 'upload', label: isId ? 'Unggah Foto' : 'Upload Images', icon: <Upload className="h-3.5 w-3.5" /> },
          { id: 'barcode', label: 'Barcode / QR', icon: <QrCode className="h-3.5 w-3.5" /> },
          { id: 'manual', label: isId ? 'Input Manual INCI' : 'Manual INCI Fallback', icon: <FileText className="h-3.5 w-3.5" /> },
        ]}
      />

      <div className="clinical-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-ink">{isId ? 'Jenis Foto:' : 'Capture Category:'}</span>
          <select
            value={captureCategory}
            onChange={(e) => setCaptureCategory(e.target.value as CaptureCategory)}
            className="rounded-clinical border border-border bg-surface px-3 py-1.5 text-xs font-medium"
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div className="text-xs text-ink-muted">
          Queued Images: <strong className="font-mono text-ink">{queuedImages.length}</strong>{' '}
          (Ingredient Label prioritized for OCR)
        </div>
      </div>

      {/* Left Panel (Capture / Preview / Zoom / Rotate) & Right Panel (Verification List) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="clinical-card p-5 space-y-4">
          {inputTab === 'camera' && (
            <div className="space-y-3">
              <div className="relative overflow-hidden rounded-clinical border border-border bg-[#161F1C]">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="aspect-video w-full object-cover"
                />
                {cameraActive && (
                  <div className="pointer-events-none absolute inset-4 rounded-xl border-2 border-dashed border-[#63D6CE]/75">
                    <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-[#17234F]/80 px-3 py-0.5 text-[10px] font-medium text-[#DDF5FF]">
                      Align INGREDIENTS / KOMPOSISI inside frame
                    </span>
                  </div>
                )}
                {!cameraActive && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-ivory">
                    <Camera className="h-8 w-8 text-mint" />
                    <div className="mt-2 text-xs font-semibold">Live Packaging Camera</div>
                    <p className="mt-1 max-w-xs text-[11px] text-ivory/75">
                      Align the INGREDIENTS / KOMPOSISI list cleanly inside the frame.
                    </p>
                  </div>
                )}
              </div>

              {cameraError && (
                <ErrorState title="Camera Notice" message={cameraError} onRetry={() => startCamera()} />
              )}

              {cameraActive && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-clinical border border-[#63D6CE]/45 bg-[#EAF7FF]/80 px-3 py-1.5 text-[11px] text-[#17234F] dark:bg-[#17234F]/80 dark:text-[#DDF5FF]">
                  <span>
                    {autofocusSupported ? 'Autofocus Continuous Aktif' : 'Fokus Standar'}
                    {cameraResolution ? ` · ${cameraResolution}` : ''}
                  </span>
                  <span className="font-medium">
                    Pastikan tulisan berada dalam fokus · Jangan terlalu dekat · Hindari pantulan cahaya
                  </span>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {!cameraActive ? (
                  <button
                    type="button"
                    onClick={() => startCamera()}
                    className="inline-flex items-center gap-1.5 rounded-clinical bg-forest px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-deep"
                  >
                    <Camera className="h-4 w-4" />
                    <span>{isId ? 'Buka Kamera' : 'Start Camera'}</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleCaptureImage}
                      className="inline-flex items-center gap-1.5 rounded-clinical bg-forest px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-deep"
                    >
                      <Camera className="h-4 w-4" />
                      <span>{isId ? `Ambil Foto (${captureCategory})` : `Capture ${captureCategory}`}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        startCamera(facingMode === 'environment' ? 'user' : 'environment')
                      }
                      className="inline-flex items-center gap-1.5 rounded-clinical border border-border bg-surface px-3 py-2 text-xs font-semibold text-ink"
                    >
                      <SwitchCamera className="h-4 w-4" />
                      <span>Switch Lens</span>
                    </button>
                    {torchSupported && (
                      <button
                        type="button"
                        onClick={() => cameraRef.current.toggleTorch()}
                        className="inline-flex items-center gap-1.5 rounded-clinical border border-border bg-surface px-3 py-2 text-xs font-semibold text-ink"
                      >
                        <Flashlight className="h-4 w-4" />
                        <span>Flashlight</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        cameraRef.current.stop(videoRef.current);
                        setCameraActive(false);
                      }}
                      className="rounded-clinical border border-[var(--sw-border)] px-3 py-2 text-xs font-semibold text-[var(--sw-text-accent)]"
                    >
                      Stop
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {inputTab === 'upload' && (
            <label className="flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-clinical border border-dashed border-sage/50 bg-beige/30 p-6 text-center hover:bg-beige/50">
              <Upload className="h-7 w-7 text-forest" />
              <div className="mt-2 text-sm font-semibold text-ink">
                Upload Multi-Angle Packaging Photos
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                Supports JPEG, PNG, WEBP. Select one or multiple angles.
              </p>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="sr-only"
                onChange={(e) => handleUploadFiles(e.target.files)}
              />
            </label>
          )}

          {inputTab === 'barcode' && (
            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  placeholder="Enter EAN-13, EAN-8, UPC-A, or QR code..."
                  className="flex-1 rounded-clinical border border-border bg-surface px-3 py-2 font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleBarcodeLookup()}
                  className="rounded-clinical bg-[#5369D9] px-4 py-2 text-xs font-semibold text-white"
                >
                  Lookup Barcode
                </button>
              </div>
              {barcodeStatusMsg && (
                <div className="rounded-clinical border border-border bg-beige/40 p-3 text-xs text-ink">
                  {barcodeStatusMsg}
                </div>
              )}
            </div>
          )}

          {inputTab === 'manual' && (
            <div className="space-y-3">
              <textarea
                rows={4}
                value={manualInciText}
                onChange={(e) => setManualInciText(e.target.value)}
                className="w-full rounded-clinical border border-border bg-surface p-3 font-mono text-xs"
              />
              <button
                type="button"
                onClick={handleParseManualInci}
                className="rounded-clinical bg-[#5369D9] px-4 py-2 text-xs font-semibold text-white"
              >
                Parse Manual INCI List
              </button>
            </div>
          )}

          {activeImg && (
            <div className="space-y-3 border-t border-border pt-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">
                  Preview ({activeImg.category}): {activeImg.name}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.max(1, z - 0.25))}
                    className="rounded border border-border p-1 hover:bg-beige/60"
                    aria-label="Zoom out"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.25))}
                    className="rounded border border-border p-1 hover:bg-beige/60"
                    aria-label="Zoom in"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleCropActive}
                    className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-[11px] hover:bg-beige/60"
                  >
                    <Crop className="h-3 w-3" />
                    <span>Crop</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRotateActive}
                    className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-[11px] hover:bg-beige/60"
                  >
                    <RotateCw className="h-3 w-3" />
                    <span>Rotate 90°</span>
                  </button>
                  {activeImg.blob !== activeImg.sourceBlob && (
                    <button
                      type="button"
                      onClick={handleResetToOriginal}
                      className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-[11px] hover:bg-beige/60"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Original</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-auto rounded-clinical border border-border bg-black/5 max-h-64">
                <img
                  src={activeImg.previewUrl}
                  alt={activeImg.name}
                  style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'top left' }}
                  className="w-full object-contain transition-transform"
                />
              </div>

              {activeImg.quality && activeImg.quality.warnings.length > 0 && (
                <div className="rounded-clinical border border-amber-400/70 bg-amber-50/90 p-2.5 text-[11px] text-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
                  <strong>Quality Check: </strong>
                  {activeImg.quality.warnings.join(' ')}
                </div>
              )}

              {qualityBlockedNotice && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-clinical border border-amber-500 bg-amber-50 p-2.5 text-[11px] text-amber-950 dark:bg-amber-950/70 dark:text-amber-100">
                  <span>{qualityBlockedNotice}</span>
                  <button
                    type="button"
                    onClick={() => void handleRunBackendOcr(true)}
                    className="rounded-full bg-[#5369D9] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#35BDB5]"
                  >
                    {isId ? 'Proses Tetap' : 'Process Anyway'}
                  </button>
                </div>
              )}

              {cameraActive && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-clinical border border-[#63D6CE]/45 bg-[#EAF7FF]/80 px-3 py-1.5 text-[11px] text-[#17234F] dark:bg-[#17234F]/80 dark:text-[#DDF5FF]">
                  <span>
                    {autofocusSupported ? 'Autofocus Continuous Aktif' : 'Fokus Standar'}
                    {cameraResolution ? ` · ${cameraResolution}` : ''}
                  </span>
                  <span className="font-medium">
                    Pastikan tulisan berada dalam fokus · Jangan terlalu dekat · Hindari pantulan cahaya
                  </span>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {queuedImages.map((img, i) => (
                  <div
                    key={img.id}
                    className={`flex items-center gap-1.5 rounded border px-2 py-1 text-[11px] ${
                      i === activeImageIdx ? 'border-[#63D6CE] bg-[#5369D9] text-white font-semibold' : 'border-[var(--sw-border)] bg-[var(--sw-surface)] text-[var(--sw-text-secondary)] hover:border-[#5369D9] hover:text-[var(--sw-text-primary)]'
                    }`}
                  >
                    <button type="button" onClick={() => setActiveImageIdx(i)}>
                      #{i + 1} {img.category}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (img.previewUrl.startsWith('blob:')) {
                          URL.revokeObjectURL(img.previewUrl);
                        }
                        if (
                          img.sourcePreviewUrl.startsWith('blob:') &&
                          img.sourcePreviewUrl !== img.previewUrl
                        ) {
                          URL.revokeObjectURL(img.sourcePreviewUrl);
                        }
                        setQueuedImages((prev) => prev.filter((q) => q.id !== img.id));
                      }}
                      aria-label="Remove queued image"
                      className="text-[var(--sw-text-accent)]"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={processing}
                onClick={() => void handleRunBackendOcr(false)}
                className="w-full rounded-clinical bg-[#5369D9] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#35BDB5] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {processing
                  ? 'Processing Packaging OCR…'
                  : `Submit ${queuedImages.length} Image(s) for OCR Extraction`}
              </button>
            </div>
          )}
        </section>

        {/* RIGHT PANEL: INCI Verification Workspace */}
        <section className="space-y-4">
          {processing && (
            <LoadingState label={processingStage || 'Running OpenCV quality gate & OCR extraction...'} />
          )}
          {backendError && <ErrorState title="OCR Integration Notice" message={backendError} />}

          {!processing && tokens.length === 0 && (
            <EmptyState
              title={language === 'id' ? 'Menunggu Ekstraksi INCI' : 'Awaiting INCI Extraction'}
              description={
                language === 'id'
                  ? 'Ambil atau unggah foto label kemasan lalu klik Proses OCR, atau masukkan daftar bahan secara manual.'
                  : 'Capture or upload a packaging label and click Submit for OCR, or parse an ingredient list manually.'
              }
            />
          )}

          {!processing && tokens.length > 0 && (
            <div className="clinical-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <h2 className="text-sm font-bold text-ink">
                  Extracted INCI Verification ({tokens.length} Tokens)
                </h2>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleOpenBpomCheck}
                    className="inline-flex items-center gap-1 rounded-full border border-[#63D6CE] bg-[#DDF5FF]/80 px-2.5 py-1 text-[11px] font-semibold text-[#17234F] hover:brightness-95 dark:bg-[#17234F] dark:text-[#63D6CE]"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>{detectedBpomNie ? `Cek BPOM (${detectedBpomNie})` : 'Cek BPOM (1-Klik)'}</span>
                  </button>
                  {activeScanId && (
                    <button
                      type="button"
                      onClick={() => void handleRunBackendOcr(false)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Retry OCR</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  value={unknownBrand}
                  onChange={(e) => setUnknownBrand(e.target.value)}
                  placeholder="Optional Brand (if unknown)..."
                  className="rounded-clinical border border-border bg-surface px-3 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={unknownProductName}
                  onChange={(e) => setUnknownProductName(e.target.value)}
                  placeholder="Optional Product Name..."
                  className="rounded-clinical border border-border bg-surface px-3 py-1.5 text-xs"
                />
                <select
                  value={unknownCategory}
                  onChange={(e) => setUnknownCategory(e.target.value as ProductRecord['category'])}
                  aria-label="Product Category"
                  className="rounded-clinical border border-border bg-surface px-3 py-1.5 text-xs"
                >
                  <option value="Cleanser">Cleanser / Micellar / Body Wash</option>
                  <option value="Toner">Toner / Facial Mist</option>
                  <option value="Serum">Serum / Essence / Ampoule / Spot</option>
                  <option value="Moisturizer">Moisturizer / Eye / Hand / Body / Lip</option>
                  <option value="Sunscreen">Sunscreen / UV Protection</option>
                  <option value="Exfoliant">Exfoliant (AHA / BHA / PHA)</option>
                  <option value="Mask">Facial Mask / Sheet Mask</option>
                </select>
              </div>

              {rawExtractedText && (
                <div className="rounded-clinical border border-border bg-surface/60 p-2.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setShowRawText((v) => !v)}
                    className="font-semibold text-[var(--sw-text-accent)] hover:underline"
                  >
                    {showRawText ? 'Hide Raw Packaging OCR Text' : 'View Raw Packaging OCR Text'}
                  </button>
                  {showRawText && (
                    <pre className="mt-2 max-h-28 overflow-auto whitespace-pre-wrap font-mono text-[10px] text-[var(--sw-text-secondary)]">
                      {rawExtractedText}
                    </pre>
                  )}
                </div>
              )}

              <div className="max-h-[380px] space-y-2.5 overflow-y-auto pr-1">
                {tokens.map((tok, idx) => (
                  <div
                    key={`${tok.sequence}-${idx}`}
                    className="rounded-clinical border border-border bg-beige/25 p-3 text-xs space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-mono font-bold text-ink">
                        #{tok.sequence} {tok.user_edited_text || tok.original_ocr_text}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-surface border border-border px-2 py-0.5 text-[10px] font-semibold">
                          {getStatusBadgeLabel(tok.verification_status)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingIdx(idx);
                            setEditDraft(tok.user_edited_text || tok.original_ocr_text);
                          }}
                          className="text-forest font-semibold hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setTokens((prev) =>
                              prev
                                .filter((_, i) => i !== idx)
                                .map((t, k) => ({ ...t, sequence: k + 1 }))
                            )
                          }
                          aria-label="Delete token"
                          className="text-[var(--sw-text-accent)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {editingIdx === idx && (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={editDraft}
                          onChange={(e) => setEditDraft(e.target.value)}
                          className="flex-1 rounded border border-border bg-surface px-2 py-1 font-mono text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setTokens((prev) =>
                              prev.map((t, i) =>
                                i === idx
                                  ? {
                                      ...t,
                                      user_edited_text: editDraft.trim(),
                                      verification_status: 'USER_CORRECTED',
                                      needs_review: false,
                                    }
                                  : t
                              )
                            );
                            setEditingIdx(null);
                          }}
                          className="rounded bg-forest px-2.5 py-1 text-white"
                        >
                          Save
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                      <ConfidenceIndicator
                        label="OCR Confidence"
                        value={Math.round((tok.ocr_confidence ?? 0) * 100)}
                      />
                      <ConfidenceIndicator
                        label="INCI Match"
                        value={Math.round((tok.matching_confidence ?? 0) * 100)}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTokenInput}
                  onChange={(e) => setNewTokenInput(e.target.value)}
                  placeholder="Add missing INCI ingredient..."
                  className="flex-1 rounded-clinical border border-border bg-surface px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = newTokenInput.trim();
                    if (!val) return;
                    setTokens((prev) => [
                      ...prev,
                      {
                        sequence: prev.length + 1,
                        original_ocr_text: val,
                        normalized_candidate: val.toUpperCase(),
                        matched_ingredient_id: null,
                        match_method: 'user_added',
                        ocr_confidence: 1.0,
                        matching_confidence: 0,
                        verification_status: 'USER_CONFIRMED',
                        needs_review: false,
                      },
                    ]);
                    setNewTokenInput('');
                  }}
                  className="rounded-clinical border border-border bg-surface px-3 py-1.5 text-xs font-semibold"
                >
                  + Add
                </button>
              </div>

              <button
                type="button"
                onClick={handleConfirmAll}
                className="inline-flex w-full items-center justify-center gap-2 rounded-clinical bg-[#5369D9] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#35BDB5]"
              >
                <Check className="h-4 w-4" />
                <span>{copy.confirmAndAnalyze}</span>
              </button>
            </div>
          )}
        </section>
      </div>

      {confirmedProduct && (
        <ScanResultSummary
          product={confirmedProduct}
          profile={profile}
          routines={routines}
          language={language}
          ocrStats={{
            totalTokens: tokens.length,
            lowConfidenceCount: tokens.filter((t) => (t.ocr_confidence ?? 1) < 0.7 || t.needs_review).length,
          }}
          onRetakeScan={() => {
            setConfirmedProduct(null);
            setInputTab('camera');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onEditTokens={() => {
            setConfirmedProduct(null);
          }}
          onOpenFullAnalysis={() => navigate('/formula-analysis')}
        />
      )}
    </div>
  );
};
