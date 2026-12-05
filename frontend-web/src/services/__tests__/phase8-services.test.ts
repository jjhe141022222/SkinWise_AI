import { afterEach, describe, expect, it, vi } from 'vitest';
import { productService } from '../product-service';
import { recommendationService } from '../recommendation-service';
import { routineService } from '../routine-service';

vi.stubGlobal('window', globalThis);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.stubGlobal('window', globalThis);
});

describe('Phase 8 Frontend Services', () => {
  it('builds catalog search query parameters and calls /products', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [{ id: 'p1', name: 'Gel', brand: 'Azarine', category: 'Sunscreen', ingredients: [] }],
    });
    vi.stubGlobal('fetch', fetchMock);

    const res = await productService.list({
      q: 'Azarine',
      category: 'Sunscreen',
      max_price: 100000,
      sort_by: 'price_asc',
    });

    expect(res).toHaveLength(1);
    const [url] = fetchMock.mock.calls[0];
    expect(url).toContain('/api/v1/products?');
    expect(url).toContain('q=Azarine');
    expect(url).toContain('category=Sunscreen');
    expect(url).toContain('max_price=100000');
    expect(url).toContain('sort_by=price_asc');
  });

  it('calls POST /products/compare with selected product IDs', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        products: [],
        shared_ingredients: ['AQUA', 'GLYCERIN'],
        key_differences: [],
        skin_profile_used: 'Oily',
        disclaimer: 'Guideline',
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const cmp = await productService.compare(['p1', 'p2']);
    expect(cmp.shared_ingredients).toEqual(['AQUA', 'GLYCERIN']);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/v1/products/compare');
    expect(init.method).toBe('POST');
    expect(init.body).toBe(JSON.stringify({ product_ids: ['p1', 'p2'] }));
  });

  it('passes budget, verified_only, and routine duplicate filters to /recommendations/generate', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: 'r1', status: 'completed', results: [] }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await recommendationService.generate({
      category: 'Serum',
      max_price: 200000,
      verified_only: true,
      exclude_active_routine_duplicates: true,
    });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/v1/recommendations/generate');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toMatchObject({
      category: 'Serum',
      max_price: 200000,
      verified_only: true,
      exclude_active_routine_duplicates: true,
    });
  });

  it('calls routineService.getToday with timezone parameter', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ scheduled_date: '2026-12-05', am_steps: [], pm_steps: [], summary: { total_steps: 0 } }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await routineService.getToday('Asia/Jakarta');
    const [url] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/v1/routines/today?timezone_name=Asia%2FJakarta');
  });
});
