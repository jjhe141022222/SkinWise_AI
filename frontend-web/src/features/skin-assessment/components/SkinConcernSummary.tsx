import React from 'react';
import type { GeneratedSkinProfileDto } from '@/services/skin-assessment-service';

export const SkinConcernSummary: React.FC<{ profile: GeneratedSkinProfileDto }> = ({ profile }) => (
  <div className="clinical-card p-5 space-y-3 text-xs">
    <h3 className="text-sm font-bold text-ink">Keluhan &amp; Tujuan Perawatan</h3>
    <div>
      <div className="font-semibold text-ink-muted mb-1">Keluhan Utama:</div>
      <div className="flex flex-wrap gap-1.5">
        {profile.main_concerns.map((c) => (
          <span key={c} className="rounded border border-border bg-beige/50 px-2 py-0.5 font-medium">
            {c}
          </span>
        ))}
      </div>
    </div>
    <div>
      <div className="font-semibold text-ink-muted mb-1">Tujuan Pengguna:</div>
      <div className="flex flex-wrap gap-1.5">
        {profile.skincare_goals.map((g) => (
          <span key={g} className="rounded border border-sage/30 bg-[var(--sw-surface-elevated)] px-2 py-0.5 font-medium text-[var(--sw-text-accent)]">
            {g}
          </span>
        ))}
      </div>
    </div>
  </div>
);
