import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { HelpCircle, RotateCcw, Sparkles, X } from 'lucide-react';
import { getFeatureGuideByRoute } from '@/data/lumiFeatureGuides';
import { useLumiGuide } from './useLumiGuide';
import { LumiMascot } from '@/components/brand/LumiMascot';
import { LumiSpeechBubble } from '@/components/brand/LumiSpeechBubble';

export const LumiContextualHelp: React.FC = () => {
  const { pathname } = useLocation();
  const { openTour, openTourForRoute, openSplash, replayFeatureWelcome } = useLumiGuide();
  const [open, setOpen] = useState(false);

  const guide = getFeatureGuideByRoute(pathname);
  const title = guide ? `Lumi · ${guide.title}` : 'Lumi · Panduan SkinWise AI';
  const tip = guide
    ? guide.contextualTip
    : 'Selamat datang! Klik "Explore with Lumi ✨" untuk mengenal 15 fitur SkinWise AI satu per satu dalam bahasa yang santai.';
  const pose = guide ? guide.lumiPose : 'welcome';

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5 sm:bottom-5 sm:right-5">
      {open && (
        <div className="w-[min(90vw,340px)]">
          <LumiSpeechBubble tailSide="bottom" className="border-[#A85F7C] bg-[var(--sw-surface)] p-4 shadow-elevated">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <LumiMascot size="sm" mood={pose} className="shrink-0" />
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

            <p className="mt-2.5 text-xs leading-relaxed text-[var(--sw-text-secondary)]">{tip}</p>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--sw-border)] pt-2.5">
              {guide && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      replayFeatureWelcome(guide.route);
                    }}
                    className="inline-flex items-center gap-1 rounded-clinical bg-[#A85F7C] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#D58AA6]"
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
                className="inline-flex items-center gap-1 rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-canvas)]/70 px-2.5 py-1.5 text-[11px] font-semibold text-[var(--sw-text-secondary)] hover:text-white"
              >
                <span>Tur 6 Fitur</span>
              </button>
            </div>
          </LumiSpeechBubble>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle Lumi contextual help"
        className="group inline-flex items-center gap-2 rounded-full border border-[var(--sw-border-accent)] bg-[var(--sw-surface-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--sw-text-primary)] shadow-elevated transition-all hover:border-[#D58AA6] hover:bg-[var(--sw-surface-active)]"
      >
        <HelpCircle className="h-4 w-4 text-[var(--sw-text-accent)]" />
        <span>Tanya Lumi</span>
      </button>
    </div>
  );
};
