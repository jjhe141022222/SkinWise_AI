import React from 'react';
import { ShieldAlert } from 'lucide-react';
import type { GeneratedSkinProfileDto } from '@/services/skin-assessment-service';

export const SkinProfileCard: React.FC<{ profile: GeneratedSkinProfileDto }> = ({ profile }) => (
  <div className="clinical-card p-5 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
      <div>
        <div className="text-[11px] font-bold uppercase tracking-wider text-sage">
          Karakteristik Kulit Yang Dilaporkan
        </div>
        <h2 className="text-lg font-bold text-ink">{profile.primary_skin_type}</h2>
      </div>
      <span className="font-mono text-xs text-ink-muted">
        {new Date(profile.generated_at).toLocaleDateString()}
      </span>
    </div>

    {profile.secondary_characteristics.length > 0 && (
      <div className="flex flex-wrap gap-1.5">
        {profile.secondary_characteristics.map((c) => (
          <span key={c} className="rounded bg-[var(--sw-surface-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--sw-text-accent)]">
            {c}
          </span>
        ))}
      </div>
    )}

    <div className="space-y-2 text-xs">
      <div className="font-bold text-ink">Penjelasan Pembuatan Profil (Berdasarkan Jawaban Anda):</div>
      {profile.profile_explanation.map((ex, i) => (
        <div key={i} className="rounded-clinical border border-border bg-beige/30 p-3">
          <div className="font-semibold text-ink">{ex.conclusion}</div>
          <div className="mt-0.5 text-ink-muted">{ex.based_on}</div>
          <div className="mt-0.5 text-[11px] text-sage">{ex.note}</div>
        </div>
      ))}
    </div>

    <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-3 text-xs text-[var(--sw-text-primary)]">
      <div className="flex items-center gap-1.5 font-semibold">
        <ShieldAlert className="h-4 w-4 shrink-0" />
        <span>Disclaimer Non-Diagnostik</span>
      </div>
      <p className="mt-1">
        Hasil ini merupakan profil perawatan kulit berdasarkan informasi yang Anda berikan, bukan
        diagnosis medis. Konsultasikan dengan dokter kulit untuk keluhan yang menetap, berat, atau
        memburuk.
      </p>
    </div>
  </div>
);
