import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiClientError, apiRequest, refreshSessionWithStatus } from '@/services/api-client';

describe('api-client non-JSON and auth error guard', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('throws BACKEND_UNAVAILABLE when SPA rewrite returns HTML instead of JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response('<!doctype html><html><body>SPA</body></html>', {
          status: 200,
          headers: { 'content-type': 'text/html; charset=utf-8' },
        }),
      ),
    );

    await expect(apiRequest('/products')).rejects.toMatchObject({
      name: 'Error',
      status: 503,
      code: 'BACKEND_UNAVAILABLE',
    });
  });

  it('preserves explicit authorization errors without hiding them', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ detail: { code: 'FORBIDDEN', message: 'Admin access required' } }), {
          status: 403,
          headers: { 'content-type': 'application/json' },
        }),
      ),
    );

    try {
      await apiRequest('/admin/bpom/sync');
      throw new Error('Expected ApiClientError');
    } catch (err) {
      expect(err).toBeInstanceOf(ApiClientError);
      expect((err as ApiClientError).status).toBe(403);
      expect((err as ApiClientError).code).toBe('FORBIDDEN');
    }
  });

  it('returns network_error when refresh endpoint returns non-JSON HTML', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response('<html></html>', {
          status: 200,
          headers: { 'content-type': 'text/html' },
        }),
      ),
    );

    const status = await refreshSessionWithStatus();
    expect(status).toBe('network_error');
  });
});
