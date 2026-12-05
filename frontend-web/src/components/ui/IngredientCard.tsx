import React from 'react';
import { ArrowRight } from 'lucide-react';
import { EvidenceBadge } from './EvidenceBadge';
import type { IngredientMonograph } from '@/types';

export const IngredientCard: React.FC<{
  ingredient: IngredientMonograph;
  onInspect: (id: string) => void;
}> = ({ ingredient, onInspect }) => (
  <article className="clinical-card flex flex-col justify-between p-4">
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold text-forest">{ingredient.inciName}</span>
        <EvidenceBadge level={ingredient.evidenceLevel} />
      </div>
      <div className="mt-1 text-xs font-medium text-ink-muted">{ingredient.commonName}</div>
      <div className="mt-2 text-xs text-ink-muted line-clamp-2">{ingredient.benefits}</div>
    </div>
    <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
      <span className="text-ink-muted">{ingredient.heoRole}</span>
      <button
        type="button"
        onClick={() => onInspect(ingredient.ingredientId)}
        className="inline-flex items-center gap-1 font-semibold text-forest hover:underline"
      >
        <span>Inspect Monograph</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  </article>
);
