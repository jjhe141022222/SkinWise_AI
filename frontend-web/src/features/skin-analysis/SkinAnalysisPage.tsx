import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Camera, RefreshCw, Sparkles, SwitchCamera, Trash2, Upload } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { LumiMascot } from '@/components/brand/LumiMascot';
import { useAppState } from '@/store/useAppState';
import {
  BrowserCameraController,
  assessImageQuality,
  optimizeImageForUpload,
  type CameraFacingMode,
  type ImageQualityReport,
} from '@/services/camera-service';
import { skinAnalysisService, type SkinAnalysisDto } from '@/services/skin-analysis-service';

export const SkinAnalysisPage: React.FC = () => {
  const navigate = useNavigate();
  const { pushToast, authUser, authInitializing, language } = useAppState();
  const isId = language === 'id';

  const [consentGiven, setConsentGiven] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [qualityReport, setQualityReport] = useState<ImageQualityReport | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [facingMode, setFacingMode] = useState<CameraFacingMode>('user');
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [currentAnalysis, setCurrentAnalysis] = useState<SkinAnalysisDto | null>(null);
  const [history, setHistory] = useState<SkinAnalysisDto[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [analysisStage, setAnalysisStage] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraRef = useRef(new BrowserCameraController());
  const previewUrlRef = useRef<string | null>(null);

  const loadHistory = async () => {
    try {
      const res = await skinAnalysisService.list();
      setHistory(res.items);
    } catch {
      setHistory([]);
    }
  };

  useEffect(() => {
    if (authInitializing) return;
    if (!authUser) {
      setHistory([]);
      return;
    }
    loadHistory();
  }, [authUser, authInitializing]);

  useEffect(() => {
    previewUrlRef.current = previewUrl;
  }, [previewUrl]);

  useEffect(() => {
    const cam = cameraRef.current;
    const vid = videoRef.current;
    return () => {
      cam.stop(vid);
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  const handleFileChange = (file: File | null) => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    setSelectedFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
    setQualityReport(null);
    setErrorMsg(null);
    if (file) {
      assessImageQuality(file).then((rep) => {
        if (rep) setQualityReport(rep);
      });
    }
  };

  const startCamera = async (mode: CameraFacingMode = facingMode) => {
    if (!videoRef.current || cameraStarting) return;
    setCameraError(null);
    setCameraStarting(true);
    const res = await cameraRef.current.start(videoRef.current, mode, {
      onStreamEnded: () => {
        setCameraActive(false);
        setCameraError('Camera stream was interrupted. Tap Retry Camera or upload a photo.');
      },
    });
    setCameraStarting(false);
    if (!res.ok) {
      setCameraActive(false);
      setCameraError(`${res.errorTitle ? `${res.errorTitle}: ` : ''}${res.errorMessage || 'Unable to access camera.'}`);
      return;
    }
    setFacingMode(res.facingMode);
    setCameraActive(true);
  };

  const capturePhoto = async () => {
    if (!videoRef.current) return;
    const shot = await cameraRef.current.captureBlob(videoRef.current, 1024);
    if (!shot) {
      setCameraError('Camera frame is not ready yet. Please wait a moment and try again.');
      return;
    }
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    const file = new File([shot.blob], `facial-capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
    setSelectedFile(file);
    setPreviewUrl(shot.previewUrl);
    setErrorMsg(null);
    cameraRef.current.stop(videoRef.current);
    setCameraActive(false);
    const rep = await assessImageQuality(shot.blob);
    if (rep) setQualityReport(rep);
  };

  const handleRunAnalysis = async () => {
    if (submitting) return;
    if (!consentGiven) {
      setErrorMsg('Please confirm explicit consent before uploading and analyzing your facial photo.');
      return;
    }
    if (!selectedFile) {
      setErrorMsg('Select or capture a facial image first.');
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    try {
      setAnalysisStage(isId ? 'Mengoptimalkan foto wajah...' : 'Optimizing facial image...');
      const optimized = await optimizeImageForUpload(selectedFile, 'skin_analysis');
      const uploadFile =
        optimized === selectedFile
          ? selectedFile
          : new File([optimized], selectedFile.name || 'facial-capture.jpg', { type: 'image/jpeg' });
      setAnalysisStage(isId ? 'Membuat sesi analisis privat...' : 'Creating private analysis session...');
      const session = await skinAnalysisService.create(true);
      setAnalysisStage(isId ? 'Mengunggah foto terenkripsi...' : 'Uploading encrypted facial photo...');
      await skinAnalysisService.uploadImage(session.analysis_id, uploadFile);
      setAnalysisStage(isId ? 'Mengevaluasi kualitas & kondisi kulit...' : 'Running OpenCV quality & skin observation...');
      const result = await skinAnalysisService.analyze(session.analysis_id);
      setCurrentAnalysis(result);
      pushToast('Facial image quality check and analysis pipeline completed.', 'success');
      await loadHistory();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Facial analysis failed.');
    } finally {
      setSubmitting(false);
      setAnalysisStage('');
    }
  };

  const handleDelete = async (analysisId: string) => {
    try {
      await skinAnalysisService.remove(analysisId);
      if (currentAnalysis?.analysis_id === analysisId) setCurrentAnalysis(null);
      await loadHistory();
      pushToast('Facial analysis and private image deleted.', 'info');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Unable to delete analysis.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Facial Skin Analysis"
        description="Upload or capture a clear front-facing photo for OpenCV quality/face validation, modular concern inference, and personalized Phase 8 recommendations."
        badge="PHASE 9 · NON-DIAGNOSTIC"
        breadcrumbs={[{ label: 'Workspace' }, { label: 'Facial Skin Analysis' }]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="clinical-card p-5 space-y-4">
          <h2 className="text-sm font-bold text-ink">1. Capture or Upload Facial Photo</h2>

          <label className="flex items-start gap-2 rounded-clinical border border-border bg-beige/40 p-3 text-xs text-ink">
            <input
              type="checkbox"
              checked={consentGiven}
              onChange={(e) => setConsentGiven(e.target.checked)}
              className="mt-0.5"
            />
            <span>
              I explicitly consent to private, encrypted-at-rest storage of this photo for my personal
              skin analysis only (never used for model training without separate consent).
            </span>
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => startCamera()}
              disabled={cameraStarting}
              className="inline-flex items-center gap-1.5 rounded-clinical bg-[#5369D9] px-3.5 py-2 text-xs font-semibold text-white hover:brightness-105 disabled:opacity-60"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>{cameraStarting ? (isId ? 'Membuka Kamera...' : 'Starting Camera...') : isId ? 'Buka Kamera' : 'Use Camera'}</span>
            </button>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-clinical border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-beige/60">
              <Upload className="h-3.5 w-3.5" />
              <span>{isId ? 'Unggah Foto' : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
              />
            </label>

            {previewUrl && (
              <button
                type="button"
                onClick={() => {
                  handleFileChange(null);
                  startCamera();
                }}
                className="inline-flex items-center gap-1.5 rounded-clinical border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-ink-muted hover:text-ink"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{isId ? 'Ulangi Foto' : 'Retake'}</span>
              </button>
            )}
          </div>

          {cameraError && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-clinical border border-[#5369D9] bg-[var(--sw-surface-elevated)] p-3 text-xs text-[var(--sw-text-primary)]">
              <span>{cameraError}</span>
              <button
                type="button"
                onClick={() => startCamera()}
                className="rounded-md bg-[#5369D9] px-2.5 py-1 text-[11px] font-semibold text-white"
              >
                {isId ? 'Coba Lagi' : 'Retry'}
              </button>
            </div>
          )}

          <div className={cameraActive ? 'space-y-3' : 'hidden'}>
            <div className="relative overflow-hidden rounded-clinical border border-[#63D6CE]/60 bg-[#17234F]">
              <video ref={videoRef} autoPlay playsInline muted className="aspect-video w-full object-cover" />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-[76%] w-[46%] rounded-full border-2 border-dashed border-[#63D6CE]/85 shadow-[0_0_0_9999px_rgba(23,35,79,0.22)]" />
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-2 text-center text-[11px] font-medium text-[#DDF5FF]">
                {isId
                  ? 'Posisikan wajah di dalam bingkai oval · Pastikan pencahayaan terang & merata'
                  : 'Center face inside the oval guide · Use bright, even front lighting'}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={capturePhoto}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#5369D9] to-[#28A9A2] px-5 py-2.5 text-xs font-semibold text-white shadow-md hover:brightness-105"
              >
                <Camera className="h-4 w-4" />
                <span>{isId ? 'Ambil Foto Wajah' : 'Capture Photo'}</span>
              </button>
              <button
                type="button"
                onClick={() => startCamera(facingMode === 'user' ? 'environment' : 'user')}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-2.5 text-xs font-semibold text-ink"
              >
                <SwitchCamera className="h-4 w-4" />
                <span>{isId ? 'Ganti Kamera' : 'Switch'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  cameraRef.current.stop(videoRef.current);
                  setCameraActive(false);
                }}
                className="rounded-full border border-border px-3.5 py-2.5 text-xs font-semibold text-ink-muted"
              >
                {isId ? 'Tutup' : 'Stop'}
              </button>
            </div>
          </div>

          {previewUrl && !cameraActive && (
            <div className="space-y-2">
              <img
                src={previewUrl}
                alt="Facial preview"
                className="max-h-72 w-full rounded-clinical border border-border object-contain bg-beige/20"
              />
              {qualityReport && qualityReport.warnings.length > 0 && (
                <div className="rounded-clinical border border-amber-400/70 bg-amber-50/90 p-2.5 text-[11px] text-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
                  <strong>{isId ? 'Saran Kualitas Foto: ' : 'Photo Quality Check: '}</strong>
                  {qualityReport.warnings.join(' ')}
                </div>
              )}
            </div>
          )}

          {errorMsg && (
            <div className="rounded-clinical border border-[#5369D9] bg-[var(--sw-surface-elevated)] p-3 text-xs text-[var(--sw-text-primary)] flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleRunAnalysis}
            disabled={submitting || !selectedFile}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#5369D9] to-[#28A9A2] px-4 py-2.5 text-xs font-semibold text-white hover:brightness-105 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {submitting
                ? analysisStage || (isId ? 'Memvalidasi & Menganalisis...' : 'Validating & Analyzing...')
                : isId
                  ? 'Kirim untuk Analisis Wajah'
                  : 'Submit for Facial Analysis'}
            </span>
          </button>
        </section>

        <section className="clinical-card p-5 space-y-4">
          <h2 className="text-sm font-bold text-ink">2. Analysis Results &amp; Personalized Insights</h2>

          {!currentAnalysis ? (
            <div className="flex flex-col items-center justify-center rounded-clinical border border-dashed border-powder/70 bg-mint-subtle/30 p-6 text-center">
              <LumiMascot size="md" mood="curious" />
              <p className="mt-3 max-w-sm text-xs leading-relaxed text-ink-muted">
                Submit a front-facing photo in even lighting. OpenCV verifies resolution, blur,
                brightness, and single-face framing before running inference.
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded bg-mint-subtle px-2.5 py-1 font-semibold text-forest">
                  Status: {currentAnalysis.status}
                </span>
                <span className="font-mono text-ink-muted">
                  Provider: {currentAnalysis.provider_name}
                </span>
              </div>

              {currentAnalysis.status === 'inference_unavailable' && (
                <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-3 text-[var(--sw-text-primary)]">
                  <strong>Model Inference Unavailable:</strong> Image quality &amp; face detection
                  succeeded, but no external AI vision key or trained concern model is configured.
                  No fake skin scores were generated; insights fall back to your Phase 5 SkinProfile.
                </div>
              )}

              {currentAnalysis.findings.length > 0 && (
                <div className="space-y-2">
                  <div className="font-bold text-ink">Image-Observable Findings</div>
                  {currentAnalysis.findings.map((f) => (
                    <div key={f.id} className="rounded-clinical border border-border bg-beige/30 p-3">
                      <div className="flex justify-between font-semibold text-ink">
                        <span>{f.concern_key.replace(/_/g, ' ')}</span>
                        <span>{f.confidence_score ? `${Math.round(f.confidence_score * 100)}%` : 'N/A'}</span>
                      </div>
                      <p className="mt-1 text-ink-muted">{f.explanation}</p>
                    </div>
                  ))}
                </div>
              )}

              {currentAnalysis.insights.length > 0 && (
                <div className="space-y-2">
                  <div className="font-bold text-ink">Personalized Insights</div>
                  {currentAnalysis.insights.map((ins, i) => (
                    <div key={i} className="rounded-clinical border border-border bg-surface p-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <strong className="text-ink">{ins.concern}</strong>
                        <span className="rounded bg-beige px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
                          {ins.observation_source}
                        </span>
                      </div>
                      <p className="text-ink-muted">{ins.explanation}</p>
                      <p className="text-forest">{ins.suggested_approach}</p>
                      <p className="text-[11px] text-ink-muted">{ins.limitations}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => navigate('/recommendations')}
                  className="rounded-clinical bg-forest px-3.5 py-2 font-semibold text-white hover:bg-forest-deep"
                >
                  View Catalog Recommendations
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/routine-builder')}
                  className="rounded-clinical border border-border bg-surface px-3.5 py-2 font-semibold text-ink hover:bg-beige/60"
                >
                  Open Routine Builder
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <section className="clinical-card p-5 space-y-3 text-xs">
        <h3 className="text-sm font-bold text-ink">Saved Facial Analysis History ({history.length})</h3>
        {history.length === 0 ? (
          <p className="text-ink-muted">No saved facial analyses yet.</p>
        ) : (
          <div className="space-y-2">
            {history.map((item) => (
              <div
                key={item.analysis_id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-clinical border border-border bg-beige/30 p-3"
              >
                <div>
                  <div className="font-semibold text-ink">
                    {item.created_at?.slice(0, 10) || 'Recent'} · {item.status} ({item.provider_name})
                  </div>
                  <div className="text-[11px] text-ink-muted">
                    Brightness: {String(item.quality_metrics?.brightness ?? 'N/A')} · Sharpness:{' '}
                    {String(item.quality_metrics?.sharpness ?? 'N/A')}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentAnalysis(item)}
                    className="font-semibold text-forest hover:underline"
                  >
                    Inspect
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.analysis_id)}
                    aria-label="Delete facial analysis"
                    className="text-ink-muted hover:text-[var(--sw-text-accent)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
