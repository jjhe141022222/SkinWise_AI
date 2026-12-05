import React, { useEffect, useState } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { DataTable } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  productService,
  type CatalogProductDto,
  type ProductComparisonResponseDto,
} from '@/services/product-service';

export const ProductComparisonPage: React.FC = () => {
  const [catalog, setCatalog] = useState<CatalogProductDto[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [comparison, setComparison] = useState<ProductComparisonResponseDto | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    productService
      .list({ limit: 50, sort_by: 'completeness' })
      .then((items) => {
        setCatalog(items);
        if (items.length >= 2) {
          setSelectedIds(items.slice(0, 2).map((p) => p.id));
        }
      })
      .catch((err) => {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to load catalog products.');
      });
  }, []);

  useEffect(() => {
    if (selectedIds.length < 2) {
      setComparison(null);
      return;
    }
    let active = true;
    setLoading(true);
    setErrorMsg(null);
    productService
      .compare(selectedIds)
      .then((res) => {
        if (active) setComparison(res);
      })
      .catch((err) => {
        if (active) {
          setErrorMsg(err instanceof Error ? err.message : 'Comparison failed.');
          setComparison(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedIds]);

  const toggleProduct = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.length > 2
          ? prev.filter((x) => x !== id)
          : prev
        : [...prev.slice(-3), id]
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Side-by-Side Product Comparison"
        description="Compare real catalog formulations across INCI composition, shared & unique ingredients, functional categories, compatibility cautions, price, and verification status."
        badge="LIVE COMPARISON ENGINE"
        breadcrumbs={[{ label: 'Workspace' }, { label: 'Product Comparison' }]}
      />

      <div className="clinical-card p-4 space-y-2">
        <div className="text-xs font-semibold text-ink">
          Select 2–4 Products from Catalog ({catalog.length} available):
        </div>
        {catalog.length === 0 ? (
          <p className="text-xs text-ink-muted">Loading catalog products...</p>
        ) : (
          <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
            {catalog.map((p) => {
              const active = selectedIds.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => toggleProduct(p.id)}
                  className={`rounded-clinical border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-forest bg-forest text-white'
                      : 'border-border bg-surface text-ink-muted hover:text-ink'
                  }`}
                >
                  {p.brand} — {p.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="rounded-clinical border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="clinical-card p-6 text-center text-xs text-ink-muted">
          Comparing selected formulations...
        </div>
      ) : !comparison ? (
        <EmptyState
          title="Select at Least 2 Products"
          description="Choose 2 to 4 products above to compare INCI ingredients, verification state, and profile compatibility."
        />
      ) : (
        <div className="space-y-4">
          <div className="clinical-card p-4 space-y-2 text-xs">
            <div>
              <strong className="text-ink">
                Shared INCI Ingredients ({comparison.shared_ingredients.length}):{' '}
              </strong>
              <span className="text-ink-muted">
                {comparison.shared_ingredients.length > 0
                  ? comparison.shared_ingredients.join(', ')
                  : 'None'}
              </span>
            </div>
            {comparison.key_differences.length > 0 && (
              <ul className="space-y-1 text-ink-muted">
                {comparison.key_differences.map((d) => (
                  <li key={d}>• {d}</li>
                ))}
              </ul>
            )}
          </div>

          <DataTable
            rowKey={(r) => r.product_id}
            data={comparison.products}
            columns={[
              {
                key: 'product',
                header: 'Product',
                render: (p) => (
                  <div>
                    <div className="text-xs font-semibold text-sage">
                      {p.brand} · {p.category}
                    </div>
                    <div className="font-bold text-ink">{p.name}</div>
                    <div className="font-mono text-[11px] text-ink-muted">
                      {p.price_range_idr || 'Price N/A'} {p.size_volume ? `· ${p.size_volume}` : ''}
                    </div>
                  </div>
                ),
              },
              {
                key: 'status',
                header: 'Verification & Completeness',
                render: (p) => (
                  <div className="text-xs">
                    <span className="rounded bg-beige px-2 py-0.5 font-semibold text-ink">
                      {p.verification_state}
                    </span>
                    <div className="mt-1 font-mono text-[11px] text-ink-muted">
                      {p.completeness_score}% complete · {p.verified_ingredient_count}/
                      {p.ingredient_count} INCI linked
                    </div>
                  </div>
                ),
              },
              {
                key: 'unique',
                header: 'Unique Ingredients',
                render: (p) => (
                  <span className="text-xs text-ink-muted">
                    {p.unique_ingredients.slice(0, 6).join(', ') || 'None'}
                  </span>
                ),
              },
              {
                key: 'compat',
                header: comparison.skin_profile_used
                  ? `Compatibility (${comparison.skin_profile_used})`
                  : 'Compatibility Notes',
                render: (p) => (
                  <span className="text-xs text-ink-muted">
                    {p.compatibility_notes[0] || 'No major formulation cautions'}
                  </span>
                ),
              },
            ]}
          />

          <p className="text-[11px] text-ink-muted">{comparison.disclaimer}</p>
        </div>
      )}
    </div>
  );
};
