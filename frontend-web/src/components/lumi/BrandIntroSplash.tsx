import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Bot,
  CalendarClock,
  Microscope,
  Music,
  ScanFace,
  ScanLine,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useLumiGuide } from './useLumiGuide';
import { LUMI_INTRO_SCENES } from '@/data/lumiIntroScenes';
import { SkinWiseLogo } from '@/components/brand/SkinWiseLogo';
import { LumiMascot } from '@/components/brand/LumiMascot';
import { LumoMascot } from '@/components/brand/LumoMascot';
import { InteractiveJellyBubbles } from '@/components/brand/Ocean3DScene';
import {
  CuteBubbles,
  FloatingCloud,
  FloatingSparkles,
  FloatingStars,
  GlossyJellyBubble,
  JellyDroplet,
  StarDoodles,
} from '@/components/brand/CuteOrnaments';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Buttons';
import {
  playLumiCheer,
  playNavWhoosh,
  playSparkleChime,
  playSuccessChime,
  playWelcomeChime,
} from '@/services/sound-effects';

const FEATURE_SPOTLIGHT_ITEMS = [
  { path: '/skin-profile', label: 'Skin Profile', icon: ScanFace, accent: 'from-[#5369D9] to-[#63D6CE]' },
  { path: '/product-scanner', label: 'Product Scanner', icon: ScanLine, accent: 'from-[#48CFC7] to-[#27B9B0]' },
  { path: '/ingredient-intelligence', label: 'Ingredient Intelligence', icon: Microscope, accent: 'from-[#C9A3F4] to-[#5369D9]' },
  { path: '/smart-recommendations', label: 'Smart Recommendations', icon: Award, accent: 'from-[#FFB6A1] to-[#FFE18C]' },
  { path: '/skincare-routine', label: 'Skincare Routine', icon: CalendarClock, accent: 'from-[#A9EBD7] to-[#48CFC7]' },
  { path: '/lumi-assistant', label: 'Lumi AI Assistant', icon: Bot, accent: 'from-[#8D96F5] to-[#5369D9]' },
];

