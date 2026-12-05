import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles, X } from 'lucide-react';
import { LUMI_FEATURE_GUIDES } from '@/data/lumiFeatureGuides';
import { useLumiGuide } from './useLumiGuide';
import { LumiMascot } from '@/components/brand/LumiMascot';
import { LumiSpeechBubble } from '@/components/brand/LumiSpeechBubble';
import { CuteBubbles, FloatingSparkles, TinyHearts } from '@/components/brand/CuteOrnaments';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Buttons';

export const LumiTourModal: React.FC = () => {
  const navigate = useNavigate();
  const { tourOpen, activeIndex, setActiveIndex, closeTour } = useLumiGuide();

  if (!tourOpen) return null;

  const total = LUMI_FEATURE_GUIDES.length;
  const guide = LUMI_FEATURE_GUIDES[activeIndex] || LUMI_FEATURE_GUIDES[0];
  const isFirst = activeIndex === 0;
  const isLast = activeIndex === total - 1;

  const statusTone =
    guide.status === 'operational'
      ? 'border-[var(--sw-border-accent)] bg-[var(--sw-surface-active)] text-[var(--sw-text-accent)]'
      : guide.status === 'demo'
      ? 'border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)] text-[var(--sw-text-lavender)]'
      : 'border-[#A85F7C] bg-[var(--sw-surface-elevated)] text-[var(--sw-text-primary)]';

  const handleStartFeature = () => {
    closeTour(isLast ? 'completed' : 'closed');
    navigate(guide.route);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--sw-canvas)]/80 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Explore SkinWise AI with Lumi"
    >
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-clinical-lg border border-[var(--sw-border-accent)] bg-[var(--sw-surface)] p-5 text-[var(--sw-text-primary)] shadow-elevated sm:p-7">
        <FloatingSparkles className="pointer-events-none absolute right-14 top-4 opacity-70" />
        <CuteBubbles className="pointer-events-none absolute bottom-16 right-4 opacity-50" />

        {/* Header */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--sw-border)] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--sw-border-accent)] bg-[var(--sw-surface-active)] px-3 py-1 text-[11px] font-bold text-[var(--sw-text-accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              Explore with Lumi
            </span>
            <span className="font-mono text-xs font-semibold text-[var(--sw-text-secondary)]">
              {activeIndex + 1} of {total}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => closeTour('skipped')}
              className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--sw-text-secondary)] transition-colors hover:border-[var(--sw-border-accent)] hover:text-[var(--sw-text-primary)]"
            >
              Skip Tour
            </button>
            <button
              type="button"
              onClick={() => closeTour('closed')}
              aria-label="Close feature guide"
              className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-1.5 text-[var(--sw-text-secondary)] transition-colors hover:border-[var(--sw-border-accent)] hover:text-[var(--sw-text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--sw-canvas)]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#A85F7C] via-[#D58AA6] to-[#C9B8DF] transition-all duration-300"
            style={{ width: `${((activeIndex + 1) / total) * 100}%` }}
          />
        </div>

        {/* Lumi + Speech Bubble */}
        <div className="relative z-10 mt-5 grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          <div className="relative flex flex-col items-center justify-center md:col-span-4">
            <TinyHearts className="mb-1 opacity-85" />
            <LumiMascot size="lg" mood={guide.lumiPose} />
          </div>

          <div className="space-y-3 md:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-extrabold tracking-tight text-[var(--sw-text-primary)] sm:text-2xl">
                {guide.title}
              </h2>
              <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusTone}`}>
                {guide.statusLabel}
              </span>
            </div>

            <LumiSpeechBubble title="Kata Lumi" tailSide="left">
              <p className="text-sm font-medium text-[var(--sw-text-primary)]">{guide.summary}</p>
            </LumiSpeechBubble>
          </div>
        </div>

        {/* Structured explanation */}
        <div className="relative z-10 mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/65 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--sw-text-accent)]">
              Apa Fungsinya?
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--sw-text-secondary)]">{guide.whatItDoes}</p>
          </div>

          <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/65 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--sw-text-lavender)]">
              Kenapa Kamu Membutuhkannya?
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--sw-text-secondary)]">{guide.whyNeeded}</p>
          </div>

          <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)]/85 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--sw-text-accent)]">
              Subfitur di Dalamnya
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {guide.subfeatures.map((sub) => (
                <span
                  key={sub}
                  className="rounded-full border border-[var(--sw-border-accent)] bg-[var(--sw-surface)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--sw-text-primary)]"
                >
                  {sub}
                </span>
              ))}
            </div>
            <ol className="mt-2.5 list-decimal space-y-1 pl-4 text-xs text-[var(--sw-text-secondary)]">
              {guide.howToUse.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)]/85 p-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--sw-text-lavender)]">
              Contoh Alur Nyata
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--sw-text-secondary)]">{guide.workflowExample}</p>
            <p className="mt-2 border-t border-[var(--sw-border)] pt-2 text-[11px] text-[var(--sw-text-muted)]">
              <strong>Catatan jujur:</strong> {guide.honestNote}
            </p>
          </div>
        </div>

        {/* Footer controls */}
        <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--sw-border)] pt-4">
          <div className="flex items-center gap-2">
            <SecondaryButton
              type="button"
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              disabled={isFirst}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </SecondaryButton>

            {isLast ? (
              <PrimaryButton type="button" onClick={() => closeTour('completed')}>
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Finish Tour</span>
              </PrimaryButton>
            ) : (
              <PrimaryButton
                type="button"
                onClick={() => setActiveIndex((i) => Math.min(total - 1, i + 1))}
              >
                <span>Next</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </PrimaryButton>
            )}
          </div>

          <PrimaryButton
            type="button"
            onClick={handleStartFeature}
            className="bg-[var(--sw-surface-active)] ring-1 ring-[var(--sw-focus-ring)]/60 hover:bg-[#79445F]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--sw-text-accent)]" />
            <span>Start Feature: {guide.title}</span>
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
};
