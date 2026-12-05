import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Award,
  Bot,
  CalendarClock,
  Check,
  Microscope,
  ScanFace,
  ScanLine,
  Sparkles,
} from 'lucide-react';
import { ProductCard } from '@/components/ui/ProductCard';
import { LumiMascot } from '@/components/brand/LumiMascot';
import { LumiSpeechBubble } from '@/components/brand/LumiSpeechBubble';
import {
  CuteBubbles,
  DecorativeFlower,
  DottedTrailAccent,
  FloatingSparkles,
  FloatingStars,
  RibbonAccent,
  SkincareBottleDoodles,
  SoftGlowParticles,
  StarDoodles,
  TinyHearts,
} from '@/components/brand/CuteOrnaments';
import { useLumiGuide } from '@/components/lumi/useLumiGuide';
import {
  DAILY_BEAUTY_MISSIONS,
  computeLumiAchievements,
  getDailyBeautyInspiration,
  getTimeAwareGreeting,
} from '@/components/lumi/lumiDelight';
import { PrimaryButton, SecondaryButton, StatusBadge } from '@/components/ui/Buttons';
import { useAppState } from '@/store/useAppState';
import { hasInMemoryAccessToken } from '@/services/api-client';
import { profileService, type UserProfileDto } from '@/services/profile-service';
import { routineService, type RoutineDto } from '@/services/routine-service';
import { progressService, type ProgressRecordDto } from '@/services/progress-service';
import { productService } from '@/services/product-service';
import type { ProductRecord } from '@/types';

const CORE_SHORTCUTS = [
  { num: '01', title: 'Skin Profile', desc: 'Assessment, Facial Analysis & Skin Progress', path: '/skin-profile', icon: ScanFace },
  { num: '02', title: 'Product Scanner', desc: 'Label OCR, BPOM Check & My Collection', path: '/product-scanner', icon: ScanLine },
  { num: '03', title: 'Ingredient Intelligence', desc: 'Explorer, Formula Analysis & Evidence', path: '/ingredient-intelligence', icon: Microscope },
  { num: '04', title: 'Smart Recommendations', desc: 'AI Matches, Catalog & Product Comparison', path: '/smart-recommendations', icon: Award },
  { num: '05', title: 'Skincare Routine', desc: 'AM/PM Builder, Checklist & Safety Check', path: '/skincare-routine', icon: CalendarClock },
  { num: '06', title: 'Lumi AI Assistant', desc: "AI Chat, Beauty Quest & Feature Help", path: '/lumi-assistant', icon: Bot },
];

