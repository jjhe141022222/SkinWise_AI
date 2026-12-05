import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useLumiGuide } from './useLumiGuide';
import { SkinWiseLogo } from '@/components/brand/SkinWiseLogo';
import { LumiMascot } from '@/components/brand/LumiMascot';
import { LumiSpeechBubble } from '@/components/brand/LumiSpeechBubble';
import {
  CuteBubbles,
  DecorativeFlower,
  FloatingSparkles,
  FloatingStars,
  StarDoodles,
  TinyHearts,
} from '@/components/brand/CuteOrnaments';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Buttons';

export const BrandIntroSplash: React.FC = () => {
  const navigate = useNavigate();
  const { splashOpen, isReturningUser, closeSplash } = useLumiGuide();
  const [stage, setStage] = useState<'logo' | 'lumi'>('logo');

  useEffect(() => {
    if (!splashOpen) return;
    setStage('logo');

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const delay = prefersReduced ? 200 : isReturningUser ? 550 : 1100;

    const timer = window.setTimeout(() => {
      setStage('lumi');
    }, delay);

    return () => window.clearTimeout(timer);
  }, [splashOpen, isReturningUser]);

  if (!splashOpen) return null;

  const handleAction = (action: 'start' | 'skip') => {
    closeSplash(action);
    navigate('/overview');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="SkinWise AI Opening Experience"
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center overflow-y-auto bg-gradient-to-br from-[#211923] via-[#352432] to-[#493044] p-5 text-[var(--sw-text-primary)]"
    >
      {/* Decorative ambient ornaments */}
      <FloatingSparkles className="pointer-events-none fixed left-6 top-16 opacity-75 sm:left-14" />
      <FloatingStars className="pointer-events-none fixed right-8 top-24 opacity-75 sm:right-20" />
      <CuteBubbles className="pointer-events-none fixed bottom-10 left-8 opacity-65 sm:left-16" />
      <DecorativeFlower className="pointer-events-none fixed bottom-12 right-10 opacity-60 sm:right-20" />

      {/* Top bar: Official Logo (during stage 2) + Always-visible Skip Intro */}
      <div className="fixed inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-4 sm:px-8">
        <div className={`transition-opacity duration-300 ${stage === 'lumi' ? 'opacity-100' : 'opacity-0'}`}>
          <SkinWiseLogo variant="dark" />
        </div>
        <button
          type="button"
          onClick={() => handleAction('skip')}
          className="rounded-full border border-[var(--sw-border-accent)] bg-[var(--sw-surface)]/90 px-4 py-1.5 text-xs font-semibold text-[var(--sw-text-secondary)] shadow-sm transition-colors hover:border-[#E9B7C7] hover:bg-[var(--sw-surface-active)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)]"
        >
          Skip Intro
        </button>
      </div>

      {/* Stage 1: Official Brand Reveal */}
      {stage === 'logo' && (
        <div className="relative z-10 flex flex-col items-center justify-center text-center">
          <div className="relative flex items-center justify-center p-10">
            <span
              aria-hidden="true"
              className="sw-glow-pulse pointer-events-none absolute h-44 w-44 rounded-full bg-gradient-to-tr from-[#A85F7C]/35 via-[#D58AA6]/25 to-[#C9B8DF]/30 blur-2xl"
            />
            <div className="sw-logo-reveal relative z-10 scale-125 rounded-2xl border border-[var(--sw-border-accent)]/70 bg-[var(--sw-surface)]/85 px-6 py-4 shadow-elevated backdrop-blur-sm sm:scale-150">
              <SkinWiseLogo variant="dark" />
            </div>
          </div>
          <p className="mt-6 text-xs font-semibold tracking-wider text-[var(--sw-text-accent)]">
            Preparing your skincare intelligence workspace…
          </p>
          <button
            type="button"
            onClick={() => setStage('lumi')}
            className="mt-3 text-[11px] font-medium text-[var(--sw-text-muted)] underline-offset-4 hover:text-white hover:underline"
          >
            Continue
          </button>
        </div>
      )}

      {/* Stage 2: Lumi Welcome Screen */}
      {stage === 'lumi' && (
        <div className="relative z-10 mx-auto grid w-full max-w-3xl grid-cols-1 items-center gap-6 rounded-clinical-lg border border-[var(--sw-border-accent)] bg-[var(--sw-surface)]/90 p-6 shadow-elevated backdrop-blur-sm sm:p-8 md:grid-cols-12">
          <div className="relative flex flex-col items-center justify-center md:col-span-5">
            <StarDoodles className="pointer-events-none absolute right-2 top-0 opacity-80" />
            <TinyHearts className="mb-1 opacity-90" />
            <LumiMascot size="hero" mood="welcome" className="sw-lumi-pop" />
          </div>

          <div className="space-y-4 md:col-span-7">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)] px-3 py-1 text-[11px] font-bold text-[var(--sw-text-accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isReturningUser ? 'Welcome Back to SkinWise AI' : 'Meet Your Skincare Companion'}</span>
            </div>

            <LumiSpeechBubble
              title="Hai, Beauty Explorer! ✨"
              tailSide="left"
              className="sw-speech-reveal bg-[var(--sw-surface-elevated)]/95 p-4"
            >
              {isReturningUser ? (
                <p className="text-xs leading-relaxed text-[var(--sw-text-primary)] sm:text-sm">
                  Aku <strong>Lumi</strong>! Senang bertemu lagi di <strong>SkinWise AI</strong>.
                  Yuk lanjutkan rutinitas dan eksplorasi skincare-mu hari ini!
                </p>
              ) : (
                <div className="space-y-2 text-xs leading-relaxed text-[var(--sw-text-primary)] sm:text-sm">
                  <p>
                    Aku <strong>Lumi</strong>! Selamat datang di <strong>SkinWise AI</strong>.
                  </p>
                  <p className="text-[var(--sw-text-secondary)]">
                    Aku bakal menemanimu mengenal kulit, memahami kandungan skincare, menemukan
                    produk yang sesuai, dan menyusun rutinitas perawatan kulit.
                  </p>
                  <p className="font-semibold text-[var(--sw-text-accent)]">
                    Yuk, mulai perjalanan skincare kita!
                  </p>
                </div>
              )}
            </LumiSpeechBubble>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <PrimaryButton type="button" onClick={() => handleAction('start')}>
                <span>Let&apos;s Start!</span>
                <ArrowRight className="h-4 w-4" />
              </PrimaryButton>
              <SecondaryButton type="button" onClick={() => handleAction('skip')}>
                <span>Skip Intro</span>
              </SecondaryButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
