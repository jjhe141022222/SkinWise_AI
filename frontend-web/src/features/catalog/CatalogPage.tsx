import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/ui/PageHeader';
import { SearchInput } from '@/components/ui/SearchInput';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  productService,
  type CatalogFacetsDto,
  type CatalogProductDto,
} from '@/services/product-service';

export const CatalogPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [verificationState, setVerificationState] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState<'completeness' | 'price_asc' | 'price_desc' | 'name'>('completeness');

  const [products, setProducts] = useState<CatalogProductDto[]>([]);
  const [facets, setFacets] = useState<CatalogFacetsDto | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeProduct, setActiveProduct] = useState<CatalogProductDto | null>(null);

  useEffect(() => {
    productService.facets().then(setFacets).catch(() => setFacets(null));
  }, []);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await productService.list({
          q: search.trim() || undefined,
          brand: brand || undefined,
          category: category || undefined,
          verification_state: verificationState || undefined,
          max_price: maxPrice ? Number(maxPrice) : undefined,
          sort_by: sortBy,
          limit: 60,
        });
        if (active) setProducts(res);
      } catch (err) {
        if (active) {
          setErrorMsg(err instanceof Error ? err.message : 'Unable to load product catalog.');
          setProducts([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 180);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search, brand, category, verificationState, maxPrice, sortBy]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skincare Product Catalog"
        description="Explore Indonesian and international skincare formulations with INCI composition, data completeness, and verification provenance."
        badge={facets ? `${facets.total_visible_products} PRODUCTS · ${facets.brands.length} BRANDS` : 'LIVE CATALOG'}
        breadcrumbs={[{ label: 'Workspace' }, { label: 'Product Catalog' }]}
      />

      <div className="clinical-card p-4 space-y-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search product name, brand, or INCI ingredient (e.g. Niacinamide, CeraVe, Azarine)..."
        />
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5 text-xs">
          <select
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            aria-label="Filter by brand"
            className="rounded-clinical border border-border bg-surface px-3 py-2 text-ink"
          >
            <option value="">All Brands</option>
            {(facets?.brands || []).map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="rounded-clinical border border-border bg-surface px-3 py-2 text-ink"
          >
            <option value="">All Categories</option>
            {(facets?.categories || []).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={verificationState}
            onChange={(e) => setVerificationState(e.target.value)}
            aria-label="Filter by verification state"
            className="rounded-clinical border border-border bg-surface px-3 py-2 text-ink"
          >
            <option value="">All Verification States</option>
            {(facets?.verification_states || []).map((vs) => (
              <option key={vs} value={vs}>
                {vs}
              </option>
            ))}
          </select>

          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max Price (IDR)"
            aria-label="Maximum price in IDR"
            className="rounded-clinical border border-border bg-surface px-3 py-2 text-ink"
          />

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort catalog"
            className="rounded-clinical border border-border bg-surface px-3 py-2 text-ink"
          >
            <option value="completeness">Sort: Completeness</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-clinical border border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] p-4 text-xs text-[var(--sw-text-primary)]">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="clinical-card p-6 text-center text-xs text-ink-muted">
          Loading skincare catalog...
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          title="No Matching Products"
          description="Try broadening your search query or clearing the brand/category/price filters."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {products.map((prod) => (
            <article key={prod.id} className="clinical-card p-4 flex flex-col justify-between space-y-3">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="font-bold uppercase tracking-wider text-sage">
                    {prod.brand} · {prod.normalized_category || prod.category}
                  </span>
                  <span className="rounded bg-beige px-2 py-0.5 font-semibold text-ink-muted">
                    {prod.verification_state}
                  </span>
                </div>
                <h2 className="text-sm font-bold text-ink">{prod.name}</h2>
                {prod.description && (
                  <p className="text-xs text-ink-muted line-clamp-2">{prod.description}</p>
                )}
                <div className="font-mono text-[11px] text-ink-muted">
                  {prod.price_range_idr || 'Price unavailable'}
                  {prod.size_volume ? ` · ${prod.size_volume}` : ''}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
                <span className="font-mono text-[11px] text-ink-muted">
                  Completeness: {prod.completeness_score}% · {prod.ingredients.length} INCI
                </span>
                <button
                  type="button"
                  onClick={() => setActiveProduct(prod)}
                  className="font-semibold text-forest hover:underline"
                >
                  Inspect Product →
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(activeProduct)}
        onClose={() => setActiveProduct(null)}
        title={activeProduct?.name || ''}
        subtitle={
          activeProduct
            ? `${activeProduct.brand} · ${activeProduct.normalized_category || activeProduct.category}`
            : ''
        }
      >
        {activeProduct && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-[var(--sw-surface-elevated)] px-2 py-0.5 font-semibold text-[var(--sw-text-accent)]">
                {activeProduct.verification_state}
              </span>
              <span className="rounded bg-beige px-2 py-0.5 font-semibold text-ink-muted">
                Record: {activeProduct.record_status}
              </span>
              {activeProduct.bpom_registration_number && (
                <span className="font-mono text-ink">
                  BPOM: {activeProduct.bpom_registration_number}
                </span>
              )}
            </div>

            {activeProduct.description && <p className="text-ink-muted">{activeProduct.description}</p>}

            <div className="grid grid-cols-2 gap-3 rounded-clinical border border-border bg-beige/40 p-3">
              <div>
                <div className="font-semibold text-ink">Size &amp; Price</div>
                <div className="text-ink-muted">
                  {activeProduct.size_volume || 'N/A'} · {activeProduct.price_range_idr || 'Unavailable'}
                </div>
              </div>
              <div>
                <div className="font-semibold text-ink">Completeness &amp; Source</div>
                <div className="text-ink-muted">
                  {activeProduct.completeness_score}% · {activeProduct.data_source || 'Catalog'}
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-ink">
                INCI Composition ({activeProduct.ingredients.length})
              </h4>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {activeProduct.ingredients.map((ing) => (
                  <span
                    key={`${ing.ingredient_order}-${ing.raw_ocr_text}`}
                    className={`rounded border px-2 py-0.5 text-[11px] ${
                      ing.verification_status === 'UNKNOWN'
                        ? 'border-[var(--sw-border)] bg-[var(--sw-surface-elevated)] text-[var(--sw-text-primary)]'
                        : 'border-border bg-surface text-ink'
                    }`}
                  >
                    {ing.ingredient_order}. {ing.raw_ocr_text}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-border pt-3">
              <button
                type="button"
                onClick={() => {
                  setActiveProduct(null);
                  navigate('/comparison');
                }}
                className="rounded-clinical border border-border bg-surface px-3 py-1.5 font-semibold text-ink hover:bg-beige/60"
              >
                Compare Products
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveProduct(null);
                  navigate('/recommendations');
                }}
                className="rounded-clinical bg-[#A85F7C] px-3 py-1.5 font-semibold text-white hover:bg-[#D58AA6]"
              >
                Check Profile Fit
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
