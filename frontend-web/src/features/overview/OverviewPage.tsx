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
import { LumoMascot } from '@/components/brand/LumoMascot';
import { LumiSpeechBubble } from '@/components/brand/LumiSpeechBubble';
import { InteractiveJellyBubbles } from '@/components/brand/Ocean3DScene';
import {
  CuteBubbles,
  DottedTrailAccent,
  FloatingCloud,
  FloatingSparkles,
  FloatingStars,
  GlossyJellyBubble,
  JellyDroplet,
  OceanWaveDivider,
  RibbonAccent,
  SkincareBottleDoodles,
  SoftGlowParticles,
  StarDoodles,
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
import { profileService, type UserProfileDto } from '@/services/profile-service';
import { routineService, type RoutineDto } from '@/services/routine-service';
import { progressService, type ProgressRecordDto } from '@/services/progress-service';
import { productService } from '@/services/product-service';
import type { ProductRecord } from '@/types';

const CORE_SHORTCUTS = [
  { num: '01', title: 'Skin Profile', desc: 'Assessment, Facial Analysis & Skin Progress', path: '/skin-profile', icon: ScanFace, badgeBg: 'bg-[#8D96F5]/25 border-[#8D96F5]', iconText: 'text-[#5369D9]', topBar: 'from-[#5369D9] to-[#63D6CE]', hoverBorder: 'hover:border-[#5369D9]' },
  { num: '02', title: 'Product Scanner', desc: 'Label OCR, BPOM Check & My Collection', path: '/product-scanner', icon: ScanLine, badgeBg: 'bg-[#48CFC7]/28 border-[#48CFC7]', iconText: 'text-[#157A75]', topBar: 'from-[#48CFC7] to-[#27B9B0]', hoverBorder: 'hover:border-[#48CFC7]' },
  { num: '03', title: 'Ingredient Intelligence', desc: 'Explorer, Formula Analysis & Evidence', path: '/ingredient-intelligence', icon: Microscope, badgeBg: 'bg-[#C9A3F4]/32 border-[#C9A3F4]', iconText: 'text-[#5E3A9B]', topBar: 'from-[#C9A3F4] to-[#5369D9]', hoverBorder: 'hover:border-[#C9A3F4]' },
  { num: '04', title: 'Smart Recommendations', desc: 'AI Matches, Catalog & Product Comparison', path: '/smart-recommendations', icon: Award, badgeBg: 'bg-[#FFB6A1]/38 border-[#FFB6A1]', iconText: 'text-[#9A4E22]', topBar: 'from-[#FFB6A1] to-[#FFE18C]', hoverBorder: 'hover:border-[#FFB6A1]' },
  { num: '05', title: 'Skincare Routine', desc: 'AM/PM Builder, Checklist & Safety Check', path: '/skincare-routine', icon: CalendarClock, badgeBg: 'bg-[#A9EBD7]/45 border-[#48CFC7]', iconText: 'text-[#157A75]', topBar: 'from-[#A9EBD7] to-[#48CFC7]', hoverBorder: 'hover:border-[#27B9B0]' },
  { num: '06', title: 'Lumi AI Assistant', desc: "AI Chat, Beauty Quest & Feature Help", path: '/lumi-assistant', icon: Bot, badgeBg: 'bg-[#8D96F5]/30 border-[#8D96F5]', iconText: 'text-[#3B4FC4]', topBar: 'from-[#8D96F5] to-[#5369D9]', hoverBorder: 'hover:border-[#5369D9]' },
];

export const OverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    openTour,
    openWelcome,
    showLumiGreeting,
    showDecorations,
    exploredRoutes,
    dailyCheckedMissionIds,
    toggleDailyMission,
  } = useLumiGuide();
  const { profile, assessments, products, routines, setActiveFormulaProductId, authUser, authInitializing } =
    useAppState();

  const latestAssessment = assessments[0];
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

    if (authInitializing || !authUser) {
      setLiveProfile(null);
      setLiveRoutines(null);
      setLiveProgress(null);
      return () => { active = false; };
    }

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
    return () => { active = false; };
  }, [authUser, authInitializing]);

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
      {/* Ocean Jelly Hero Section */}
      {showLumiGreeting && (
        <section className="sw-glass-card relative overflow-hidden px-6 py-6 sm:px-8 sm:py-8">
          {showDecorations && (
            <>
              <FloatingCloud className="pointer-events-none absolute right-24 top-3 hidden opacity-85 sm:block" />
              <GlossyJellyBubble size={62} className="pointer-events-none absolute -right-2 top-3 opacity-85" />
              <CuteBubbles className="pointer-events-none absolute right-14 bottom-4 opacity-80" />
              <FloatingStars className="pointer-events-none absolute left-[44%] top-4 hidden opacity-85 sm:block" />
              <JellyDroplet className="pointer-events-none absolute left-6 bottom-4 hidden opacity-70 sm:block" />
              <SoftGlowParticles className="pointer-events-none absolute left-4 top-2 opacity-80" />
              <FloatingStars className="pointer-events-none absolute bottom-3 right-10 hidden opacity-75 sm:block" />
            </>
          )}

          <div className="relative z-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="space-y-3.5 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone="midnight">SKINWISE AI</StatusBadge>
                <StatusBadge tone="powder">Smart Skincare for Every Skin.</StatusBadge>
                {showDecorations && <RibbonAccent className="h-5 w-8 opacity-90" />}
                {showDecorations && <FloatingSparkles className="h-5 w-8 opacity-90" />}
              </div>

              <h1 className="text-3xl font-extrabold leading-[1.12] tracking-tight text-[var(--sw-text-primary)] sm:text-4xl">
                {greeting.headline}
              </h1>

              <p className="max-w-lg text-sm leading-relaxed text-[var(--sw-text-secondary)] sm:text-[15px]">
                {greeting.subline}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <PrimaryButton onClick={() => openTour(0)}>
                  <Sparkles className="h-4 w-4" />
                  <span>Explore Now ✨</span>
                </PrimaryButton>
                <SecondaryButton onClick={openWelcome}>
                  <Bot className="h-4 w-4 text-[var(--sw-text-accent)]" />
                  <span>Meet Lumi</span>
                </SecondaryButton>
                <SecondaryButton onClick={() => navigate('/product-scanner')}>
                  <ScanLine className="h-4 w-4 text-[var(--sw-text-lavender)]" />
                  <span>Product Scanner</span>
                </SecondaryButton>
              </div>
              {showDecorations && (
                <div className="flex items-center gap-3 pt-1">
                  <InteractiveJellyBubbles />
                  <span className="text-[11px] font-medium text-[var(--sw-text-muted)]">
                    Tap the 3D jelly bubbles!
                  </span>
                </div>
              )}
            </div>

            <div className="relative flex flex-col items-center justify-center gap-2 lg:col-span-5">
              {showDecorations && (
                <>
                  <FloatingSparkles className="pointer-events-none absolute left-4 top-2 hidden sm:block" />
                  <StarDoodles className="pointer-events-none absolute right-4 top-12 hidden sm:block" />
                  <DottedTrailAccent className="pointer-events-none absolute -left-2 top-16 hidden sm:block" />
                  <SkincareBottleDoodles className="pointer-events-none absolute bottom-4 left-4 hidden opacity-95 sm:block" />
                </>
              )}
              <div className="relative z-10 flex items-end justify-center gap-2">
                <LumiMascot size="lg" mood="welcome" className="drop-shadow-md" />
                <LumoMascot size="md" mood="encouraging" className="-ml-3 drop-shadow-md" />
              </div>
              <LumiSpeechBubble tailSide="none" className="max-w-sm text-center">
                <div className="space-y-1 text-[11px]">
                  <div className="font-medium text-[var(--sw-text-primary)]">
                    <span className="font-bold text-[#35BDB5]">Lumi:</span> &ldquo;{inspiration}&rdquo;
                  </div>
                  <div className="text-[var(--sw-text-secondary)]">
                    <span className="font-bold text-[#5369D9]">Lumo:</span> Consistency beats complexity — start with gentle care &amp; SPF.
                  </div>
                </div>
              </LumiSpeechBubble>
            </div>
          </div>
        </section>
      )}

      {showDecorations && <OceanWaveDivider className="-my-2" />}

      {/* 6 Core Features Showcase */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[var(--sw-text-primary)]">Quick Access · 6 Core Features</h2>
          <button
            type="button"
            onClick={() => navigate('/lumi-assistant?tab=quest')}
            className="text-xs font-semibold text-[var(--sw-text-accent)] hover:underline"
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
                className={`group relative flex items-start gap-3.5 overflow-hidden rounded-clinical-lg border border-[var(--sw-border)] bg-[var(--sw-surface)]/95 p-4 pt-5 text-left shadow-clinical backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 ${item.hoverBorder} hover:bg-[var(--sw-surface-elevated)] hover:shadow-clinical-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)] active:scale-[0.99]`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${item.topBar} opacity-90 transition-opacity group-hover:opacity-100`}
                />
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${item.badgeBg} ${item.iconText}`}
                >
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
                      ? 'border-[#63D6CE] bg-gradient-to-r from-[#5369D9] to-[#35BDB5] text-white'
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
                          ? 'border-[#63D6CE] bg-[#BFF7E6] text-[#14214A]'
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

      {/* Promotional Glow Brighter Banner */}
      <section className="sw-glass-card relative overflow-hidden p-5 sm:p-6">
        <div className="relative z-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <StatusBadge tone="powder">Glow Brighter · Explore Your Beauty World</StatusBadge>
            <h2 className="text-lg font-extrabold text-[var(--sw-text-primary)] sm:text-xl">
              Discover Verified Ingredients &amp; Personalized Skincare Matches
            </h2>
            <p className="max-w-2xl text-xs leading-relaxed text-[var(--sw-text-secondary)]">
              Scan ingredient labels, check BPOM registration status, and build a barrier-safe AM/PM routine guided by Lumi AI.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <PrimaryButton onClick={() => navigate('/smart-recommendations')}>
              <Award className="h-4 w-4" />
              <span>Smart Recommendations</span>
            </PrimaryButton>
            <SecondaryButton onClick={() => navigate('/ingredient-intelligence')}>
              <Microscope className="h-4 w-4" />
              <span>Ingredient Explorer</span>
            </SecondaryButton>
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
                    className="rounded-md bg-gradient-to-r from-[#5369D9] to-[#35BDB5] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:brightness-105"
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
