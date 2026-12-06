import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { RotateCcw, Sparkles, X } from 'lucide-react';
import { getFeatureGuideByRoute } from '@/data/lumiFeatureGuides';
import { useLumiGuide } from './useLumiGuide';
import { CompanionMascot } from '@/components/brand/CompanionMascot';
import { LumiSpeechBubble } from '@/components/brand/LumiSpeechBubble';
import { playLumiCheer } from '@/services/sound-effects';

export const LumiContextualHelp: React.FC = () => {
  const { pathname } = useLocation();
  const {
    openTour,
    openTourForRoute,
    openSplash,
    replayFeatureWelcome,
    preferredCompanion,
    setPreferredCompanion,
  } = useLumiGuide();
  const [open, setOpen] = useState(false);

  const companionName = preferredCompanion === 'lumo' ? 'Lumo' : 'Lumi';
  const guide = getFeatureGuideByRoute(pathname);
  const title = guide ? `${companionName} · ${guide.title}` : `${companionName} · Panduan SkinWise AI`;
  const tip = guide
    ? guide.contextualTip
    : 'Selamat datang! Klik "Explore with Lumi ✨" untuk mengenal 15 fitur SkinWise AI satu per satu dalam bahasa yang santai.';
  const pose = guide ? guide.lumiPose : 'welcome';

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 sm:bottom-5 sm:right-5">
      {open && (
        <div className="w-[min(90vw,340px)]">
          <LumiSpeechBubble tailSide="bottom" className="border-[#5369D9] bg-[var(--sw-surface)] p-4 shadow-elevated">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <CompanionMascot companion={preferredCompanion} size="sm" mood={pose} className="shrink-0" />
                <div>
                  <div className="text-xs font-bold text-[var(--sw-text-primary)]">{title}</div>
                  {guide && (
                    <div className="mt-0.5 text-[10px] font-semibold text-[var(--sw-text-accent)]">
                      {guide.statusLabel}
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Dismiss Lumi help"
                className="rounded-lg p-1 text-[var(--sw-text-muted)] hover:bg-[var(--sw-surface-elevated)] hover:text-[var(--sw-text-primary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-[var(--sw-text-secondary)]">
              {preferredCompanion === 'lumo' && !guide
                ? 'Butuh panduan cepat? Pilih fitur mana saja atau buka tur 6 fitur bersama Lumi & Lumo.'
                : tip}
            </p>

            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-[var(--sw-border)] bg-[var(--sw-canvas)]/55 px-2.5 py-1.5 text-[11px]">
              <span className="font-semibold text-[var(--sw-text-secondary)]">Companion:</span>
              <div className="inline-flex gap-1">
                {(['lumi', 'lumo'] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setPreferredCompanion(c)}
                    className={`rounded-full px-2.5 py-0.5 font-bold capitalize transition-colors ${
                      preferredCompanion === c
                        ? 'bg-[#5369D9] text-white'
                        : 'text-[var(--sw-text-secondary)] hover:text-[var(--sw-text-primary)]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--sw-border)] pt-2.5">
              {guide && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      replayFeatureWelcome(guide.route);
                    }}
                    className="inline-flex items-center gap-1 rounded-clinical bg-[#5369D9] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#35BDB5]"
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>Sambutan Fitur</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      openTourForRoute(pathname);
                    }}
                    className="inline-flex items-center gap-1 rounded-clinical border border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--sw-text-primary)] hover:bg-[var(--sw-surface-active)]"
                  >
                    <span>Detail Misi</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openSplash();
                }}
                className="inline-flex items-center gap-1 rounded-clinical border border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--sw-text-primary)] hover:bg-[var(--sw-surface-active)]"
              >
                <RotateCcw className="h-3 w-3 text-[var(--sw-text-accent)]" />
                <span>Sambutan Awal</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openTour(0);
                }}
                className="inline-flex items-center gap-1 rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/70 px-2.5 py-1.5 text-[11px] font-semibold text-[var(--sw-text-secondary)] hover:border-[var(--sw-border-accent)] hover:text-[var(--sw-text-primary)]"
              >
                <span>Tur 6 Fitur</span>
              </button>
            </div>
          </LumiSpeechBubble>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          setOpen((v) => {
            if (!v) playLumiCheer();
            return !v;
          });
        }}
        aria-label="Toggle Lumi contextual help"
        className="group inline-flex items-center gap-2 rounded-full border border-[var(--sw-border-accent)] bg-[var(--sw-surface)]/95 py-1.5 pl-2 pr-3.5 text-xs font-bold text-[var(--sw-text-primary)] shadow-elevated backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-[#35BDB5] hover:bg-[var(--sw-surface-elevated)] active:scale-[0.97]"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#63D6CE]/30 via-[#A5A9F5]/25 to-[#5369D9]/30 ring-1 ring-[#63D6CE]/50">
          <CompanionMascot companion={preferredCompanion} size="sm" mood={pose} interactive={false} className="w-7" />
        </span>
        <span>Tanya {companionName}</span>
      </button>
    </div>
  );
};
