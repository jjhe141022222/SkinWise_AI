import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  Check,
  FileText,
  Flashlight,
  QrCode,
  RefreshCw,
  RotateCw,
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
import { BrowserCameraController, rotateImageBlob90, type CameraFacingMode } from '@/services/camera-service';
import { barcodeService } from '@/services/barcode-service';
import { scannerService, type CaptureCategory } from '@/services/scanner-service';
import { getStatusBadgeLabel, type OcrTokenDto } from '@/services/ocr-service';

interface QueuedPackagingImage {
  id: string;
  category: CaptureCategory;
  blob: Blob;
  previewUrl: string;
  name: string;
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
  const { addCustomProduct, pushToast } = useAppState();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraRef = useRef(new BrowserCameraController());

  const [inputTab, setInputTab] = useState('camera');
  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<CameraFacingMode>('environment');
  const [torchSupported, setTorchSupported] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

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

  const [processing, setProcessing] = useState(false);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [activeScanId, setActiveScanId] = useState<string | null>(null);
  const [tokens, setTokens] = useState<OcrTokenDto[]>([]);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState('');
  const [newTokenInput, setNewTokenInput] = useState('');

  // Stop camera hardware stream whenever user leaves Universal Scanner or switches tabs
  useEffect(() => {
    const cam = cameraRef.current;
    const vid = videoRef.current;
    return () => {
      cam.stop(vid);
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
    const res = await cameraRef.current.start(videoRef.current, mode);
    if (!res.ok) {
      setCameraActive(false);
      setTorchSupported(false);
      setCameraError(`${res.errorTitle}: ${res.errorMessage}`);
      pushToast(res.errorTitle || 'Camera unavailable', 'error');
      return;
    }
    setFacingMode(res.facingMode);
    setTorchSupported(res.torchSupported);
    setCameraActive(true);
    pushToast(`Camera active (${res.facingMode === 'environment' ? 'Rear' : 'Front'}).`, 'success');
  };

  const handleCaptureImage = async () => {
    if (!videoRef.current) return;
    const shot = await cameraRef.current.captureBlob(videoRef.current);
    if (!shot) {
      pushToast('Camera frame is not ready yet.', 'warning');
      return;
    }
    const item: QueuedPackagingImage = {
      id: `img-${Date.now()}`,
      category: captureCategory,
      blob: shot.blob,
      previewUrl: shot.previewUrl,
      name: `${captureCategory}_${queuedImages.length + 1}.jpg`,
    };
    setQueuedImages((prev) => {
      const next = [...prev, item];
      setActiveImageIdx(next.length - 1);
      return next;
    });
    pushToast(`Captured ${captureCategory} frame.`, 'success');
  };

  const handleUploadFiles = (files: FileList | null) => {
    if (!files) return;
    const added: QueuedPackagingImage[] = [];
    Array.from(files).forEach((f, idx) => {
      added.push({
        id: `up-${Date.now()}-${idx}`,
        category: captureCategory,
        blob: f,
        previewUrl: URL.createObjectURL(f),
        name: f.name,
      });
    });
    setQueuedImages((prev) => [...prev, ...added]);
    pushToast(`Queued ${added.length} packaging image(s).`, 'success');
  };

  const handleRotateActive = async () => {
    const target = queuedImages[activeImageIdx];
    if (!target) return;
    const rotated = await rotateImageBlob90(target.blob);
    setQueuedImages((prev) =>
      prev.map((img, i) =>
        i === activeImageIdx ? { ...img, blob: rotated.blob, previewUrl: rotated.previewUrl } : img
      )
    );
    pushToast('Rotated selected image 90°.', 'info');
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

  const handleRunBackendOcr = async () => {
    if (queuedImages.length === 0) {
      pushToast('Capture or upload at least one packaging image first.', 'warning');
      return;
    }
    setProcessing(true);
    setBackendError(null);
    try {
      const scan = await scannerService.createScan({
        input_method: inputTab === 'camera' ? 'camera' : 'upload',
        detected_barcode: barcodeInput.trim() || undefined,
      });
      setActiveScanId(scan.id);
      for (let i = 0; i < queuedImages.length; i++) {
        const img = queuedImages[i];
        await scannerService.uploadScanImage(scan.id, img.blob, img.category, i + 1);
      }
      await scannerService.processScan(scan.id, true);
      const exts = await scannerService.getExtractions(scan.id);
      const latestTokens = exts[0]?.tokens || [];
      setTokens(latestTokens);
      pushToast(`OCR extracted ${latestTokens.length} INCI candidate(s).`, 'success');
    } catch (err) {
      setBackendError(
        `Backend OCR service error or unauthenticated session: ${(err as Error).message}. You can still parse ingredients via Manual INCI Input.`
      );
    } finally {
      setProcessing(false);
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
    addCustomProduct({
      id: activeScanId || `scan-${Date.now()}`,
      name: unknownProductName.trim() || 'Scanned Unknown Product (Unverified)',
      brand: unknownBrand.trim() || 'Unverified Brand',
      category: 'Serum',
      priceRangeIdr: 'Undisclosed',
      bpomStatus: 'pending',
      inciList: tokens.map((t) => t.user_edited_text || t.original_ocr_text),
      keyActives: tokens.slice(0, 3).map((t) => t.user_edited_text || t.original_ocr_text),
      heoBalance: { humectant: 50, emollient: 35, occlusive: 15 },
      estimatedPhWindow: 'Requires laboratory evaluation',
      potentialConcerns: ['User-confirmed INCI extraction'],
      isDemo: false,
      isUnknownProduct: true,
    });
    pushToast('Confirmed INCI list saved. Opening Formula Analysis.', 'success');
    navigate('/formula-analysis');
  };

  const activeImg = queuedImages[activeImageIdx] || null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Universal Skincare Scanner & OCR"
        description="Multi-angle camera capture, OpenCV quality gating, PaddleOCR/EasyOCR extraction, barcode lookup, and human-in-the-loop INCI verification."
        badge="PHASE 3 INTEGRATED"
        breadcrumbs={[{ label: 'Workspace' }, { label: 'Universal Scanner' }]}
      />

      <Tabs
        activeTab={inputTab}
        onChange={setInputTab}
        tabs={[
          { id: 'camera', label: 'Live Camera', icon: <Camera className="h-3.5 w-3.5" /> },
          { id: 'upload', label: 'Upload Images', icon: <Upload className="h-3.5 w-3.5" /> },
          { id: 'barcode', label: 'Barcode / QR', icon: <QrCode className="h-3.5 w-3.5" /> },
          { id: 'manual', label: 'Manual INCI Fallback', icon: <FileText className="h-3.5 w-3.5" /> },
        ]}
      />

      <div className="clinical-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-ink">Capture Category:</span>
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

              <div className="flex flex-wrap gap-2">
                {!cameraActive ? (
                  <button
                    type="button"
                    onClick={() => startCamera()}
                    className="inline-flex items-center gap-1.5 rounded-clinical bg-forest px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-deep"
                  >
                    <Camera className="h-4 w-4" />
                    <span>Start Camera</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleCaptureImage}
                      className="inline-flex items-center gap-1.5 rounded-clinical bg-forest px-3.5 py-2 text-xs font-semibold text-white hover:bg-forest-deep"
                    >
                      <Camera className="h-4 w-4" />
                      <span>Capture {captureCategory}</span>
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
                  className="rounded-clinical bg-[#A85F7C] px-4 py-2 text-xs font-semibold text-white"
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
                className="rounded-clinical bg-[#A85F7C] px-4 py-2 text-xs font-semibold text-white"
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
                    onClick={handleRotateActive}
                    className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-[11px] hover:bg-beige/60"
                  >
                    <RotateCw className="h-3 w-3" />
                    <span>Rotate 90°</span>
                  </button>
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

              <div className="flex flex-wrap gap-2">
                {queuedImages.map((img, i) => (
                  <div
                    key={img.id}
                    className={`flex items-center gap-1.5 rounded border px-2 py-1 text-[11px] ${
                      i === activeImageIdx ? 'border-[#E9B7C7] bg-[#79445F] text-white font-semibold' : 'border-[var(--sw-border)] bg-[var(--sw-surface)] text-[var(--sw-text-secondary)] hover:border-[#A85F7C] hover:text-white'
                    }`}
                  >
                    <button type="button" onClick={() => setActiveImageIdx(i)}>
                      #{i + 1} {img.category}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setQueuedImages((prev) => prev.filter((q) => q.id !== img.id))
                      }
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
                onClick={handleRunBackendOcr}
                className="w-full rounded-clinical bg-[#A85F7C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#D58AA6]"
              >
                Submit {queuedImages.length} Image(s) for PaddleOCR Extraction
              </button>
            </div>
          )}
        </section>

        {/* RIGHT PANEL: INCI Verification Workspace */}
        <section className="space-y-4">
          {processing && <LoadingState label="Running OpenCV quality gate & OCR extraction..." />}
          {backendError && <ErrorState title="OCR Integration Notice" message={backendError} />}

          {!processing && tokens.length === 0 && (
            <EmptyState
              title="Awaiting INCI Extraction"
              description="Capture or upload a packaging label and click Submit for OCR, or parse an ingredient list manually."
            />
          )}

          {!processing && tokens.length > 0 && (
            <div className="clinical-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <h2 className="text-sm font-bold text-ink">
                  Extracted INCI Verification ({tokens.length} Tokens)
                </h2>
                {activeScanId && (
                  <button
                    type="button"
                    onClick={handleRunBackendOcr}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Retry OCR</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={unknownBrand}
                  onChange={(e) => setUnknownBrand(e.target.value)}
                  placeholder="Optional Brand (if unknown product)..."
                  className="rounded-clinical border border-border bg-surface px-3 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={unknownProductName}
                  onChange={(e) => setUnknownProductName(e.target.value)}
                  placeholder="Optional Product Name..."
                  className="rounded-clinical border border-border bg-surface px-3 py-1.5 text-xs"
                />
              </div>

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
                className="inline-flex w-full items-center justify-center gap-2 rounded-clinical bg-[#A85F7C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#D58AA6]"
              >
                <Check className="h-4 w-4" />
                <span>Confirm Ingredient List &amp; Analyze Formula</span>
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
