import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Compass, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { LUMI_FEATURE_GUIDES } from '@/data/lumiFeatureGuides';
import { useLumiGuide } from './useLumiGuide';
import { LumiMascot } from '@/components/brand/LumiMascot';
import { FloatingStars, TinyHearts } from '@/components/brand/CuteOrnaments';

export const LumiBeautyQuestMap: React.FC = () => {
  const navigate = useNavigate();
  const { exploredRoutes, soundEnabled, toggleSound, openTour } = useLumiGuide();

  const total = LUMI_FEATURE_GUIDES.length;
  const exploredCount = LUMI_FEATURE_GUIDES.filter((g) =>
    g.matchPaths.some((p) => exploredRoutes.includes(p))
  ).length;
  const pct = Math.round((exploredCount / total) * 100);

  return (
    <section
      aria-label="Lumi's Beauty Quest Adventure Map"
      className="relative overflow-hidden rounded-clinical-lg border border-[var(--sw-border-accent)] bg-[var(--sw-surface)] p-5 shadow-clinical sm:p-6"
    >
      <FloatingStars className="pointer-events-none absolute right-6 top-4 opacity-70" />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--sw-border)] pb-4">
        <div className="flex items-center gap-4">
          <LumiMascot size="md" mood="excited" className="hidden sm:block" />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-[var(--sw-text-accent)]" />
              <h2 className="text-base font-extrabold tracking-tight text-[var(--sw-text-primary)] sm:text-lg">
                Lumi&apos;s Beauty Quest · Adventure Map
              </h2>
              <TinyHearts className="h-4 w-6 opacity-85" />
            </div>
            <p className="max-w-xl text-xs text-[var(--sw-text-secondary)]">
            Jelajahi 6 fitur utama SkinWise AI bersama Lumi. Setiap fitur memberi sambutan khusus pada
            kunjungan pertamamu!
          </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute quest sound effects' : 'Enable quest sound effects'}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] px-3 py-1.5 text-[11px] font-semibold text-[var(--sw-text-secondary)] hover:border-[var(--sw-border-accent)] hover:text-[var(--sw-text-primary)]"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[var(--sw-text-accent)]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[var(--sw-text-muted)]" />
            )}
            <span>Sound: {soundEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => openTour(0)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#A85F7C] px-3.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#D58AA6]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Guided Tour</span>
          </button>
        </div>
      </div>

      {/* Quest Progress Bar */}
      <div className="mt-4 rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/65 p-3.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[var(--sw-text-primary)]">
            Quest Progress: {exploredCount} / {total} Missions Explored
          </span>
          <span className="font-mono font-bold text-[var(--sw-text-accent)]">{pct}%</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--sw-surface)]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#A85F7C] via-[#D58AA6] to-[#C9B8DF] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Connected Mission Grid */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {LUMI_FEATURE_GUIDES.map((mission) => {
          const explored = mission.matchPaths.some((p) => exploredRoutes.includes(p));
          return (
            <div
              key={mission.id}
              className={`group flex flex-col justify-between rounded-clinical border p-4 transition-all ${
                explored
                  ? 'border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)]/90'
                  : 'border-[var(--sw-border)] bg-[var(--sw-canvas)]/55 hover:border-[var(--sw-border-accent)] hover:bg-[var(--sw-surface-elevated)]/55'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-[var(--sw-border-accent)]/70 bg-[var(--sw-surface)] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--sw-text-accent)]">
                    Mission {String(mission.missionNumber).padStart(2, '0')}
                  </span>

                  {explored ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#A85F7C] bg-[var(--sw-surface-active)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--sw-text-accent)]">
                      <CheckCircle2 className="h-3 w-3" />
                      Explored
                    </span>
                  ) : (
                    <span className="rounded-full border border-[var(--sw-border)] bg-[var(--sw-surface)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--sw-text-muted)]">
                      Not Explored
                    </span>
                  )}
                </div>

                <h3 className="mt-2.5 text-sm font-bold text-[var(--sw-text-primary)]">{mission.title}</h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--sw-text-secondary)]">
                  {mission.summary}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {mission.subfeatures.slice(0, 3).map((sub) => (
                    <span
                      key={sub}
                      className="rounded-full border border-[var(--sw-border)] bg-[var(--sw-surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--sw-text-accent)]"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-[var(--sw-border)]/80 pt-2.5">
                <span className="text-[10px] font-medium text-[var(--sw-text-muted)]">
                  {mission.status === 'operational'
                    ? 'Aktif'
                    : mission.status === 'demo'
                    ? 'Mode Demo'
                    : 'Konfigurasi Eksternal'}
                </span>
                <button
                  type="button"
                  onClick={() => navigate(mission.route)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--sw-text-accent)] hover:text-white"
                >
                  <span>{explored ? 'Visit Again' : 'Explore Mission'}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