export const BrandIntroSplash: React.FC = () => {
  const navigate = useNavigate();
  const {
    splashOpen,
    isReturningUser,
    closeSplash,
    musicEnabled,
    soundEnabled,
    toggleMusic,
    toggleSound,
    reduceAnimations,
  } = useLumiGuide();

  const [stage, setStage] = useState<'logo' | 'lumi'>('logo');
  const [sceneIdx, setSceneIdx] = useState(0);
  const [typedCount, setTypedCount] = useState(0);
  const [celebrating, setCelebrating] = useState(false);

  const currentScene = LUMI_INTRO_SCENES[sceneIdx] ?? LUMI_INTRO_SCENES[0];
  const fullText = currentScene.dialogue;
  const isTypingComplete = typedCount >= fullText.length;

  const prefersReduced = useMemo(
    () =>
      reduceAnimations ||
      (typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
    [reduceAnimations],
  );

  // Reset intro state whenever splash opens
  useEffect(() => {
    if (!splashOpen) return;
    setStage('logo');
    setSceneIdx(0);
    setTypedCount(0);
    setCelebrating(false);

    const delay = prefersReduced ? 180 : isReturningUser ? 500 : 950;
    const timer = window.setTimeout(() => {
      setStage('lumi');
    }, delay);

    return () => window.clearTimeout(timer);
  }, [splashOpen, isReturningUser, prefersReduced]);

  // Typewriter effect per scene
  useEffect(() => {
    if (!splashOpen || stage !== 'lumi') return;
    if (prefersReduced) {
      setTypedCount(fullText.length);
      return;
    }
    setTypedCount(0);
    const interval = window.setInterval(() => {
      setTypedCount((prev) => {
        if (prev >= fullText.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 22);
    return () => window.clearInterval(interval);
  }, [splashOpen, stage, sceneIdx, fullText, prefersReduced]);

  if (!splashOpen) return null;

  const ensureExperienceAudio = () => {
    if (!soundEnabled) {
      toggleSound();
    }
    if (!musicEnabled) {
      toggleMusic();
    }
  };

  const handleNext = () => {
    if (!isTypingComplete) {
      setTypedCount(fullText.length);
      return;
    }
    if (sceneIdx === 0 && !musicEnabled) {
      ensureExperienceAudio();
      playWelcomeChime(true);
    } else if (currentScene.highlightPath) {
      playSparkleChime();
    } else {
      playNavWhoosh();
    }
    if (sceneIdx < LUMI_INTRO_SCENES.length - 1) {
      setSceneIdx((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (sceneIdx <= 0) return;
    playNavWhoosh();
    setSceneIdx((prev) => Math.max(0, prev - 1));
  };

  const handleSkip = () => {
    closeSplash('skip');
    navigate('/overview');
  };

  const handleExplore = () => {
    if (celebrating) return;
    ensureExperienceAudio();
    playSuccessChime();
    playLumiCheer();
    setCelebrating(true);
    const waitMs = prefersReduced ? 100 : 480;
    window.setTimeout(() => {
      setCelebrating(false);
      closeSplash('start');
      navigate('/overview');
    }, waitMs);
  };

  const visibleText = fullText.slice(0, typedCount);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="SkinWise AI Lumi Interactive Introduction"
      className="fixed inset-0 z-[60] flex flex-col items-center justify-between overflow-x-hidden overflow-y-auto bg-gradient-to-br from-[#131D47] via-[#223073] to-[#2B4392] px-4 py-16 text-white sm:px-8"
    >
      {/* Rich Ocean Jelly fantasy layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(99,214,206,0.28),transparent_42%),radial-gradient(circle_at_82%_20%,rgba(165,169,245,0.32),transparent_45%),radial-gradient(circle_at_52%_84%,rgba(255,182,225,0.22),transparent_48%)]"
      />
      <InteractiveJellyBubbles />
      <FloatingCloud className="pointer-events-none fixed left-4 top-20 opacity-85 sm:left-14" />
      <FloatingSparkles className="pointer-events-none fixed left-8 top-14 opacity-90 sm:left-24" />
      <FloatingStars className="pointer-events-none fixed right-8 top-24 opacity-90 sm:right-20" />
      <GlossyJellyBubble size={68} className="pointer-events-none fixed right-6 bottom-24 opacity-85 sm:right-24" />
      <CuteBubbles className="pointer-events-none fixed bottom-10 left-8 opacity-80 sm:left-16" />
      <JellyDroplet className="pointer-events-none fixed left-1/4 bottom-12 hidden opacity-75 sm:block" />
      <StarDoodles className="pointer-events-none fixed bottom-12 right-10 opacity-75 sm:right-20" />

      {/* Top Bar */}
      <div className="fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-2 bg-[#131D47]/55 px-4 py-3 backdrop-blur-md sm:px-8">
        <div className={`transition-opacity duration-300 ${stage === 'lumi' ? 'opacity-100' : 'opacity-0'}`}>
          <SkinWiseLogo variant="dark" />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMusic}
            aria-pressed={musicEnabled}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-all ${
              musicEnabled
                ? 'border-[#63D6CE] bg-[#303E91]/90 text-[#BFF7E6]'
                : 'border-[#A5A9F5]/45 bg-[#17234F]/80 text-[#CBE8F5] hover:border-[#63D6CE]'
            }`}
          >
            <Music className="h-3.5 w-3.5 text-[#63D6CE]" />
            <span className="hidden sm:inline">{musicEnabled ? 'Music On' : 'Play Music'}</span>
          </button>

          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#A5A9F5]/45 bg-[#17234F]/80 px-2.5 py-1.5 text-[11px] font-semibold text-[#CBE8F5] hover:border-[#63D6CE]"
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[#63D6CE]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#A5A9F5]" />
            )}
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="rounded-full border border-[#A5A9F5]/50 bg-[#17234F]/85 px-3.5 py-1.5 text-xs font-semibold text-[#F2FCFF] shadow-sm transition-colors hover:border-[#63D6CE] hover:bg-[#5369D9]"
          >
            Skip Introduction
          </button>
        </div>
      </div>

      {/* Stage 1: Brand Reveal */}
      {stage === 'logo' && (
        <div className="relative z-10 my-auto flex flex-col items-center justify-center text-center">
          <div className="relative flex items-center justify-center p-10">
            <span
              aria-hidden="true"
              className="sw-glow-pulse pointer-events-none absolute h-52 w-52 rounded-full bg-gradient-to-tr from-[#63D6CE]/45 via-[#A5A9F5]/40 to-[#5369D9]/40 blur-2xl"
            />
            <div className="sw-logo-reveal relative z-10 rounded-2xl border border-[#63D6CE]/65 bg-[#17234F]/90 px-8 py-5 shadow-elevated backdrop-blur-md sm:px-10 sm:py-6">
              <SkinWiseLogo variant="dark" size="lg" />
            </div>
          </div>
          <p className="mt-6 text-xs font-semibold tracking-wider text-[#BFF7E6]">
            Entering Lumi&apos;s Ocean Jelly World…
          </p>
          <button
            type="button"
            onClick={() => setStage('lumi')}
            className="mt-3 text-[11px] font-medium text-[#CBE8F5] underline-offset-4 hover:text-white hover:underline"
          >
            Continue
          </button>
        </div>
      )}

      {/* Stage 2: Full-Screen Interactive Lumi Game Introduction */}
      {stage === 'lumi' && (
        <div className="relative z-10 my-auto flex w-full max-w-5xl flex-col items-center gap-6">
          <div className="grid w-full grid-cols-1 items-center gap-6 lg:grid-cols-12">
            {/* Prominent Main Character Stage */}
            <div className="relative flex flex-col items-center justify-center lg:col-span-5">
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute h-64 w-64 rounded-full blur-3xl transition-all duration-500 ${
                  celebrating
                    ? 'scale-125 bg-gradient-to-tr from-[#63D6CE]/60 via-[#A5A9F5]/55 to-[#5369D9]/55'
                    : 'bg-gradient-to-tr from-[#63D6CE]/40 via-[#A5A9F5]/35 to-[#5369D9]/30'
                }`}
              />
              <StarDoodles className="pointer-events-none absolute right-6 top-2 opacity-90" />
              <FloatingSparkles className="mb-1 opacity-90" />
              <div className="relative z-10 flex items-end justify-center">
                <LumiMascot
                  size="hero"
                  mood={celebrating ? 'celebrating' : currentScene.mood}
                  className="sw-lumi-pop w-48 sm:w-56 lg:w-64"
                />
                {currentScene.isFinal && (
                  <LumoMascot
                    size="lg"
                    mood={celebrating ? 'celebrating' : 'excited'}
                    className="-ml-6 w-36 sm:w-44 lg:w-48"
                  />
                )}
              </div>
              {/* Glowing Ocean Jelly Pedestal */}
              <div
                aria-hidden="true"
                className="-mt-4 h-5 w-44 rounded-full bg-gradient-to-r from-[#63D6CE]/35 via-[#A5A9F5]/50 to-[#5369D9]/35 blur-md"
              />
              {celebrating && (
                <div className="mt-2 animate-bounce rounded-full border border-[#63D6CE]/70 bg-[#17234F]/85 px-3 py-1 text-xs font-bold text-[#BFF7E6]">
                  ✨ Let&apos;s glow together!
                </div>
              )}
            </div>

            {/* Game-Style Dialogue Box */}
            <div className="relative lg:col-span-7">
              {/* Speech Pointer Tail */}
              <span
                aria-hidden="true"
                className="absolute -top-2.5 left-1/2 h-5 w-5 -translate-x-1/2 rotate-45 border-l-2 border-t-2 border-[#63D6CE] bg-[#1A275A] lg:-left-2.5 lg:top-1/2 lg:translate-x-0 lg:-translate-y-1/2 lg:border-b-2 lg:border-t-0"
              />

              <div
                onClick={() => {
                  if (!isTypingComplete) setTypedCount(fullText.length);
                }}
                className="relative rounded-[26px] bg-gradient-to-r from-[#63D6CE] via-[#A5A9F5] to-[#5369D9] p-[2px] shadow-[0_18px_48px_rgba(13,20,56,0.55)]"
              >
                <div className="rounded-[24px] bg-gradient-to-br from-[#1A275A]/95 via-[#202E6E]/95 to-[#283982]/95 p-5 backdrop-blur-xl sm:p-7">
                  {/* Dialogue Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#A5A9F5]/25 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#5369D9] to-[#35BDB5] px-3 py-1 text-[11px] font-bold text-white shadow-sm">
                        <Sparkles className="h-3 w-3" />
                        <span>Lumi</span>
                      </span>
                      <span className="text-[11px] font-semibold text-[#BFF7E6]">
                        {currentScene.sceneLabel}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] font-bold text-[#A5A9F5]">
                      {sceneIdx + 1} / {LUMI_INTRO_SCENES.length}
                    </span>
                  </div>

                  {/* Typewriter Dialogue Text */}
                  <div className="mt-4 min-h-[92px] whitespace-pre-line text-base font-medium leading-relaxed text-[#F2FCFF] sm:min-h-[104px] sm:text-lg">
                    {visibleText}
                    {!isTypingComplete && (
                      <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-[#63D6CE] align-middle" />
                    )}
                  </div>

                  {/* Scene Progress Dots */}
                  <div className="mt-4 flex items-center gap-1.5">
                    {LUMI_INTRO_SCENES.map((sc, idx) => (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSceneIdx(idx);
                        }}
                        aria-label={`Go to ${sc.sceneLabel}`}
                        className={`h-2 rounded-full transition-all ${
                          idx === sceneIdx
                            ? 'w-7 bg-gradient-to-r from-[#63D6CE] to-[#A5A9F5]'
                            : idx < sceneIdx
                              ? 'w-2.5 bg-[#63D6CE]/70'
                              : 'w-2 bg-[#A5A9F5]/35 hover:bg-[#A5A9F5]/60'
                        }`}
                      />
                    ))}
                  </div>

                  {/* Dialogue Controls */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2">
                      <SecondaryButton
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBack();
                        }}
                        disabled={sceneIdx === 0 || celebrating}
                        className="border-[#A5A9F5]/45 bg-[#17234F]/85 text-[#F2FCFF] hover:border-[#63D6CE] disabled:opacity-40"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back</span>
                      </SecondaryButton>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {currentScene.isFinal ? (
                        <PrimaryButton
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleExplore();
                          }}
                          className="bg-gradient-to-r from-[#35BDB5] via-[#5369D9] to-[#D8B4F8] px-6 py-2.5 text-sm font-extrabold tracking-wide shadow-[0_0_24px_rgba(99,214,206,0.55)]"
                        >
                          <Sparkles className="h-4 w-4" />
                          <span>LET&apos;S EXPLORE!</span>
                          <ArrowRight className="h-4 w-4" />
                        </PrimaryButton>
                      ) : (
                        <PrimaryButton
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleNext();
                          }}
                        >
                          <span>
                            {!isTypingComplete
                              ? 'Continue'
                              : sceneIdx === 0 && !musicEnabled
                                ? 'Start Experience ✨'
                                : 'Next'}
                          </span>
                          <ArrowRight className="h-4 w-4" />
                        </PrimaryButton>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Tutorial Highlight Spotlight (Scenes 3-8) */}
          {currentScene.highlightPath && (
            <div className="w-full rounded-2xl border border-[#63D6CE]/40 bg-[#151F4B]/80 p-4 backdrop-blur-md">
              <div className="mb-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#BFF7E6]">
                  <Sparkles className="h-3.5 w-3.5 text-[#63D6CE]" />
                  <span>Feature Spotlight · {currentScene.highlightTitle}</span>
                </span>
                <span className="text-[11px] text-[#CBE8F5]">
                  {currentScene.highlightSubtitle}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {FEATURE_SPOTLIGHT_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.path === currentScene.highlightPath;
                  return (
                    <div
                      key={item.path}
                      aria-current={isActive ? 'step' : undefined}
                      className={`pointer-events-none relative flex items-center gap-2 rounded-xl border px-3 py-2.5 transition-all duration-300 ${
                        isActive
                          ? 'scale-[1.04] border-[#63D6CE] bg-[#24357A] text-white shadow-[0_0_24px_rgba(99,214,206,0.45)] ring-2 ring-[#63D6CE]/60'
                          : 'scale-95 border-[#A5A9F5]/20 bg-[#17234F]/55 text-[#CBE8F5] opacity-40'
                      }`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${item.accent} text-[#17234F]`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="truncate text-[11px] font-bold">{item.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
