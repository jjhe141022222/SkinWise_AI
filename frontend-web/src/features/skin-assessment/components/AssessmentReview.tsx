import React from 'react';
import type { SkinAssessmentDraftDto } from '@/services/skin-assessment-service';

export const AssessmentReview: React.FC<{ draft: SkinAssessmentDraftDto }> = ({ draft }) => (
  <div className="space-y-3 text-xs">
    <div className="rounded-clinical border border-border bg-beige/40 p-3.5 space-y-1.5">
      <div><strong>Jenis Kulit Dilaporkan:</strong> {draft.selected_skin_type || 'Belum dipilih'}</div>
      <div><strong>Minyak / Kering / Sensitivitas:</strong> {draft.oiliness} / {draft.dryness_tightness} / {draft.reported_sensitivity}</div>
      <div><strong>Keluhan ({draft.concerns.length}):</strong> {draft.concerns.join(', ') || '—'}</div>
      <div><strong>Tujuan ({draft.goals.length}):</strong> {draft.goals.join(', ') || '—'}</div>
      <div><strong>Sensitivitas Bahan:</strong> {draft.sensitivities.join(', ') || 'Tidak ada'}</div>
    </div>
    <p className="text-ink-muted">
      Dengan mengonfirmasi, sistem akan menghasilkan profil perawatan kulit non-diagnostik berdasarkan jawaban Anda.
    </p>
  </div>
);
