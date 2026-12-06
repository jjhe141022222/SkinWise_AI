import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  Gamepad2,
  LogIn,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { LumiMascot, type LumiPose } from '@/components/brand/LumiMascot';
import { LumoMascot } from '@/components/brand/LumoMascot';
import { LittleBubbleBreak } from '@/components/lumi/LittleBubbleBreak';
import { Modal } from '@/components/ui/Modal';
import { useAppState } from '@/store/useAppState';
import { SHOWCASE_FEATURES, type ShowcaseFeatureItem } from './featureDemosData';

const LUMI_EXPRESSIONS: Array<{ id: string; label: string; mood: LumiPose; line: string }> = [
  {
    id: 'happy',
    label: 'Senang',
    mood: 'happy',
    line: 'Hai! Aku Lumi, teman ceriamu untuk menjelajahi dunia skincare!',
  },
  {
    id: 'excited',
    label: 'Bersemangat',
    mood: 'excited',
    line: 'Ayo coba fitur demo atau pecahkan gelembung jelly bersamaku! 🍋✨',
  },
  {
    id: 'confused',
    label: 'Bingung',
    mood: 'confused',
    line: 'Bingung baca daftar bahan INCI yang panjang? Tenang, kita cek bareng-bareng!',
  },
  {
    id: 'sad',
    label: 'Sedih Lucu',
    mood: 'sad',
    line: 'Kalau ada fitur yang lagi gangguan, jangan sedih ya—main Little Bubble Break dulu aja!',
  },
];

const LUMO_EXPRESSIONS: Array<{ id: string; label: string; mood: LumiPose; line: string }> = [
  {
    id: 'welcome',
    label: 'Tersenyum',
    mood: 'welcome',
    line: 'Dan aku Lumo. Aku akan membantu menjelaskan fitur dan informasi yang tersedia di SkinWise AI.',
  },
  {
    id: 'explaining',
    label: 'Menjelaskan',
    mood: 'explaining',
    line: 'Setiap informasi bahan aktif dan rutinitas dirancang agar mudah dipahami tanpa istilah yang membingungkan.',
  },
  {
    id: 'encouraging',
    label: 'Memberi Semangat',
    mood: 'encouraging',
    line: 'Mulai pelan-pelan dari mengenali tipe kulitmu—konsistensi jauh lebih penting daripada banyaknya produk.',
  },
];

function triggerAuthModal(mode: 'login' | 'register' | 'forgot'): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('skinwise:open-auth', { detail: { mode } }));
}

