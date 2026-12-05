import React from 'react';
import { VerificationStatus } from './VerificationStatus';
import type { ProductRecord } from '@/types';

export const ProductCard: React.FC<{
  product: ProductRecord;
  actions?: React.ReactNode;
}> = ({ product, actions }) => (
  <article className="clinical-card flex flex-col justify-between p-4">
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-sage">
          {product.brand} · {product.category}
        </span>
        <VerificationStatus state={product.bpomStatus} />
      </div>
      <h3 className="mt-2 text-sm font-bold text-ink">{product.name}</h3>
      <div className="mt-2 flex flex-wrap gap-1">
        {product.keyActives.slice(0, 3).map((act) => (
          <span
            key={act}
            className="rounded border border-border bg-beige/50 px-2 py-0.5 text-[11px] font-medium text-ink"
          >
            {act}
          </span>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-ink-muted">
        <span>{product.inciList.length} INCI tokens</span>
        <span className="font-mono">pH {product.estimatedPhWindow}</span>
      </div>
    </div>
    {actions && <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-3">{actions}</div>}
  </article>
);
