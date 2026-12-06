import React from 'react';
import { Home, RefreshCw, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LumiMascot } from '@/components/brand/LumiMascot';
import { useAppState } from '@/store/useAppState';
import {
  getMaintenanceReasonLabel,
  type MaintenanceReason,
} from './lumiMaintenanceHelper';

export interface LumiMaintenanceCardProps {
  reason: MaintenanceReason;
  checking?: boolean;
  onRetry: () => void;
  onGoDashboard?: () => void;
}

export const LumiMaintenanceCard: React.FC<LumiMaintenanceCardProps> = ({
  reason,
  checking = false,
  onRetry,
  onGoDashboard,
}) => {
  const navigate = useNavigate();
  const { language, theme } = useAppState();
  const isLight = theme === 'light';
  const reasonDetail = getMaintenanceReasonLabel(reason, language);

  const handleDashboard = () => {
    if (onGoDashboard) {
      onGoDashboard();
      return;
    }
    navigate('/overview');
  };

  return (
    <section
      aria-label="Lumi Temporary Maintenance Mode"
      className={`relative overflow-hidden rounded-3xl border p-6 sm:p-8 backdrop-blur-xl transition-all ${
        isLight
          ? 'border-[#FACC15]/60 bg-gradient-to-br from-white/95 via-[#FFFDF0]/95 to-[#EAF7FF]/95 text-[#17234F] shadow-[0_18px_42px_rgba(250,204,21,0.16),0_8px_24px_rgba(99,214,206,0.14)]'
          : 'border-[#FDE047]/45 bg-gradient-to-br from-[#17234F]/95 via-[#26254A]/92 to-[#1B315A]/92 text-white shadow-[0_18px_42px_rgba(10,16,42,0.5)]'
      }`}
    >
      <div className="flex flex-col items-center gap-6 md:flex-row md:items-start">
        {/* Original Lemony Yellow Lumi Mascot with Cute Apologetic Pose */}
        <div className="flex flex-col items-center shrink-0">
          <div
            className={`rounded-3xl border p-3 ${
              isLight
                ? 'border-[#FDE047]/65 bg-[#FFFBEB]/90'
                : 'border-[#FDE047]/35 bg-[#2A2648]/80'
            }`}
          >
            <LumiMascot size="feature" mood="sad" />
          </div>
          <span
            className={`mt-2.5 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${
              isLight
                ? 'border-[#63D6CE]/60 bg-[#EAF7FF] text-[#157A75]'
                : 'border-[#63D6CE]/45 bg-[#17234F]/85 text-[#BFF7E6]'
            }`}
          >
            <Sparkles className="h-3 w-3 animate-pulse" />
            <span>Lumi sedang dalam pemulihan.</span>
          </span>
        </div>

        {/* Friendly Apology Copy */}
        <div className="min-w-0 flex-1 space-y-3 text-center md:text-left">
          <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
            <span
              className={`rounded-full border px-3 py-0.5 text-[11px] font-semibold ${
                isLight
                  ? 'border-[#FACC15]/70 bg-[#FEF9C3] text-[#854D0E]'
                  : 'border-[#FDE047]/40 bg-[#3B3359] text-[#FEF08A]'
              }`}
            >
              {reasonDetail}
            </span>
          </div>

          <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
            Lumi Sedang Istirahat Sebentar! 🍋
          </h2>

          <div
            className={`space-y-2.5 text-xs leading-relaxed sm:text-sm ${
              isLight ? 'text-[#2C3B6E]' : 'text-[#EAF7FF]'
            }`}
          >
            <p className="font-semibold">Huhu, maaf ya! 🥺💛</p>
            <p>
              Sepertinya Lumi sedang mengalami sedikit gangguan dan belum bisa menemanimu
              menjawab pertanyaan untuk sementara waktu.
            </p>
            <p>
              Lumi sedang berusaha memulihkan semuanya supaya bisa kembali membantu kamu
              merawat kulit dan menjawab berbagai pertanyaan.
            </p>
            <p>
              Jangan khawatir, ya! Fitur SkinWise lainnya tetap bisa kamu gunakan seperti biasa.
            </p>
            <p className="font-semibold">Terima kasih sudah sabar menunggu Lumi! 💛</p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 md:justify-start">
            <button
              type="button"
              onClick={onRetry}
              disabled={checking}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5369D9] to-[#35BDB5] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
              <span>{checking ? 'Memeriksa...' : 'Coba Lagi'}</span>
            </button>

            <button
              type="button"
              onClick={handleDashboard}
              className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-bold transition active:scale-[0.98] ${
                isLight
                  ? 'border-[#8D96F5]/50 bg-white text-[#17234F] hover:bg-[#E9EAFF]'
                  : 'border-[#63D6CE]/45 bg-[#17234F]/85 text-[#EAF7FF] hover:bg-[#303E91]'
              }`}
            >
              <Home className="h-3.5 w-3.5" />
              <span>Kembali ke Dashboard</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
