import { afterEach, describe, expect, it, vi } from 'vitest';
import { setInMemoryAccessToken, hasInMemoryAccessToken } from '@/services/api-client';
import { collectionService } from '@/services/collection-service';
import { evidenceService } from '@/services/evidence-service';
import { assistantService } from '@/services/assistant-service';

describe('Phase B live backend service wiring', () => {
  afterEach(() => {
    setInMemoryAccessToken(null);
    vi.restoreAllMocks();
  });

  it('tracks in-memory access token presence accurately', () => {
    setInMemoryAccessToken(null);
    expect(hasInMemoryAccessToken()).toBe(false);
    setInMemoryAccessToken('jwt-demo-token');
    expect(hasInMemoryAccessToken()).toBe(true);
  });

  it('calls /collections CRUD endpoints and /evidence query endpoint', async () => {
    vi.stubGlobal('window', {
      setTimeout: globalThis.setTimeout,
      clearTimeout: globalThis.clearTimeout,
    });
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    });
    vi.stubGlobal('fetch', fetchMock);

    await collectionService.list();
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/collections'),
      expect.any(Object)
    );

    await evidenceService.list({ q: 'Niacinamide', limit: 25 });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/evidence?q=Niacinamide&limit=25'),
      expect.any(Object)
    );

    await assistantService.getStatus();
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/ai/status'),
      expect.any(Object)
    );
  });
});
