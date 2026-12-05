import React from 'react';
import { VerificationStatus } from './VerificationStatus';
import type { ProductRecord } from '@/types';

export const ProductCard: React.FC<{
  product: ProductRecord;
  actions?: React.ReactNode;
}> = ({ product, actions }) => (
  <article className="clinical-card flex flex-col justify-between p-5 transition-all hover:border-[var(--sw-border-accent)] hover:shadow-elevated">
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--sw-text-accent)]">
          {product.brand} · {product.category}
        </span>
        <VerificationStatus state={product.bpomStatus} />
      </div>
      <h3 className="mt-2 text-sm font-bold text-[var(--sw-text-primary)]">{product.name}</h3>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {product.keyActives.slice(0, 3).map((act) => (
          <span
            key={act}
            className="rounded-full border border-[var(--sw-border-accent)]/70 bg-[var(--sw-surface-elevated)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--sw-text-primary)]"
          >
            {act}
          </span>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-[var(--sw-text-muted)]">
        <span>{product.inciList.length} INCI tokens</span>
        <span className="font-mono">pH {product.estimatedPhWindow}</span>
      </div>
    </div>
    {actions && <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--sw-border)] pt-3">{actions}</div>}
  </article>
);
