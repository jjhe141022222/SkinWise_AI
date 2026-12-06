import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, RefreshCw, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LumiMascot } from '@/components/brand/LumiMascot';
import { LumoMascot } from '@/components/brand/LumoMascot';
import { useAppState } from '@/store/useAppState';
import { playSparkleChime, playSuccessChime } from '@/services/sound-effects';
import { getBubbleBreakCopy, type BubbleBreakCondition } from './littleBubbleBreakCopy';

interface BubbleItem {
  id: number;
  xPct: number;
  yPct: number;
  sizePx: number;
  variant: 'lemon' | 'aqua' | 'blue' | 'lavender';
  delayMs: number;
  popped: boolean;
}

export interface LittleBubbleBreakProps {
  condition?: BubbleBreakCondition;
  compact?: boolean;
  hideBackButton?: boolean;
  onBack?: () => void;
  onRetry?: () => void;
  className?: string;
}

const BUBBLE_VARIANTS: BubbleItem['variant'][] = ['lemon', 'aqua', 'blue', 'lavender'];

const VARIANT_CLASSES: Record<BubbleItem['variant'], string> = {
  lemon:
    'border-[#FACC15]/85 bg-gradient-to-br from-[#FFFBEB]/95 via-[#FEF08A]/80 to-[#FDE047]/85 shadow-[0_6px_18px_rgba(250,204,21,0.38),inset_0_2px_6px_rgba(255,255,255,0.9)]',
  aqua: 'border-[#63D6CE]/80 bg-gradient-to-br from-[#DDF5FF]/90 via-[#63D6CE]/65 to-[#35BDB5]/75 shadow-[0_6px_18px_rgba(99,214,206,0.38),inset_0_2px_6px_rgba(255,255,255,0.85)]',
  blue: 'border-[#5369D9]/70 bg-gradient-to-br from-[#EAF7FF]/90 via-[#8D96F5]/60 to-[#5369D9]/75 shadow-[0_6px_18px_rgba(83,105,217,0.34),inset_0_2px_6px_rgba(255,255,255,0.85)]',
  lavender:
    'border-[#A5A9F5]/80 bg-gradient-to-br from-[#F4EEFF]/90 via-[#C7B8FA]/65 to-[#A5A9F5]/80 shadow-[0_6px_18px_rgba(165,169,245,0.36),inset_0_2px_6px_rgba(255,255,255,0.85)]',
};

function createBubbleWave(startId: number, count: number): BubbleItem[] {
  const items: BubbleItem[] = [];
  for (let i = 0; i < count; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    items.push({
      id: startId + i,
      xPct: 12 + col * 22 + ((i * 7) % 9),
      yPct: 22 + row * 38 + ((i * 11) % 12),
      sizePx: 44 + ((i * 9) % 18),
      variant: BUBBLE_VARIANTS[i % BUBBLE_VARIANTS.length],
      delayMs: (i % 5) * 180,
      popped: false,
    });
  }
  return items;
}