export const PublicWelcomePage: React.FC<{ initialAuthMode?: 'login' | 'register' }> = ({
  initialAuthMode,
}) => {
  const { authUser, authInitializing, theme } = useAppState();
  const isLight = theme === 'light';

  const [selectedDemo, setSelectedDemo] = useState<ShowcaseFeatureItem | null>(null);
  const [demoRunDone, setDemoRunDone] = useState(false);
  const [lumiExprIdx, setLumiExprIdx] = useState(0);
  const [lumoExprIdx, setLumoExprIdx] = useState(0);

  React.useEffect(() => {
    if (initialAuthMode && !authInitializing && !authUser) {
      triggerAuthModal(initialAuthMode);
    }
  }, [initialAuthMode, authInitializing, authUser]);

  // Authenticated users visiting public welcome routes go directly to dashboard
  if (!authInitializing && authUser) {
    return <Navigate to="/overview" replace />;
  }

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const activeLumi = LUMI_EXPRESSIONS[lumiExprIdx];
  const activeLumo = LUMO_EXPRESSIONS[lumoExprIdx];

  return (
    <div className="space-y-12 pb-8">
      {/* PHASE 3 — HERO SECTION */}
      <section
        className={`relative overflow-hidden rounded-3xl border p-6 sm:p-10 backdrop-blur-xl ${
          isLight
            ? 'border-[#8D96F5]/45 bg-gradient-to-br from-white/95 via-[#EAF7FF]/92 to-[#EDE8FF]/92 text-[#17234F] shadow-[0_20px_50px_rgba(83,105,217,0.16)]'
            : 'border-[#63D6CE]/35 bg-gradient-to-br from-[#17234F]/92 via-[#202A65]/92 to-[#2E2768]/92 text-white shadow-[0_20px_50px_rgba(10,16,42,0.5)]'
        }`}
      >
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                isLight
                  ? 'border-[#FACC15]/70 bg-[#FFFBEB] text-[#92400E]'
                  : 'border-[#FDE047]/45 bg-[#2A2648]/90 text-[#FEF08A]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Bright Ocean Jelly × Modern Beauty Tech
            </span>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              Your Skin, Your Story, Your Smart Companion.
            </h1>

            <p
              className={`text-base font-medium sm:text-lg ${
                isLight ? 'text-[#3B4B7D]' : 'text-[#DDF5FF]'
              }`}
            >
              Discover smarter skincare with SkinWise AI.
            </p>

            {/* Dual Mascot Greeting */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div
                className={`rounded-2xl border p-3.5 text-xs leading-relaxed ${
                  isLight
                    ? 'border-[#FACC15]/60 bg-[#FFFDF0]/95 text-[#17234F]'
                    : 'border-[#FDE047]/40 bg-[#2A2648]/85 text-[#FFFBEB]'
                }`}
              >
                <div className="font-bold text-[#CA8A04] dark:text-[#FDE047]">Lumi</div>
                <p className="mt-1">Haiiii! Aku Lumi! 🍋 Selamat datang di SkinWise AI!</p>
              </div>
              <div
                className={`rounded-2xl border p-3.5 text-xs leading-relaxed ${
                  isLight
                    ? 'border-[#A5A9F5]/55 bg-[#F1EEFF]/90 text-[#17234F]'
                    : 'border-[#A5A9F5]/40 bg-[#24235C]/85 text-[#EAF7FF]'
                }`}
              >
                <div className="font-bold text-[#5369D9] dark:text-[#A5A9F5]">Lumo</div>
                <p className="mt-1">
                  Yuk, kenali fitur-fitur kami sebelum memulai perjalanan skincare-mu.
                </p>
              </div>
            </div>

            {/* Hero CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => scrollToSection('feature-showcase')}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5369D9] to-[#35BDB5] px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:brightness-110 active:scale-[0.98]"
              >
                <span>Explore Features</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('bubble-break-zone')}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-bold transition active:scale-[0.98] ${
                  isLight
                    ? 'border-[#FACC15]/80 bg-[#FFFBEB] text-[#92400E] hover:bg-[#FEF3C7]'
                    : 'border-[#FDE047]/55 bg-[#2A2648] text-[#FEF08A] hover:bg-[#3A3462]'
                }`}
              >
                <Gamepad2 className="h-3.5 w-3.5" />
                <span>Play with Lumi</span>
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('get-started')}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-bold transition active:scale-[0.98] ${
                  isLight
                    ? 'border-[#8D96F5]/50 bg-white text-[#17234F] hover:bg-[#E9EAFF]'
                    : 'border-[#63D6CE]/45 bg-[#17234F]/85 text-[#EAF7FF] hover:bg-[#303E91]'
                }`}
              >
                <span>Get Started</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Lumi (Lemony Original) & Lumo Mascots */}
          <div className="flex items-center justify-center gap-2 sm:gap-4 lg:col-span-5">
            <div className="flex flex-col items-center">
              <LumiMascot size="feature" mood="happy" />
              <span className="mt-1 rounded-full bg-[#FEF08A]/80 px-2.5 py-0.5 text-[11px] font-bold text-[#854D0E]">
                Lumi
              </span>
            </div>
            <div className="flex flex-col items-center">
              <LumoMascot size="feature" mood="welcome" />
              <span className="mt-1 rounded-full bg-[#E9EAFF]/90 px-2.5 py-0.5 text-[11px] font-bold text-[#303E91]">
                Lumo
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* PHASE 4 — LITTLE BUBBLE BREAK MINI-GAME */}
      <div id="bubble-break-zone" className="scroll-mt-24">
        <LittleBubbleBreak condition="PLAY_BREAK" hideBackButton />
      </div>

      {/* PHASE 5 — INTERACTIVE FEATURE SHOWCASE */}
      <section id="feature-showcase" className="scroll-mt-24 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#63D6CE]/50 bg-[#EAF7FF] px-3 py-1 text-[11px] font-semibold text-[#17234F] dark:bg-[#17234F] dark:text-[#BFF7E6]">
              <FlaskConical className="h-3.5 w-3.5" />
              Interactive Feature Showcase
            </span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
              Kenali 9 Fitur Utama SkinWise AI
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-ink-muted">
              Coba demo interaktif dengan data simulasi sebelum membuat akun—tanpa mengubah data atau mengirim ke API produksi.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SHOWCASE_FEATURES.map((feat) => (
            <article
              key={feat.id}
              className="clinical-card flex flex-col justify-between rounded-2xl p-5 transition-transform hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-ink">{feat.name}</h3>
                  <span className="rounded-full border border-[#63D6CE]/55 bg-[#EAF7FF] px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-[#157A75] dark:bg-[#17234F] dark:text-[#63D6CE]">
                    {feat.badge}
                  </span>
                </div>

                {/* Visual Preview Card */}
                <div
                  className={`mt-3 rounded-xl border p-3 ${
                    isLight
                      ? 'border-[#8D96F5]/30 bg-gradient-to-br from-[#F4FAFF] to-[#EEF0FF]'
                      : 'border-[#63D6CE]/25 bg-gradient-to-br from-[#17234F]/90 to-[#252A63]/90'
                  }`}
                >
                  <div className="flex flex-wrap gap-1.5">
                    {feat.previewHighlights.map((tag) => (
                      <span
                        key={tag}
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          isLight
                            ? 'bg-white text-[#303E91] shadow-xs'
                            : 'bg-[#303E91]/80 text-[#DDF5FF]'
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-ink-muted">{feat.description}</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedDemo(feat);
                  setDemoRunDone(false);
                }}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#5369D9]/45 bg-[#E9EAFF]/70 px-4 py-2 text-xs font-bold text-[#303E91] transition hover:bg-[#5369D9] hover:text-white dark:bg-[#242D6B] dark:text-[#DDF5FF] dark:hover:bg-[#5369D9]"
              >
                <span>Explore Demo</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* PHASE 6 — MEET LUMI & LUMO */}
      <section
        id="meet-mascots"
        className={`rounded-3xl border p-6 sm:p-8 backdrop-blur-xl ${
          isLight
            ? 'border-[#8D96F5]/40 bg-white/90 text-[#17234F]'
            : 'border-[#63D6CE]/35 bg-[#17234F]/88 text-white'
        }`}
      >
        <h2 className="text-2xl font-extrabold tracking-tight">Meet Lumi &amp; Lumo</h2>
        <p className="mt-1 text-xs sm:text-sm text-ink-muted">
          Klik tombol ekspresi untuk berinteraksi dengan kedua maskot SkinWise AI.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Lumi Card */}
          <div
            className={`rounded-2xl border p-5 ${
              isLight
                ? 'border-[#FACC15]/60 bg-[#FFFDF0]/95'
                : 'border-[#FDE047]/35 bg-[#2A2648]/80'
            }`}
          >
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <LumiMascot size="md" mood={activeLumi.mood} />
              <div className="min-w-0 flex-1 text-center sm:text-left">
                <div className="text-sm font-extrabold text-[#CA8A04] dark:text-[#FDE047]">
                  Lumi · Lemony Companion
                </div>
                <p className="mt-1.5 text-xs leading-relaxed sm:text-sm">{activeLumi.line}</p>
                <div className="mt-3 flex flex-wrap justify-center gap-1.5 sm:justify-start">
                  {LUMI_EXPRESSIONS.map((expr, idx) => (
                    <button
                      key={expr.id}
                      type="button"
                      onClick={() => setLumiExprIdx(idx)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                        idx === lumiExprIdx
                          ? 'bg-[#FACC15] text-[#17234F]'
                          : 'border border-[#FACC15]/50 bg-white/70 text-[#854D0E] hover:bg-[#FEF08A]/60 dark:bg-[#17234F]/70 dark:text-[#FEF08A]'
                      }`}
                    >
                      {expr.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Lumo Card */}
          <div
            className={`rounded-2xl border p-5 ${
              isLight
                ? 'border-[#A5A9F5]/55 bg-[#F1EEFF]/90'
                : 'border-[#A5A9F5]/35 bg-[#24235C]/80'
            }`}
          >
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <LumoMascot size="md" mood={activeLumo.mood} />
              <div className="min-w-0 flex-1 text-center sm:text-left">
                <div className="text-sm font-extrabold text-[#5369D9] dark:text-[#A5A9F5]">
                  Lumo · Smart Ocean Guide
                </div>
                <p className="mt-1.5 text-xs leading-relaxed sm:text-sm">{activeLumo.line}</p>
                <div className="mt-3 flex flex-wrap justify-center gap-1.5 sm:justify-start">
                  {LUMO_EXPRESSIONS.map((expr, idx) => (
                    <button
                      key={expr.id}
                      type="button"
                      onClick={() => setLumoExprIdx(idx)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                        idx === lumoExprIdx
                          ? 'bg-[#5369D9] text-white'
                          : 'border border-[#8D96F5]/50 bg-white/70 text-[#303E91] hover:bg-[#E9EAFF] dark:bg-[#17234F]/70 dark:text-[#DDF5FF]'
                      }`}
                    >
                      {expr.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PHASE 7 — GET STARTED */}
      <section
        id="get-started"
        className="scroll-mt-24 rounded-3xl border border-[#63D6CE]/45 bg-gradient-to-r from-[#5369D9] via-[#477AD8] to-[#35BDB5] p-6 text-white shadow-lg sm:p-10"
      >
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-extrabold sm:text-3xl">Ready to start your skin journey?</h2>
          <p className="mt-2 text-sm text-[#EAF7FF]">
            Kenali kebutuhan kulitmu dan mulai perjalanan skincare bersama SkinWise AI.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => triggerAuthModal('register')}
              className="inline-flex items-center gap-2 rounded-full bg-[#FDE047] px-6 py-3 text-xs font-extrabold text-[#17234F] shadow-md transition hover:bg-[#FEF08A] active:scale-[0.98]"
            >
              <UserPlus className="h-4 w-4" />
              <span>Create Your Account</span>
            </button>
            <button
              type="button"
              onClick={() => triggerAuthModal('login')}
              className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/15 px-6 py-3 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/25 active:scale-[0.98]"
            >
              <LogIn className="h-4 w-4" />
              <span>Already have an account? Login</span>
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Feature Demo Modal (Dummy Data Only) */}
      <Modal
        open={Boolean(selectedDemo)}
        onClose={() => setSelectedDemo(null)}
        title={selectedDemo?.demoTitle || 'Feature Demo'}
        subtitle={selectedDemo?.demoDisclaimer}
      >
        {selectedDemo && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-[#8D96F5]/40 bg-[var(--sw-surface-elevated)] p-3">
              <div className="font-bold text-ink">Input Simulasi (DEMO)</div>
              <p className="mt-1 text-ink-muted">{selectedDemo.demoSampleInput}</p>
            </div>

            {!demoRunDone ? (
              <button
                type="button"
                onClick={() => setDemoRunDone(true)}
                className="w-full rounded-full bg-gradient-to-r from-[#5369D9] to-[#35BDB5] py-2.5 font-bold text-white shadow-sm hover:brightness-110"
              >
                Jalankan Simulasi Demo
              </button>
            ) : (
              <div className="space-y-2 rounded-xl border border-[#63D6CE]/55 bg-[#EAF7FF]/70 p-3 dark:bg-[#17234F]/80">
                <div className="flex items-center gap-1.5 font-bold text-[#157A75] dark:text-[#63D6CE]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Hasil Simulasi (DEMO)</span>
                </div>
                <ul className="list-disc space-y-1 pl-4 text-ink">
                  {selectedDemo.demoSampleOutput.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
              <span className="text-[11px] text-ink-muted">
                Untuk menyimpan hasil &amp; memakai data asli, masuk ke akunmu.
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedDemo(null);
                  triggerAuthModal('register');
                }}
                className="rounded-full bg-[#5369D9] px-4 py-1.5 text-[11px] font-bold text-white hover:bg-[#35BDB5]"
              >
                Create Account
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
