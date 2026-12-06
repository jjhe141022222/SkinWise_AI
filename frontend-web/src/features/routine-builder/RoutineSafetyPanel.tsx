import React from 'react';
import { AlertTriangle, Info, ShieldAlert } from 'lucide-react';
import type { RoutineSafetyFindingDto } from '@/services/routine-service';

const severityStyle: Record<string, string> = {
  INFO: 'border-border bg-beige/40 text-ink',
  CAUTION: 'border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] text-[var(--sw-text-primary)]',
  WARNING: 'border-[#5369D9] bg-[var(--sw-surface-elevated)] text-[var(--sw-text-primary)]',
  REVIEW_REQUIRED: 'border-[#5369D9] bg-[var(--sw-surface-elevated)] text-[var(--sw-text-primary)]',
};

export const RoutineSafetyPanel: React.FC<{
  findings: RoutineSafetyFindingDto[];
  layeringWarnings?: string[];
  disclaimer?: string;
}> = ({ findings, layeringWarnings = [], disclaimer }) => (
  <section className="clinical-card p-5 space-y-4">
    <div className="flex items-center justify-between border-b border-border pb-3">
      <div className="flex items-center gap-2">
        <ShieldAlert className="h-4 w-4 text-forest" />
        <h3 className="text-sm font-bold text-ink">Routine Safety &amp; Layering Validation</h3>
      </div>
      <span className="font-mono text-xs text-ink-muted">{findings.length} finding(s)</span>
    </div>

    {layeringWarnings.length > 0 && (
      <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-3 text-xs text-[var(--sw-text-primary)] space-y-1">
        <div className="font-bold">Catatan Urutan Pemakaian (Manual Order Review)</div>
        {layeringWarnings.map((w) => (
          <div key={w}>• {w}</div>
        ))}
      </div>
    )}

    {findings.length === 0 ? (
      <div className="rounded-clinical border border-border bg-mint-subtle/40 p-3 text-xs text-forest">
        Tidak ditemukan konflik bahan aktif utama atau iritasi kumulatif dari data produk yang tersedia.
      </div>
    ) : (
      <div className="space-y-3">
        {findings.map((f, idx) => (
          <div
            key={`${f.rule_id}-${idx}`}
            className={`rounded-clinical border p-3.5 text-xs space-y-1.5 ${
              severityStyle[f.severity] || severityStyle.INFO
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-bold">
                {f.severity === 'INFO' ? (
                  <Info className="h-3.5 w-3.5" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5" />
                )}
                <span>{f.severity}</span>
              </span>
              <span className="font-mono text-[11px] opacity-80">{f.evidence_status}</span>
            </div>
            <p>{f.explanation}</p>
            {f.affected_products.length > 0 && (
              <div className="text-[11px]">
                <strong>Produk:</strong> {f.affected_products.join(', ')}
              </div>
            )}
            {f.affected_ingredients.length > 0 && (
              <div className="text-[11px]">
                <strong>Bahan:</strong> {f.affected_ingredients.join(', ')}
              </div>
            )}
            <div className="text-[11px] font-medium">
              <strong>Saran:</strong> {f.recommended_action}
            </div>
          </div>
        ))}
      </div>
    )}

    {disclaimer && (
      <p className="border-t border-border pt-3 text-[11px] text-ink-muted">{disclaimer}</p>
    )}
  </section>
);
