import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FlaskConical,
  HelpCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { LumiMascot } from '@/components/brand/LumiMascot';
import { LumiSpeechBubble } from '@/components/brand/LumiSpeechBubble';
import { StatusBadge } from '@/components/ui/Buttons';
import { UI_COPY, type AppLanguage } from '@/i18n/translations';
import type { ProductRecord, RoutineStep, SkinProfile } from '@/types';
import { buildFriendlyScanSummary } from './scanSummaryHelpers';

export interface ScanResultSummaryProps {
  product: ProductRecord;
  profile: SkinProfile;
  routines: RoutineStep[];
  language: AppLanguage;
  ocrStats?: {
    totalTokens: number;
    lowConfidenceCount: number;
  };
  onRetakeScan?: () => void;
  onEditTokens?: () => void;
  onOpenFullAnalysis?: () => void;
}

export const ScanResultSummary: React.FC<ScanResultSummaryProps> = ({
  product,
  profile,
  routines,
  language,
  ocrStats,
  onRetakeScan,
  onEditTokens,
  onOpenFullAnalysis,
}) => {
  const [viewMode, setViewMode] = useState<'simple' | 'detailed'>('simple');
  const [expandedInci, setExpandedInci] = useState<string | null>(null);
  const copy = UI_COPY[language];
  const isId = language === 'id';

  const summary = useMemo(
    () => buildFriendlyScanSummary(product, profile, routines, language),
    [product, profile, routines, language],
  );

  const verdictStyle =
    summary.verdict === 'suitable'
      ? 'border-[#63D6CE] bg-[#DDF5FF]/70 text-[#157A75] dark:bg-[#63D6CE]/15 dark:text-[#63D6CE]'
      : summary.verdict === 'caution'
        ? 'border-[#A5A9F5] bg-[#A5A9F5]/20 text-[#5369D9] dark:text-[#A5A9F5]'
        : summary.verdict === 'not_recommended'
          ? 'border-[#D8B4F8] bg-[#D8B4F8]/20 text-[#5B3799] dark:text-[#D8B4F8]'
          : 'border-[#5369D9]/50 bg-[#DDF5FF]/50 text-[#17234F] dark:bg-[#202A65] dark:text-[#DDF5FF]';

  const lumiMood =
    summary.verdict === 'suitable'
      ? 'happy'
      : summary.verdict === 'caution'
        ? 'explaining'
        : summary.verdict === 'insufficient'
          ? 'curious'
          : 'warning';

  return (
    <div className="clinical-card p-5 space-y-5">
      {/* Header: Ringkasan Produk + Simple/Detailed Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--sw-border)] pb-3">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--sw-text-accent)]">
            {copy.productSummary}
          </div>
          <div className="text-base font-extrabold text-[var(--sw-text-primary)]">{product.name}</div>
          <div className="text-xs text-[var(--sw-text-secondary)]">
            {product.brand} · {product.category}
          </div>
        </div>

        <div className="inline-flex rounded-full border border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)] p-0.5 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setViewMode('simple')}
            className={`rounded-full px-3 py-1 transition-colors ${
              viewMode === 'simple'
                ? 'bg-[#5369D9] text-white'
                : 'text-[var(--sw-text-secondary)] hover:text-[var(--sw-text-primary)]'
            }`}
          >
            {copy.simpleView}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('detailed')}
            className={`rounded-full px-3 py-1 transition-colors ${
              viewMode === 'detailed'
                ? 'bg-[#5369D9] text-white'
                : 'text-[var(--sw-text-secondary)] hover:text-[var(--sw-text-primary)]'
            }`}
          >
            {copy.detailedView}
          </button>
        </div>
      </div>

      {/* A. Quick Verdict + Lumi Explanation */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        <div className={`rounded-clinical border p-4 md:col-span-6 ${verdictStyle}`}>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider">
            {summary.verdict === 'suitable' ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : summary.verdict === 'insufficient' ? (
              <HelpCircle className="h-4 w-4" />
            ) : (
              <AlertTriangle className="h-4 w-4" />
            )}
            <span>{copy.quickVerdict}</span>
          </div>
          <div className="mt-1.5 text-lg font-extrabold text-[var(--sw-text-primary)]">
            {summary.verdictLabel}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[var(--sw-text-secondary)]">
            {summary.verdictReason}
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-3.5 md:col-span-6">
          <LumiMascot size="sm" mood={lumiMood} className="w-12 shrink-0" />
          <LumiSpeechBubble tailSide="left" className="flex-1 bg-[var(--sw-surface)]">
            <p className="text-xs font-medium text-[var(--sw-text-primary)]">{summary.lumiMessage}</p>
          </LumiSpeechBubble>
        </div>
      </div>

      {/* B. What Does This Product Do? */}
      <div className="space-y-2">
        <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--sw-text-accent)]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{copy.whatDoesItDo}</span>
        </h3>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {summary.purposes.map((p, i) => (
            <div
              key={i}
              className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] px-3.5 py-2.5 text-xs text-[var(--sw-text-primary)]"
            >
              • {p}
            </div>
          ))}
        </div>
      </div>

      {/* C. Key Ingredients */}
      {summary.keyIngredients.length > 0 && (
        <div className="space-y-2">
          <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--sw-text-accent)]">
            <FlaskConical className="h-3.5 w-3.5" />
            <span>{copy.keyIngredients}</span>
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {summary.keyIngredients.map((ing) => {
              const isOpen = viewMode === 'detailed' || expandedInci === ing.inciName;
              return (
                <div
                  key={ing.inciName}
                  className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-3.5 text-xs space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-[var(--sw-text-primary)]">{ing.inciName}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            ing.identified
                              ? 'bg-[#63D6CE]/20 text-[#157A75] dark:text-[#63D6CE]'
                              : 'bg-[#A5A9F5]/20 text-[var(--sw-text-muted)]'
                          }`}
                        >
                          {ing.identified ? copy.identifiedLabel : copy.unidentifiedLabel}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] font-semibold text-[var(--sw-text-accent)]">
                        {ing.simpleRole}
                      </div>
                    </div>
                    {viewMode === 'simple' && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedInci((curr) => (curr === ing.inciName ? null : ing.inciName))
                        }
                        className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#5369D9] hover:underline"
                      >
                        <span>{isOpen ? copy.showLess : copy.learnMore}</span>
                        {isOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                      </button>
                    )}
                  </div>
                  <p className="text-[var(--sw-text-secondary)]">{ing.benefit}</p>
                  {isOpen && (
                    <div className="space-y-1 border-t border-[var(--sw-border)] pt-2 text-[11px] text-[var(--sw-text-secondary)]">
                      <div>
                        <strong className="text-[var(--sw-text-primary)]">Note:</strong> {ing.precaution}
                      </div>
                      {viewMode === 'detailed' && (
                        <div className="font-mono text-[10px] text-[var(--sw-text-muted)]">
                          {ing.technicalNote}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* D. Kesimpulan untuk Pengguna & Hal yang Perlu Diperhatikan */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-4 space-y-2">
          <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--sw-text-accent)]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{copy.userSummary}</span>
          </h3>
          <div className="space-y-2">
            {summary.profileBenefits.map((b, i) => (
              <div key={i} className="text-xs">
                <StatusBadge tone="powder" className="mb-1">
                  {b.label}
                </StatusBadge>
                <p className="text-[var(--sw-text-secondary)]">{b.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-4 space-y-2.5">
          <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5369D9] dark:text-[#A5A9F5]">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>{copy.thingsToWatchOut}</span>
          </h3>
          {summary.riskIngredients.length > 0 && (
            <div className="space-y-1.5">
              {summary.riskIngredients.map((ri, idx) => (
                <div
                  key={`${ri.name}-${idx}`}
                  className="rounded-md border border-[#A5A9F5]/40 bg-[var(--sw-surface)] px-2.5 py-1.5 text-xs"
                >
                  <span className="font-bold text-[var(--sw-text-primary)]">{ri.name}:</span>{' '}
                  <span className="text-[var(--sw-text-secondary)]">{ri.reason}</span>
                </div>
              ))}
            </div>
          )}
          <ul className="space-y-1.5 text-xs text-[var(--sw-text-secondary)]">
            {summary.watchOuts.map((w, i) => (
              <li key={i}>• {w}</li>
            ))}
          </ul>
          <p className="text-[11px] italic text-[var(--sw-text-muted)]">{copy.nonJudgmentDisclaimer}</p>
        </div>
      </div>

      {/* E. Kualitas Hasil Scan & Cakupan Data */}
      <div className="rounded-clinical border border-[#A5A9F5]/45 bg-[var(--sw-surface-elevated)] p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--sw-text-primary)]">
            {copy.scanQualityTitle}
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="rounded-full border border-[#63D6CE]/50 bg-[#DDF5FF]/70 px-2.5 py-0.5 font-semibold text-[#17234F] dark:bg-[#17234F] dark:text-[#63D6CE]">
              {summary.identifiedCount} {copy.identifiedLabel}
            </span>
            {summary.unidentifiedCount > 0 && (
              <span className="rounded-full border border-[var(--sw-border)] bg-[var(--sw-surface)] px-2.5 py-0.5 font-semibold text-[var(--sw-text-secondary)]">
                {summary.unidentifiedCount} {copy.unidentifiedLabel}
              </span>
            )}
          </div>
        </div>
        <p className="text-xs text-[var(--sw-text-secondary)]">
          {ocrStats && ocrStats.lowConfidenceCount > 0
            ? isId
              ? `${ocrStats.lowConfidenceCount} dari ${ocrStats.totalTokens} teks bahan terbaca dengan keyakinan rendah atau perlu dicek ulang. Sebaiknya periksa kembali daftar bahan sebelum menyimpulkan hasil.`
              : `${ocrStats.lowConfidenceCount} of ${ocrStats.totalTokens} detected ingredient tokens had lower OCR confidence. Please verify the text before relying on the result.`
            : summary.unidentifiedCount > 0
              ? isId
                ? 'Sebagian bahan tercantum di kemasan belum memiliki deskripsi lengkap di kamus lokal. Data yang belum tersedia tidak ditebak secara otomatis.'
                : 'Some packaging ingredients do not yet have detailed descriptions in the local reference. Missing details are not guessed.'
              : isId
                ? 'Daftar bahan utama terbaca dengan baik dan terhubung dengan kamus kandungan SkinWise AI.'
                : 'Key detected ingredients were matched cleanly against the SkinWise AI reference.'}
        </p>
        {(onRetakeScan || onEditTokens) && (
          <div className="flex flex-wrap gap-2 pt-1">
            {onRetakeScan && (
              <button
                type="button"
                onClick={onRetakeScan}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--sw-border-accent)] bg-[var(--sw-surface)] px-3 py-1 text-[11px] font-semibold text-[var(--sw-text-primary)] hover:bg-[var(--sw-surface-active)]"
              >
                <RefreshCw className="h-3 w-3" />
                <span>{copy.rescanLabel}</span>
              </button>
            )}
            {onEditTokens && (
              <button
                type="button"
                onClick={onEditTokens}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#5369D9]/50 bg-[#5369D9] px-3 py-1 text-[11px] font-semibold text-white hover:brightness-105"
              >
                <span>{copy.editInciLabel}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* F. How to Use It */}
      <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-4 space-y-2">
        <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--sw-text-accent)]">
          <Clock className="h-3.5 w-3.5" />
          <span>{copy.howToUse}</span>
        </h3>
        <ul className="space-y-1 text-xs text-[var(--sw-text-secondary)]">
          {summary.usageSteps.map((u, i) => (
            <li key={i}>• {u}</li>
          ))}
        </ul>
      </div>

      {/* Detailed Technical Block */}
      {viewMode === 'detailed' && (
        <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/60 p-3.5 text-[11px] text-[var(--sw-text-secondary)] space-y-1">
          <div>
            <strong>BPOM / Verification:</strong> {product.bpomStatus} · <strong>pH:</strong>{' '}
            {product.estimatedPhWindow}
          </div>
          <div>
            <strong>Full INCI ({product.inciList.length}):</strong>{' '}
            {product.inciList.join(', ') || 'Not listed'}
          </div>
        </div>
      )}

      {onOpenFullAnalysis && (
        <button
          type="button"
          onClick={onOpenFullAnalysis}
          className="text-xs font-bold text-[var(--sw-text-accent)] hover:underline"
        >
          {copy.openFullAnalysis}
        </button>
      )}
    </div>
  );
};
