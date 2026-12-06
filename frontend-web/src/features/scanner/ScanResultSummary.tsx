import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FlaskConical,
  HelpCircle,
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
  onOpenFullAnalysis?: () => void;
}

export const ScanResultSummary: React.FC<ScanResultSummaryProps> = ({
  product,
  profile,
  routines,
  language,
  onOpenFullAnalysis,
}) => {
  const [viewMode, setViewMode] = useState<'simple' | 'detailed'>('simple');
  const [expandedInci, setExpandedInci] = useState<string | null>(null);
  const copy = UI_COPY[language];

  const summary = useMemo(
    () => buildFriendlyScanSummary(product, profile, routines, language),
    [product, profile, routines, language],
  );

  const verdictStyle =
    summary.verdict === 'suitable'
      ? 'border-[#27B9B0]/60 bg-[#27B9B0]/12 text-[#27B9B0]'
      : summary.verdict === 'caution'
        ? 'border-[#FFE18C]/60 bg-[#FFE18C]/15 text-[#9A4E22] dark:text-[#FFE18C]'
        : summary.verdict === 'not_recommended'
          ? 'border-[#FFB6A1]/60 bg-[#FFB6A1]/15 text-[#9A4E22] dark:text-[#FFB6A1]'
          : 'border-[#8D96F5]/50 bg-[#8D96F5]/12 text-[#5369D9]';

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
      {/* Header + Simple/Detailed Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--sw-border)] pb-3">
        <div>
          <div className="text-sm font-extrabold text-[var(--sw-text-primary)]">{product.name}</div>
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
                      <div className="font-bold text-[var(--sw-text-primary)]">{ing.inciName}</div>
                      <div className="text-[11px] font-semibold text-[var(--sw-text-accent)]">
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

      {/* D. Benefits for Your Skin & E. Things to Watch Out For */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-4 space-y-2">
          <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#27B9B0]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{copy.benefitsForSkin}</span>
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

        <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-4 space-y-2">
          <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#5369D9]">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>{copy.thingsToWatchOut}</span>
          </h3>
          <ul className="space-y-1.5 text-xs text-[var(--sw-text-secondary)]">
            {summary.watchOuts.map((w, i) => (
              <li key={i}>• {w}</li>
            ))}
          </ul>
        </div>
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
