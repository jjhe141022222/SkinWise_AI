import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Camera, RefreshCw, Sparkles, Trash2, Upload } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { LumiMascot } from '@/components/brand/LumiMascot';
import { useAppState } from '@/store/useAppState';
import { optimizeImageForUpload } from '@/services/camera-service';
import { skinAnalysisService, type SkinAnalysisDto } from '@/services/skin-analysis-service';

export const SkinAnalysisPage: React.FC = () => {
  const navigate = useNavigate();
  const { pushToast, authUser, authInitializing, language } = useAppState();
  const isId = language === 'id';

  const [consentGiven, setConsentGiven] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [currentAnalysis, setCurrentAnalysis] = useState<SkinAnalysisDto | null>(null);
  const [history, setHistory] = useState<SkinAnalysisDto[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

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
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFileChange = (file: File | null) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : null);
    setErrorMsg(null);
  };

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Browser camera API is unavailable. Please upload a facial photo instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      streamRef.current = stream;
      setCameraActive(true);
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch (err) {
      setCameraError(
        err instanceof Error
          ? `Camera permission denied or unavailable: ${err.message}`
          : 'Unable to access camera. Please upload a photo instead.'
      );
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `facial-capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
        handleFileChange(file);
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
        setCameraActive(false);
      },
      'image/jpeg',
      0.92
    );
  };

  const handleRunAnalysis = async () => {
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
      const optimized = await optimizeImageForUpload(selectedFile, 'skin_analysis');
      const uploadFile =
        optimized === selectedFile
          ? selectedFile
          : new File([optimized], selectedFile.name || 'facial-capture.jpg', { type: 'image/jpeg' });
      const session = await skinAnalysisService.create(true);
      await skinAnalysisService.uploadImage(session.analysis_id, uploadFile);
      const result = await skinAnalysisService.analyze(session.analysis_id);
      setCurrentAnalysis(result);
      pushToast('Facial image quality check and analysis pipeline completed.', 'success');
      await loadHistory();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Facial analysis failed.');
    } finally {
      setSubmitting(false);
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
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-clinical border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-beige/60">
              <Upload className="h-3.5 w-3.5" />
              <span>Upload Photo</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
              />
            </label>

            <button
              type="button"
              onClick={startCamera}
              className="inline-flex items-center gap-1.5 rounded-clinical border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:bg-beige/60"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Use Camera</span>
            </button>

            {previewUrl && (
              <button
                type="button"
                onClick={() => handleFileChange(null)}
                className="inline-flex items-center gap-1.5 rounded-clinical border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-ink-muted hover:text-ink"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Retake / Clear</span>
              </button>
            )}
          </div>

          {cameraError && (
            <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-3 text-xs text-[var(--sw-text-primary)]">
              {cameraError}
            </div>
          )}

          {cameraActive && (
            <div className="space-y-2">
              <video ref={videoRef} autoPlay playsInline className="w-full rounded-clinical border border-border" />
              <button
                type="button"
                onClick={capturePhoto}
                className="rounded-clinical bg-[#5369D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#35BDB5]"
              >
                Capture Photo
              </button>
            </div>
          )}

          {previewUrl && !cameraActive && (
            <img
              src={previewUrl}
              alt="Facial preview"
              className="max-h-72 w-full rounded-clinical border border-border object-contain bg-beige/20"
            />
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
            className="inline-flex w-full items-center justify-center gap-2 rounded-clinical bg-[#5369D9] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#35BDB5] disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {submitting
                ? isId
                  ? 'Memvalidasi & Menganalisis...'
                  : 'Validating & Analyzing...'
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