export const LittleBubbleBreak: React.FC<LittleBubbleBreakProps> = ({
  condition = 'NOT_IMPLEMENTED',
  compact = false,
  hideBackButton = false,
  onBack,
  onRetry,
  className = '',
}) => {
  const navigate = useNavigate();
  const { language, theme } = useAppState();
  const isId = language === 'id';
  const isLight = theme === 'light';
  const copy = getBubbleBreakCopy(condition, language);

  const nextIdRef = useRef(100);
  const respawnTimerRef = useRef<number | null>(null);
  const [score, setScore] = useState(0);
  const [soundMuted, setSoundMuted] = useState(false);
  const [activeSpeaker, setActiveSpeaker] = useState<'both' | 'lumi' | 'lumo'>('both');
  const [bubbles, setBubbles] = useState<BubbleItem[]>(() => createBubbleWave(1, 8));

  useEffect(() => {
    return () => {
      if (respawnTimerRef.current !== null) {
        window.clearTimeout(respawnTimerRef.current);
      }
    };
  }, []);

  const handlePopBubble = useCallback(
    (bubbleId: number) => {
      setBubbles((prev) => {
        const target = prev.find((b) => b.id === bubbleId);
        if (!target || target.popped) return prev;
        return prev.map((b) => (b.id === bubbleId ? { ...b, popped: true } : b));
      });
      setScore((s) => {
        const next = s + 1;
        if (!soundMuted) {
          if (next % 5 === 0) {
            playSuccessChime();
          } else {
            playSparkleChime();
          }
        }
        return next;
      });

      if (respawnTimerRef.current !== null) {
        window.clearTimeout(respawnTimerRef.current);
      }
      respawnTimerRef.current = window.setTimeout(() => {
        setBubbles((prev) => {
          const remaining = prev.filter((b) => !b.popped);
          if (remaining.length >= 6) return remaining;
          const needed = 8 - remaining.length;
          const fresh = createBubbleWave(nextIdRef.current, needed);
          nextIdRef.current += needed;
          return [...remaining, ...fresh];
        });
      }, 320);
    },
    [soundMuted],
  );

  const handlePlayAgain = () => {
    setScore(0);
    const fresh = createBubbleWave(nextIdRef.current, 8);
    nextIdRef.current += 8;
    setBubbles(fresh);
  };

  const handleGoBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <section
      aria-label="Little Bubble Break"
      className={`rounded-2xl border p-4 sm:p-6 backdrop-blur-xl transition-colors ${
        isLight
          ? 'border-[#8D96F5]/40 bg-gradient-to-br from-white/95 via-[#EAF7FF]/92 to-[#EDE8FF]/92 text-[#17234F] shadow-[0_14px_36px_rgba(83,105,217,0.14)]'
          : 'border-[#63D6CE]/35 bg-gradient-to-br from-[#17234F]/92 via-[#202A65]/92 to-[#2B2763]/92 text-white shadow-[0_14px_36px_rgba(12,18,44,0.45)]'
      } ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${
            isLight
              ? 'border-[#5369D9]/35 bg-[#E9EAFF] text-[#303E91]'
              : 'border-[#63D6CE]/45 bg-[#303E91]/70 text-[#BFF7E6]'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          {copy.badge}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSoundMuted((m) => !m)}
            aria-pressed={!soundMuted}
            aria-label={soundMuted ? (isId ? 'Aktifkan suara pop' : 'Unmute pop sound') : isId ? 'Bisukan suara pop' : 'Mute pop sound'}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
              isLight
                ? 'border-[#8D96F5]/40 bg-white text-[#303E91] hover:bg-[#E9EAFF]'
                : 'border-[#A5A9F5]/40 bg-[#17234F]/80 text-[#EAF7FF] hover:bg-[#303E91]'
            }`}
          >
            {soundMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-[#35BDB5]" />}
            <span>{soundMuted ? (isId ? 'Bisu' : 'Muted') : isId ? 'Suara' : 'Sound'}</span>
          </button>

          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold ${
              isLight
                ? 'border-[#FACC15]/70 bg-[#FFFBEB] text-[#17234F]'
                : 'border-[#FDE047]/45 bg-[#17234F]/85 text-[#FEF08A]'
            }`}
            data-testid="bubble-break-score"
          >
            <span>{isId ? 'Skor Gelembung' : 'Bubble Score'}:</span>
            <span className="text-sm text-[#D97706] dark:text-[#FDE047]">{score}</span>
          </div>
        </div>
      </div>

      <div className="mt-3">
        <h2 className="text-base font-bold sm:text-lg">{copy.title}</h2>
        <p className={`mt-1 text-xs sm:text-sm ${isLight ? 'text-[#4B5884]' : 'text-[#CBD5F5]'}`}>
          {copy.subtitle}
        </p>
      </div>

      {/* Lumi (Lemony Yellow Original) & Lumo (Ocean Tech Companion) Dialogue */}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div
          onClick={() => setActiveSpeaker((prev) => (prev === 'lumi' ? 'both' : 'lumi'))}
          className={`flex items-center gap-3 rounded-2xl border p-3 transition-all cursor-pointer ${
            activeSpeaker === 'lumi' ? 'ring-2 ring-[#FACC15]' : ''
          } ${
            isLight
              ? 'border-[#FACC15]/55 bg-[#FFFDF0]/95'
              : 'border-[#FDE047]/35 bg-[#2A2648]/80'
          }`}
        >
          <LumiMascot
            size={compact ? 'sm' : 'inline'}
            mood={score > 0 && score % 5 === 0 ? 'excited' : copy.lumiMood}
            className="shrink-0"
          />
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#CA8A04] dark:text-[#FDE047]">
              Lumi · Lemony Companion
            </div>
            <p className={`mt-1 text-xs leading-relaxed ${isLight ? 'text-[#202A65]' : 'text-[#EAF7FF]'}`}>
              {copy.lumiLine}
            </p>
          </div>
        </div>

        <div
          onClick={() => setActiveSpeaker((prev) => (prev === 'lumo' ? 'both' : 'lumo'))}
          className={`flex items-center gap-3 rounded-2xl border p-3 transition-all cursor-pointer ${
            activeSpeaker === 'lumo' ? 'ring-2 ring-[#A5A9F5]' : ''
          } ${
            isLight
              ? 'border-[#A5A9F5]/50 bg-[#F1EEFF]/90'
              : 'border-[#A5A9F5]/35 bg-[#26235E]/75'
          }`}
        >
          <LumoMascot
            size={compact ? 'sm' : 'inline'}
            mood={copy.lumoMood}
            className="shrink-0"
          />
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#5369D9] dark:text-[#A5A9F5]">
              Lumo · Ocean Tech Guide
            </div>
            <p className={`mt-1 text-xs leading-relaxed ${isLight ? 'text-[#202A65]' : 'text-[#EAF7FF]'}`}>
              {copy.lumoLine}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Bubble Popping Playfield */}
      <div
        className={`relative mt-4 w-full overflow-hidden rounded-2xl border ${
          compact ? 'h-44 sm:h-48' : 'h-56 sm:h-64'
        } ${
          isLight
            ? 'border-[#8D96F5]/35 bg-gradient-to-b from-[#DDF5FF]/85 via-[#EAF7FF]/80 to-[#E9EAFF]/85'
            : 'border-[#63D6CE]/30 bg-gradient-to-b from-[#131C42]/90 via-[#1E285E]/85 to-[#2B2560]/90'
        }`}
      >
        <div
          className={`pointer-events-none absolute inset-x-0 top-2 text-center text-[11px] font-medium ${
            isLight ? 'text-[#52618E]' : 'text-[#A5A9F5]'
          }`}
        >
          {isId
            ? 'Klik, sentuh, atau tekan Enter/Spasi pada gelembung untuk memecahkannya!'
            : 'Click, tap, or press Enter/Space on the bubbles to pop them!'}
        </div>

        {bubbles.map((bubble) => (
          <button
            key={bubble.id}
            type="button"
            disabled={bubble.popped}
            aria-label={isId ? `Pecahkan gelembung ${bubble.id}` : `Pop bubble ${bubble.id}`}
            onClick={() => handlePopBubble(bubble.id)}
            style={{
              left: `${bubble.xPct}%`,
              top: `${bubble.yPct}%`,
              width: `${bubble.sizePx}px`,
              height: `${bubble.sizePx}px`,
              animationDelay: `${bubble.delayMs}ms`,
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#FDE047] ${
              VARIANT_CLASSES[bubble.variant]
            } ${
              bubble.popped
                ? 'scale-150 opacity-0 pointer-events-none'
                : 'lumi-float cursor-pointer hover:scale-110 active:scale-90'
            }`}
          >
            <span className="pointer-events-none absolute left-2 top-1.5 h-2.5 w-2.5 rounded-full bg-white/85" />
          </button>
        ))}
      </div>

      {/* Action Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handlePlayAgain}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#5369D9] to-[#35BDB5] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 active:scale-[0.98]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {isId ? 'Main Lagi' : 'Play Again'}
          </button>

          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                isLight
                  ? 'border-[#5369D9]/45 bg-white text-[#303E91] hover:bg-[#E9EAFF]'
                  : 'border-[#63D6CE]/55 bg-[#202A65] text-[#BFF7E6] hover:bg-[#303E91]'
              }`}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {isId ? 'Coba Lagi' : 'Retry'}
            </button>
          )}
        </div>

        {!hideBackButton && (
          <button
            type="button"
            onClick={handleGoBack}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
              isLight
                ? 'border-[#8D96F5]/45 bg-[#F8FBFF] text-[#17234F] hover:bg-[#E9EAFF]'
                : 'border-[#A5A9F5]/40 bg-[#17234F]/80 text-[#EAF7FF] hover:bg-[#303E91]'
            }`}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isId ? 'Kembali ke Halaman Sebelumnya' : 'Back to Previous Page'}
          </button>
        )}
      </div>
    </section>
  );
};
