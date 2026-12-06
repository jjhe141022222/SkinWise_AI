import React from 'react';
import { useLocation } from 'react-router-dom';
import { Sparkles, X } from 'lucide-react';
import { getFeatureGuideByRoute } from '@/data/lumiFeatureGuides';
import { useLumiGuide } from './useLumiGuide';
import { LumiMascot } from '@/components/brand/LumiMascot';
import { LumiSpeechBubble } from '@/components/brand/LumiSpeechBubble';
import { CuteBubbles, FloatingSparkles, StarDoodles } from '@/components/brand/CuteOrnaments';
import { PrimaryButton } from '@/components/ui/Buttons';

export const LumiFeatureWelcomeBanner: React.FC<{ alwaysShow?: boolean }> = ({
  alwaysShow = false,
}) => {
  const { pathname } = useLocation();
  const { exploredRoutes, replayingRoute, markFeatureExplored, clearReplayingRoute } = useLumiGuide();

  const guide = getFeatureGuideByRoute(pathname);
  if (!guide) return null;

  const isFirstVisit = !guide.matchPaths.some((p) => exploredRoutes.includes(p));
  const isReplaying = replayingRoute !== null && guide.matchPaths.includes(replayingRoute);

  if (!alwaysShow && !isFirstVisit && !isReplaying) return null;

  const handleDismiss = () => {
    markFeatureExplored(guide.route);
    if (isReplaying) clearReplayingRoute();
  };

  return (
    <section
      aria-label={`Lumi introduction for ${guide.title}`}
      className="relative mb-6 overflow-hidden rounded-clinical-lg border border-[var(--sw-border-accent)] bg-gradient-to-r from-[var(--sw-hero-from)] via-[var(--sw-hero-via)] to-[var(--sw-hero-to)] p-5 shadow-elevated backdrop-blur-md"
    >
      <FloatingSparkles className="pointer-events-none absolute right-12 top-3 opacity-75" />

      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss feature welcome"
        className="absolute right-3.5 top-3.5 z-20 rounded-lg border border-[var(--sw-border-accent)] bg-[var(--sw-surface)]/80 p-1.5 text-[var(--sw-text-secondary)] hover:text-[var(--sw-text-primary)]"
      >
        <X className="h-3.5 w-3.5" />
      </button>

      <div className="relative z-10 grid grid-cols-1 items-center gap-5 md:grid-cols-12">
        <div className="relative flex flex-col items-center justify-center md:col-span-4">
          <CuteBubbles className="pointer-events-none absolute -left-2 bottom-2 hidden opacity-70 sm:block" />
          <StarDoodles className="pointer-events-none absolute right-2 top-0 opacity-75" />
          <FloatingSparkles className="mb-1 opacity-90" />
          <LumiMascot size="feature" mood={guide.lumiPose} />
        </div>

        <div className="space-y-3.5 md:col-span-8">
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <span className="rounded-full border border-[var(--sw-border-accent)] bg-[var(--sw-surface)] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--sw-text-accent)]">
              Mission {String(guide.missionNumber).padStart(2, '0')} · {guide.title}
            </span>
            <span className="rounded-full border border-[var(--sw-border-accent)]/70 bg-[var(--sw-surface-elevated)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--sw-text-lavender)]">
              {guide.statusLabel}
            </span>
          </div>

          <LumiSpeechBubble tailSide="left" className="bg-[var(--sw-surface)]/90">
            <p className="text-xs leading-relaxed text-[var(--sw-text-primary)] sm:text-sm">
              {guide.contextualGreeting}
            </p>
          </LumiSpeechBubble>

          <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
            <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/60 p-3">
              <div className="font-bold text-[var(--sw-text-accent)]">Cara Pakai Singkat</div>
              <p className="mt-1 leading-relaxed text-[var(--sw-text-secondary)]">{guide.howToUse[0]}</p>
            </div>
            <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/60 p-3">
              <div className="font-bold text-[var(--sw-text-lavender)]">Contoh Alur</div>
              <p className="mt-1 leading-relaxed text-[var(--sw-text-secondary)]">{guide.workflowExample}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-[11px] text-[var(--sw-text-muted)]">{guide.honestNote}</p>
            <PrimaryButton type="button" onClick={handleDismiss}>
              <Sparkles className="h-3.5 w-3.5" />
              <span>Let&apos;s Explore</span>
            </PrimaryButton>
          </div>
        </div>
      </div>
    </section>
  );
};
