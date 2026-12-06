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
import {
  CuteBubbles,
  FloatingStars,
  GlossyJellyBubble,
  SoftGlowParticles,
} from '@/components/brand/CuteOrnaments';
import { useLumiGuide } from '@/components/lumi/useLumiGuide';
import { DAILY_BEAUTY_MISSIONS } from '@/components/lumi/lumiDelight';
import { PrimaryButton, SecondaryButton, StatusBadge } from '@/components/ui/Buttons';
import { useAppState } from '@/store/useAppState';
import { profileService, type UserProfileDto } from '@/services/profile-service';
import { routineService, type RoutineDto } from '@/services/routine-service';
import { progressService, type ProgressRecordDto } from '@/services/progress-service';
import { productService } from '@/services/product-service';
import type { ProductRecord } from '@/types';

const CORE_SHORTCUTS = [
  {
    num: '01',
    title: 'Profil Kulit',
    desc: 'Kenali kondisi dan perkembangan kulitmu.',
    path: '/skin-profile',
    icon: ScanFace,
    badge: 'Mulai di sini',
    topBar: 'from-[#5369D9] to-[#63D6CE]',
  },
  {
    num: '02',
    title: 'Scan Produk',
    desc: 'Periksa produk skincare dengan pemindai.',
    path: '/product-scanner',
    icon: ScanLine,
    topBar: 'from-[#5369D9] to-[#63D6CE]',
  },
  {
    num: '03',
    title: 'Cek Kandungan',
    desc: 'Pahami fungsi bahan dalam skincare.',
    path: '/ingredient-intelligence',
    icon: Microscope,
    topBar: 'from-[#202A65] to-[#5369D9]',
  },
  {
    num: '04',
    title: 'Rekomendasi Produk',
    desc: 'Temukan produk yang sesuai kebutuhan kulit.',
    path: '/smart-recommendations',
    icon: Award,
    topBar: 'from-[#5369D9] to-[#A5A9F5]',
  },
  {
    num: '05',
    title: 'Rutinitas Skincare',
    desc: 'Atur perawatan pagi dan malam.',
    path: '/skincare-routine',
    icon: CalendarClock,
    topBar: 'from-[#63D6CE] to-[#5369D9]',
  },
  {
    num: '06',
    title: 'Asisten Lumi',
    desc: 'Tanya dan dapatkan bantuan seputar skincare.',
    path: '/lumi-assistant',
    icon: Bot,
    topBar: 'from-[#5369D9] to-[#D8B4F8]',
  },
];

function getIndonesianGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 11) return 'Selamat Pagi';
  if (hour < 15) return 'Selamat Siang';
  if (hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}

