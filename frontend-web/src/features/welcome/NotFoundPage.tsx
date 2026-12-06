import React from 'react';
import { ArrowLeft, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LumiMascot } from '@/components/brand/LumiMascot';
import { LumoMascot } from '@/components/brand/LumoMascot';
import { useAppState } from '@/store/useAppState';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();
  const { authUser, theme } = useAppState();
  const isLight = theme === 'light';

  return (
    <section
      aria-label="404 Page Not Found"
      className={`mx-auto max-w-2xl rounded-3xl border p-6 text-center backdrop-blur-xl sm:p-10 ${
        isLight
          ? 'border-[#8D96F5]/45 bg-white/92 text-[#17234F]'
          : 'border-[#63D6CE]/35 bg-[#17234F]/90 text-white'
      }`}
    >
      <div className="flex items-center justify-center gap-3">
        <LumiMascot size="sm" mood="confused" />
        <LumoMascot size="sm" mood="explaining" />
      </div>
      <div className="mt-4 text-xs font-bold uppercase tracking-widest text-[#5369D9] dark:text-[#63D6CE]">
        404 · Not Found
      </div>
      <h1 className="mt-1 text-2xl font-extrabold">Halaman Tidak Ditemukan</h1>
      <p className="mt-2 text-xs leading-relaxed text-ink-muted sm:text-sm">
        Maaf, alamat halaman yang kamu tuju tidak tersedia. Kamu bisa kembali ke halaman sebelumnya atau menuju beranda utama SkinWise AI.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate(authUser ? '/overview' : '/'))}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#8D96F5]/50 px-4 py-2 text-xs font-semibold hover:bg-[#E9EAFF] dark:hover:bg-[#303E91]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali</span>
        </button>
        <button
          type="button"
          onClick={() => navigate(authUser ? '/overview' : '/')}
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#5369D9] to-[#35BDB5] px-5 py-2 text-xs font-bold text-white"
        >
          <Home className="h-3.5 w-3.5" />
          <span>{authUser ? 'Ke Dashboard' : 'Ke Welcome Page'}</span>
        </button>
      </div>
    </section>
  );
};
