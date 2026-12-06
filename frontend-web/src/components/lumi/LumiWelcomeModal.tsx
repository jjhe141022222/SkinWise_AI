import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, X } from 'lucide-react';
import { useLumiGuide } from './useLumiGuide';
import { LumiMascot } from '@/components/brand/LumiMascot';
import { LumiSpeechBubble } from '@/components/brand/LumiSpeechBubble';
import {
  CuteBubbles,
  DecorativeFlower,
  FloatingSparkles,
  StarDoodles,
  TinyHearts,
} from '@/components/brand/CuteOrnaments';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Buttons';

export const LumiWelcomeModal: React.FC = () => {
  const navigate = useNavigate();
  const { welcomeOpen, closeWelcome, openTour } = useLumiGuide();

  if (!welcomeOpen) return null;

  const handleStartJourney = () => {
    closeWelcome('started');
    navigate('/overview');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--sw-canvas)]/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Lumi's Beauty Quest"
    >
      <div className="relative w-full max-w-2xl overflow-hidden rounded-clinical-lg border border-[var(--sw-border-accent)] bg-gradient-to-br from-[var(--sw-hero-from)] via-[var(--sw-hero-via)] to-[var(--sw-hero-to)] p-6 text-[var(--sw-text-primary)] shadow-elevated sm:p-8">
        <FloatingSparkles className="pointer-events-none absolute left-6 top-4 opacity-80" />
        <CuteBubbles className="pointer-events-none absolute -right-2 bottom-10 opacity-65" />
        <StarDoodles className="pointer-events-none absolute right-14 top-6 opacity-75" />
        <DecorativeFlower className="pointer-events-none absolute bottom-4 left-6 opacity-60" />

        <button
          type="button"
          onClick={() => closeWelcome('skipped')}
          aria-label="Skip introduction"
          className="absolute right-4 top-4 z-20 rounded-clinical border border-[var(--sw-border-accent)] bg-[var(--sw-surface)]/80 p-1.5 text-[var(--sw-text-secondary)] hover:text-[var(--sw-text-primary)]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative z-10 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
          <div className="flex flex-col items-center justify-center sm:col-span-5">
            <TinyHearts className="mb-1 opacity-90" />
            <LumiMascot size="lg" mood="welcome" />
          </div>

          <div className="space-y-4 sm:col-span-7">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--sw-border-accent)] bg-[var(--sw-surface)] px-3 py-1 text-[11px] font-bold text-[var(--sw-text-accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Lumi&apos;s Beauty Quest</span>
            </div>

            <LumiSpeechBubble title="Hai, Beauty Explorer! Aku Lumi ✨" tailSide="left">
              <p className="text-xs leading-relaxed text-[var(--sw-text-primary)] sm:text-sm">
                Selamat datang di <strong>SkinWise AI</strong>! Aku akan menemanimu mengenal
                kebutuhan kulit, memahami kandungan skincare, memeriksa informasi produk, dan
                membangun rutinitas perawatan kulit.
              </p>
              <p className="mt-2 text-xs font-semibold text-[var(--sw-text-accent)]">
                Siap memulai petualangan skincare kita?
              </p>
            </LumiSpeechBubble>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <PrimaryButton type="button" onClick={handleStartJourney}>
                <Sparkles className="h-4 w-4" />
                <span>Start My Beauty Journey</span>
              </PrimaryButton>
              <SecondaryButton
                type="button"
                onClick={() => {
                  closeWelcome('started');
                  openTour(0);
                }}
              >
                <span>Open 6-Feature Tour</span>
              </SecondaryButton>
              <button
                type="button"
                onClick={() => closeWelcome('skipped')}
                className="px-2 py-1.5 text-xs font-semibold text-[var(--sw-text-muted)] hover:text-[var(--sw-text-primary)]"
              >
                Skip Introduction
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