export const OverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    showLumiGreeting,
    showDecorations,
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
  const greetingText = getIndonesianGreeting();

  return (
    <div className="sw-page-enter space-y-6">
      {/* Ocean Jelly Hero Section */}
      {showLumiGreeting && (
        <section className="sw-glass-card relative overflow-hidden px-6 py-6 sm:px-8 sm:py-8">
          {showDecorations && (
            <>
              <GlossyJellyBubble size={54} className="pointer-events-none absolute -right-2 top-3 opacity-80" />
              <CuteBubbles className="pointer-events-none absolute right-10 bottom-4 opacity-70" />
              <FloatingStars className="pointer-events-none absolute left-[46%] top-4 hidden opacity-75 sm:block" />
              <SoftGlowParticles className="pointer-events-none absolute left-4 top-3 opacity-70" />
            </>
          )}

          <div className="relative z-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone="midnight">SkinWise AI</StatusBadge>
                <StatusBadge tone="powder">{greetingText} · Panduan Skincare Pintar</StatusBadge>
              </div>

              <h1 className="text-2xl font-extrabold leading-[1.16] tracking-tight text-[var(--sw-text-primary)] sm:text-4xl">
                Kenali Kulitmu, Pilih Skincare yang Tepat
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-[var(--sw-text-secondary)] sm:text-[15px]">
                Analisis kondisi kulit, pindai kandungan produk, dan susun rutinitas harian yang aman bersama Lumi.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <PrimaryButton onClick={() => navigate('/skin-profile')}>
                  <ScanFace className="h-4 w-4" />
                  <span>Mulai Analisis Kulit</span>
                </PrimaryButton>
                <SecondaryButton onClick={() => navigate('/lumi-assistant')}>
                  <Bot className="h-4 w-4 text-[var(--sw-text-accent)]" />
                  <span>Tanya Lumi</span>
                </SecondaryButton>
              </div>
            </div>

            <div className="relative flex flex-col items-center justify-center gap-2.5 lg:col-span-5">
              <div className="relative z-10 flex items-end justify-center gap-2">
                <LumiMascot size="md" mood="welcome" className="drop-shadow-md" />
                <LumoMascot size="sm" mood="encouraging" className="-ml-2 drop-shadow-md" />
              </div>
              <LumiSpeechBubble tailSide="none" className="max-w-xs text-center">
                <p className="text-xs leading-relaxed text-[var(--sw-text-primary)]">
                  <span className="font-bold text-[var(--sw-text-accent)]">Lumi:</span> Mulai dari{' '}
                  <strong className="font-semibold">Profil Kulit</strong> atau{' '}
                  <strong className="font-semibold">Scan Produk</strong> untuk melihat kecocokan skincare-mu.
                </p>
              </LumiSpeechBubble>
            </div>
          </div>
        </section>
      )}

      {/* 6 Core Features Navigation */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[var(--sw-text-primary)]">Fitur Utama</h2>
            <p className="text-xs text-[var(--sw-text-secondary)]">
              Pengguna baru disarankan memulai dari langkah 01 (Profil Kulit) atau 02 (Scan Produk).
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/lumi-assistant')}
            className="text-xs font-semibold text-[var(--sw-text-accent)] hover:underline"
          >
            Butuh bantuan? Tanya Lumi →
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
                className="clinical-card group relative flex items-start gap-3.5 overflow-hidden p-4 pt-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#5369D9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sw-focus-ring)] active:scale-[0.99]"
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.topBar} opacity-90 transition-opacity group-hover:opacity-100`}
                />
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#5369D9]/30 bg-[#DDF5FF] text-[#17234F] transition-transform duration-200 group-hover:scale-105 dark:border-[#63D6CE]/40 dark:bg-[#17234F] dark:text-[#63D6CE]">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold text-[var(--sw-text-accent)]">
                        {item.num}
                      </span>
                      {item.badge && (
                        <span className="rounded-full bg-[#5369D9] px-2 py-0.5 text-[10px] font-semibold text-white">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--sw-text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--sw-text-accent)]" />
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-[var(--sw-text-primary)]">{item.title}</div>
                  <div className="mt-0.5 text-xs text-[var(--sw-text-secondary)]">{item.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Ringkasan Kulit, Rutinitas & Perkembangan */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="clinical-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--sw-text-accent)]">
                Profil Kulitmu
              </span>
              <StatusBadge tone="powder">{liveProfile ? 'Aktif' : 'Demo'}</StatusBadge>
            </div>
            <div className="mt-3 text-2xl font-extrabold text-[var(--sw-text-primary)]">{displayedSkinType}</div>
            <p className="mt-1 text-xs text-[var(--sw-text-secondary)]">
              Sensitivitas: {liveProfile ? (liveProfile.sensitivities_json.length ? `${liveProfile.sensitivities_json.length} catatan` : 'Normal') : profile.sensitivityLevel} · {displayedConcerns.length} fokus kulit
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
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--sw-text-accent)] hover:underline"
          >
            <span>Buka Profil Kulit</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="clinical-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#5369D9] dark:text-[#A5A9F5]">
                Rutinitas Skincare
              </span>
              <StatusBadge tone="lavender">{liveRoutines ? 'Aktif' : 'Demo'}</StatusBadge>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-extrabold text-[var(--sw-text-primary)]">
                {totalRoutineSteps}
              </span>
              <span className="text-xs font-semibold text-[var(--sw-text-secondary)]">langkah aktif</span>
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-[var(--sw-text-primary)]">
              <span className="rounded-full border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] px-2.5 py-0.5">
                {displayedAmSteps} Pagi
              </span>
              <span className="rounded-full border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] px-2.5 py-0.5">
                {displayedPmSteps} Malam
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/skincare-routine')}
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--sw-text-accent)] hover:underline"
          >
            <span>Atur Rutinitas</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="clinical-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--sw-text-accent)]">
                Catatan Perkembangan
              </span>
              <Activity className="h-4 w-4 text-[var(--sw-text-accent)]" />
            </div>
            <div className="mt-3 text-sm font-bold text-[var(--sw-text-primary)]">
              {latestLiveProgress
                ? `Catatan terakhir: ${latestLiveProgress.recorded_date}`
                : latestAssessment
                ? `Catatan terakhir: ${latestAssessment.date}`
                : 'Belum ada catatan'}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--sw-text-secondary)]">
              {latestLiveProgress
                ? latestLiveProgress.self_reported_changes
                : latestAssessment
                ? latestAssessment.visualObservations[0]
                : 'Catat perkembangan kulitmu secara berkala di menu Profil Kulit.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/skin-profile?tab=progress')}
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--sw-text-accent)] hover:underline"
          >
            <span>Lihat Perkembangan</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Misi Harian & Panduan Pengguna Baru */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="clinical-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--sw-border)] pb-2.5">
            <h2 className="text-sm font-bold text-[var(--sw-text-primary)]">Misi Harian</h2>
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
                      ? 'border-[#63D6CE] bg-gradient-to-r from-[#5369D9] to-[#28A9A2] text-white'
                      : 'border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] text-[var(--sw-text-secondary)]'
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
                          ? 'border-[#63D6CE] bg-[#DDF5FF] text-[#17234F]'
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
                    className={`shrink-0 text-[11px] font-semibold hover:underline ${
                      checked ? 'text-[#DDF5FF]' : 'text-[var(--sw-text-accent)]'
                    }`}
                  >
                    Buka →
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="clinical-card p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--sw-border)] pb-2.5">
            <h2 className="text-sm font-bold text-[var(--sw-text-primary)]">Panduan Cepat Pengguna Baru</h2>
            <Sparkles className="h-4 w-4 text-[var(--sw-text-accent)]" />
          </div>
          <div className="space-y-2.5">
            {[
              {
                step: '1',
                title: 'Mulai Analisis Kulit',
                desc: 'Isi profil singkat untuk mengetahui jenis dan kebutuhan kulitmu.',
                cta: 'Buka Profil Kulit',
                route: '/skin-profile',
              },
              {
                step: '2',
                title: 'Pindai Produk Skincare',
                desc: 'Foto label kemasan atau cek izin BPOM untuk melihat kecocokan produk.',
                cta: 'Buka Scan Produk',
                route: '/product-scanner',
              },
              {
                step: '3',
                title: 'Tanya Asisten Lumi',
                desc: 'Konsultasikan pertanyaan seputar kandungan atau urutan skincare harian.',
                cta: 'Tanya Lumi',
                route: '/lumi-assistant',
              },
            ].map((guide) => (
              <div
                key={guide.step}
                className="flex items-center justify-between gap-3 rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#5369D9] font-mono text-[11px] font-bold text-white">
                    {guide.step}
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-[var(--sw-text-primary)]">{guide.title}</div>
                    <div className="mt-0.5 text-[11px] text-[var(--sw-text-secondary)]">{guide.desc}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(guide.route)}
                  className="shrink-0 text-[11px] font-semibold text-[var(--sw-text-accent)] hover:underline"
                >
                  {guide.cta} →
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Produk Pilihan */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--sw-text-primary)]">Produk Pilihan &amp; Katalog</h2>
          <button
            type="button"
            onClick={() => navigate('/smart-recommendations')}
            className="text-xs font-semibold text-[var(--sw-text-accent)] hover:underline"
          >
            Lihat Semua Rekomendasi →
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
                    className="rounded-md bg-gradient-to-r from-[#5369D9] to-[#28A9A2] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:brightness-105"
                  >
                    Analisis Formula
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/smart-recommendations?tab=comparison')}
                    className="rounded-md border border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--sw-text-primary)] hover:bg-[var(--sw-surface-active)]"
                  >
                    Bandingkan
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
