import React from 'react';
import type { SkinAssessmentRecordDto } from '@/services/skin-assessment-service';

export const AssessmentHistory: React.FC<{ items: SkinAssessmentRecordDto[] }> = ({ items }) => (
  <div className="clinical-card p-5 space-y-3">
    <h3 className="text-sm font-bold text-ink">Riwayat Evaluasi Kulit</h3>
    {items.length === 0 ? (
      <p className="text-xs text-ink-muted">Belum ada riwayat evaluasi tersimpan di server.</p>
    ) : (
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.assessment_id} className="flex items-center justify-between rounded-clinical border border-border bg-surface p-3 text-xs">
            <div>
              <div className="font-semibold text-ink">
                {item.primary_skin_type || 'Draft Evaluasi'} ({item.status})
              </div>
              <div className="font-mono text-[11px] text-ink-muted">
                {new Date(item.created_at).toLocaleString()}
              </div>
            </div>
            <span className="rounded bg-beige px-2 py-0.5 text-[11px] font-medium">
              Langkah {item.current_step}/6
            </span>
          </div>
        ))}
      </div>
    )}
  </div>
);