export const OverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    openTour,
    showLumiGreeting,
    showDecorations,
    exploredRoutes,
    dailyCheckedMissionIds,
    toggleDailyMission,
  } = useLumiGuide();
  const { profile, assessments, products, routines, setActiveFormulaProductId } = useAppState();

  const latestAssessment = assessments[0];
  const isAuthenticated = hasInMemoryAccessToken();
  const [liveProfile, setLiveProfile] = useState<UserProfileDto | null>(null);
  const [liveRoutines, setLiveRoutines] = useState<RoutineDto[] | null>(null);
  const [liveProgress, setLiveProgress] = useState<ProgressRecordDto[] | null>(null);
  const [liveProducts, setLiveProducts] = useState<ProductRecord[] | null>(null);

  useEffect(() => {
    let active = true;
    productService
      .list({ limit: 3 })
      .then((items) => {
        if (!active || !items.length) return;
        setLiveProducts(
          items.map((item) => ({
            id: item.id,
            name: item.name,
            brand: item.brand,
            category: (item.category as ProductRecord['category']) || 'Serum',
            priceRangeIdr: item.price_range_idr || 'N/A',
            inciList: item.ingredients.map((i) => i.normalized_inci_name || i.raw_ocr_text),
            keyActives: item.ingredients.slice(0, 3).map((i) => i.normalized_inci_name || i.raw_ocr_text),
            estimatedPhWindow: item.estimated_ph_window || '5.0–6.0',
            heoBalance: { humectant: 0, emollient: 0, occlusive: 0 },
            potentialConcerns: item.target_concerns_json || [],
            bpomStatus: item.verification_state === 'verified' ? 'verified' : 'demo',
            bpomNumber: item.bpom_registration_number || undefined,
            isDemo: false,
            notes: item.description || '',
          }))
        );
      })
      .catch(() => {});

    if (!hasInMemoryAccessToken()) return () => { active = false; };

    Promise.allSettled([
      profileService.getMyProfile(),
      routineService.list(),
      progressService.list(),
    ]).then(([profRes, routRes, progRes]) => {
      if (!active) return;
      if (profRes.status === 'fulfilled') setLiveProfile(profRes.value);
      if (routRes.status === 'fulfilled') setLiveRoutines(routRes.value);
      if (progRes.status === 'fulfilled') setLiveProgress(progRes.value.progress_records);
    });

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const displayedSkinType = liveProfile?.skin_type || profile.skinType;
  const displayedConcerns = liveProfile?.concerns_json?.length ? liveProfile.concerns_json : profile.concerns;
  const displayedAmSteps = liveRoutines
    ? liveRoutines.filter((r) => r.time_of_day === 'AM').reduce((acc, r) => acc + r.steps.length, 0)
    : routines.filter((r) => r.period === 'AM').length;
  const displayedPmSteps = liveRoutines
    ? liveRoutines.filter((r) => r.time_of_day === 'PM').reduce((acc, r) => acc + r.steps.length, 0)
    : routines.filter((r) => r.period === 'PM').length;
  const totalRoutineSteps = displayedAmSteps + displayedPmSteps;
  const latestLiveProgress = liveProgress?.[0];
  const displayedProducts = liveProducts && liveProducts.length > 0 ? liveProducts : products.slice(0, 3);
  const greeting = getTimeAwareGreeting();
  const inspiration = getDailyBeautyInspiration();
  const achievements = computeLumiAchievements(exploredRoutes);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="sw-page-enter space-y-6">
      {/* Lumi Time-Aware Welcome Hero */}
      {showLumiGreeting && (
        <section className="sw-glass-card relative overflow-hidden px-6 py-6 sm:px-8 sm:py-7">
          {showDecorations && (
            <>
              <CuteBubbles className="pointer-events-none absolute -right-2 top-3 opacity-80" />
              <FloatingStars className="pointer-events-none absolute left-[44%] top-4 hidden opacity-80 sm:block" />
              <SoftGlowParticles className="pointer-events-none absolute left-4 top-2 opacity-70" />
              <DecorativeFlower className="pointer-events-none absolute bottom-3 right-10 hidden opacity-65 sm:block" />
            </>
          )}

          <div className="relative z-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="space-y-3.5 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone="blush">SkinWise AI · Beauty Intelligence</StatusBadge>
                {showDecorations && <RibbonAccent className="h-5 w-8 opacity-90" />}
                {showDecorations && <TinyHearts className="h-5 w-8 opacity-90" />}
              </div>

              <h1 className="text-3xl font-extrabold leading-[1.14] tracking-tight text-[var(--sw-text-primary)] sm:text-4xl">
                {greeting.headline}
              </h1>

              <p className="max-w-lg text-sm leading-relaxed text-[var(--sw-text-secondary)] sm:text-[15px]">
                {greeting.subline}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <PrimaryButton onClick={() => openTour(0)}>
                  <Sparkles className="h-4 w-4" />
                  <span>Explore with Lumi ✨</span>
                </PrimaryButton>
                <SecondaryButton onClick={() => navigate('/product-scanner')}>
                  <ScanLine className="h-4 w-4 text-[var(--sw-text-accent)]" />
                  <span>Product Scanner</span>
                </SecondaryButton>
                <SecondaryButton onClick={() => navigate('/skin-profile')}>
                  <ScanFace className="h-4 w-4 text-[var(--sw-text-lavender)]" />
                  <span>Skin Profile</span>
                </SecondaryButton>
              </div>
            </div>

            <div className="relative flex flex-col items-center justify-center gap-2 lg:col-span-5">
              {showDecorations && (
                <>
                  <FloatingSparkles className="pointer-events-none absolute left-4 top-2 hidden sm:block" />
                  <StarDoodles className="pointer-events-none absolute right-4 top-12 hidden sm:block" />
                  <DottedTrailAccent className="pointer-events-none absolute -left-2 top-16 hidden sm:block" />
                  <SkincareBottleDoodles className="pointer-events-none absolute bottom-4 left-4 hidden opacity-90 sm:block" />
                </>
              )}
              <LumiMascot size="hero" mood="welcome" className="relative z-10 drop-shadow-sm" />
              <LumiSpeechBubble tailSide="none" className="max-w-xs text-center">
                <span className="text-[11px] font-medium text-[var(--sw-text-primary)]">
                  &ldquo;{inspiration}&rdquo;
                </span>
              </LumiSpeechBubble>
            </div>
          </div>
        </section>
      )}

      {/* 6 Core Features Shortcuts */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[var(--sw-text-primary)]">6 Core Features</h2>
          <button
            type="button"
            onClick={() => navigate('/lumi-assistant?tab=quest')}
            className="text-xs font-semibold text-[var(--sw-text-accent)] hover:text-white"
          >
            Open Lumi&apos;s Beauty Quest →
          </button>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CORE_SHORTCUTS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className="group flex items-start gap-3.5 rounded-clinical-lg border border-[var(--sw-border)] bg-[var(--sw-surface)] p-4 text-left shadow-clinical transition-all hover:-translate-y-0.5 hover:border-[#A85F7C] hover:bg-[var(--sw-surface-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--sw-border-accent)] bg-[var(--sw-surface-active)] text-[var(--sw-text-accent)]">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold text-[var(--sw-text-accent)]">
                      {item.num}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--sw-text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--sw-text-accent)]" />
                  </div>
                  <div className="text-sm font-bold text-[var(--sw-text-primary)]">{item.title}</div>
                  <div className="mt-0.5 text-xs text-[var(--sw-text-secondary)]">{item.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Your Skin Today, Routine & Recent Progress */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="clinical-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--sw-text-accent)]">
                Your Skin Today
              </span>
              <StatusBadge tone="powder">{liveProfile ? 'Live Profile' : 'Demo'}</StatusBadge>
            </div>
            <div className="mt-3 text-2xl font-extrabold text-[var(--sw-text-primary)]">{displayedSkinType}</div>
            <p className="mt-1 text-xs text-[var(--sw-text-secondary)]">
              Sensitivity: {liveProfile ? (liveProfile.sensitivities_json.length ? `${liveProfile.sensitivities_json.length} flagged` : 'Standard') : profile.sensitivityLevel} · {displayedConcerns.length} tracked concerns
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {displayedConcerns.slice(0, 3).map((c) => (
                <span
                  key={c}
                  className="rounded-full border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--sw-text-primary)]"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/skin-profile')}
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--sw-text-accent)] hover:text-white"
          >
            <span>Open Skin Profile</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="clinical-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--sw-text-lavender)]">
                Current Skincare Routine
              </span>
              <StatusBadge tone="lavender">{liveRoutines ? 'Live Routine' : 'Demo'}</StatusBadge>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-extrabold text-[var(--sw-text-primary)]">
                {totalRoutineSteps}
              </span>
              <span className="text-xs font-semibold text-[var(--sw-text-secondary)]">active steps</span>
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-[var(--sw-text-primary)]">
              <span className="rounded-full border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] px-2.5 py-0.5">
                {displayedAmSteps} AM Steps
              </span>
              <span className="rounded-full border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] px-2.5 py-0.5">
                {displayedPmSteps} PM Steps
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/skincare-routine')}
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--sw-text-accent)] hover:text-white"
          >
            <span>Manage Skincare Routine</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="clinical-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--sw-text-accent)]">
                Recent Skin Journal
              </span>
              <Activity className="h-4 w-4 text-[var(--sw-text-accent)]" />
            </div>
            <div className="mt-3 text-sm font-bold text-[var(--sw-text-primary)]">
              {latestLiveProgress
                ? `Latest log: ${latestLiveProgress.recorded_date}`
                : latestAssessment
                ? `Latest log: ${latestAssessment.date}`
                : 'No progress logs yet'}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--sw-text-secondary)]">
              {latestLiveProgress
                ? latestLiveProgress.self_reported_changes
                : latestAssessment
                ? latestAssessment.visualObservations[0]
                : 'Log your weekly skin observations in Skin Profile to track changes over time.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/skin-profile?tab=progress')}
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--sw-text-accent)] hover:text-white"
          >
            <span>View Skin Progress</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Daily Beauty Missions & Lumi Sticker Collection */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="clinical-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--sw-border)] pb-2.5">
            <h2 className="text-sm font-bold text-[var(--sw-text-primary)]">Daily Mindful Missions</h2>
            <span className="font-mono text-xs font-semibold text-[var(--sw-text-accent)]">
              {dailyCheckedMissionIds.length} / {DAILY_BEAUTY_MISSIONS.length}
            </span>
          </div>
          <div className="space-y-2">
            {DAILY_BEAUTY_MISSIONS.map((m) => {
              const checked = dailyCheckedMissionIds.includes(m.id);
              return (
                <div
                  key={m.id}
                  className={`flex items-center justify-between gap-3 rounded-clinical border px-3 py-2.5 text-xs transition-colors ${
                    checked
                      ? 'border-[#E9B7C7] bg-[#79445F] text-white'
                      : 'border-[var(--sw-border)] bg-[var(--sw-canvas)]/60 text-[var(--sw-text-secondary)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleDailyMission(m.id)}
                    className="flex flex-1 items-center gap-2.5 text-left"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? 'border-[#E9B7C7] bg-[#E9B7C7] text-[#211923]'
                          : 'border-[var(--sw-border-accent)] bg-[var(--sw-surface)]'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                    <span className={checked ? 'font-semibold text-white' : ''}>{m.label}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(m.route)}
                    className="shrink-0 text-[11px] font-semibold text-[var(--sw-text-accent)] hover:text-white"
                  >
                    Open →
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="clinical-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--sw-border)] pb-2.5">
            <h2 className="text-sm font-bold text-[var(--sw-text-primary)]">Lumi Sticker Collection</h2>
            <span className="font-mono text-xs font-semibold text-[var(--sw-text-lavender)]">
              {unlockedCount} / {achievements.length} Earned
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {achievements.map((badge) => (
              <div
                key={badge.id}
                className={`flex items-start gap-2.5 rounded-clinical border p-2.5 text-xs ${
                  badge.unlocked
                    ? 'border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)] text-[var(--sw-text-primary)]'
                    : 'border-[var(--sw-border)] bg-[var(--sw-canvas)]/55 text-[var(--sw-text-muted)]'
                }`}
              >
                <span className="text-lg leading-none" aria-hidden="true">
                  {badge.unlocked ? badge.sticker : '🔒'}
                </span>
                <div className="min-w-0">
                  <div className="font-bold">{badge.title}</div>
                  <div className="mt-0.5 text-[11px] leading-snug opacity-90">
                    {badge.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recommended / Catalog Formulations Preview */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--sw-text-primary)]">Recommended &amp; Catalog Formulations</h2>
          <button
            type="button"
            onClick={() => navigate('/smart-recommendations')}
            className="text-xs font-semibold text-[var(--sw-text-accent)] hover:text-white"
          >
            Open Smart Recommendations →
          </button>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {displayedProducts.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              actions={
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveFormulaProductId(prod.id);
                      navigate('/ingredient-intelligence?tab=formula');
                    }}
                    className="rounded-md bg-[#79445F] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#A85F7C]"
                  >
                    Analyze Formula
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/smart-recommendations?tab=comparison')}
                    className="rounded-md border border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--sw-text-primary)] hover:bg-[var(--sw-surface-active)]"
                  >
                    Compare
                  </button>
                </>
              }
            />
          ))}
        </div>
      </section>
    </div>
  );
};
