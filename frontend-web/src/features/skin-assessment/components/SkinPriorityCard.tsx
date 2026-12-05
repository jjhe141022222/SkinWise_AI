import React from 'react';
import type { GeneratedSkinProfileDto } from '@/services/skin-assessment-service';

export const SkinPriorityCard: React.FC<{ profile: GeneratedSkinProfileDto }> = ({ profile }) => (
  <div className="clinical-card p-5 space-y-3 text-xs">
    <h3 className="text-sm font-bold text-ink">Prioritas Perawatan &amp; Catatan Bahan</h3>
    <div>
      <div className="font-semibold text-forest mb-1">Prioritas Perawatan Kulit:</div>
      <ul className="space-y-1 text-ink-muted">
        {profile.skincare_priorities.map((p) => (
          <li key={p}>• {p}</li>
        ))}
      </ul>
    </div>
    <div>
      <div className="font-semibold text-ink mb-1">Fokus Perawatan Disarankan:</div>
      <ul className="space-y-1 text-ink-muted">
        {profile.recommended_focus.map((f) => (
          <li key={f}>• {f}</li>
        ))}
      </ul>
    </div>
    {profile.ingredient_cautions.length > 0 && (
      <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-3">
        <div className="font-semibold text-[var(--sw-text-primary)]">Peringatan Sensitivitas Bahan:</div>
        <ul className="mt-1 space-y-1 text-ink-muted">
          {profile.ingredient_cautions.map((c) => (
            <li key={c}>• {c}</li>
          ))}
        </ul>
      </div>
    )}
  </div>
);
