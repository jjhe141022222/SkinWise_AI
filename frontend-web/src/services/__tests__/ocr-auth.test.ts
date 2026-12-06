import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ApiClientError,
  hasInMemoryAccessToken,
  refreshSessionWithStatus,
  setInMemoryAccessToken,
  setInMemoryRefreshToken,
} from '@/services/api-client';
import { authService } from '@/services/auth-service';
import { barcodeService } from '@/services/barcode-service';
import { profileService } from '@/services/profile-service';
import { routineService } from '@/services/routine-service';
import { scannerService } from '@/services/scanner-service';

describe('Product Label OCR Authentication & Session Refresh', () => {
  afterEach(() => {
    setInMemoryAccessToken(null);
    setInMemoryRefreshToken(null);
    vi.unstubAllGlobals();
  });

  it('attaches Bearer access token to multipart/form-data OCR image upload', async () => {
    setInMemoryAccessToken('access-tok-123');
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({
        image_id: 'img-1',
        scan_id: 'scan-1',
        capture_category: 'ingredient_label',
        quality_report: {
          resolution: '800x600',
          blur_level: 100,
          brightness: 140,
          contrast: 50,
          text_readability: 'good',
          suitable: true,
          issues: [],
          suggestions: [],
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const blob = new Blob(['fake-jpg'], { type: 'image/jpeg' });
    const res = await scannerService.uploadScanImage('scan-1', blob, 'ingredient_label', 1);

    expect(res.image_id).toBe('img-1');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/v1/scans/scan-1/images');
    const headers = init.headers as Headers;
    expect(headers.get('Authorization')).toBe('Bearer access-tok-123');
    expect(headers.has('Content-Type')).toBe(false);
    expect(init.body).toBeInstanceOf(FormData);
  });

  it('refreshes expired access token once on 401 and retries OCR image upload safely', async () => {
    setInMemoryAccessToken('expired-access-tok');
    setInMemoryRefreshToken('valid-refresh-tok');

    const fetchMock = vi
      .fn()
      // 1. Initial upload returns 401
      .mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        json: async () => ({ detail: { code: 'UNAUTHORIZED', message: 'Missing or invalid Bearer token.' } }),
      })
      // 2. Refresh endpoint succeeds with new access token
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          access_token: 'fresh-access-tok',
          refresh_token: 'fresh-refresh-tok',
          token_type: 'bearer',
          expires_in_seconds: 1800,
        }),
      })
      // 3. Retried upload succeeds with fresh access token
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => ({
          image_id: 'img-2',
          scan_id: 'scan-2',
          capture_category: 'ingredient_label',
          quality_report: {
            resolution: '800x600',
            blur_level: 100,
            brightness: 140,
            contrast: 50,
            text_readability: 'good',
            suitable: true,
            issues: [],
            suggestions: [],
          },
        }),
      });

    vi.stubGlobal('fetch', fetchMock);

    const blob = new Blob(['fake-jpg'], { type: 'image/jpeg' });
    const res = await scannerService.uploadScanImage('scan-2', blob, 'ingredient_label', 1);

    expect(res.image_id).toBe('img-2');
    expect(fetchMock).toHaveBeenCalledTimes(3);
    const retryHeaders = (fetchMock.mock.calls[2][1] as RequestInit).headers as Headers;
    expect(retryHeaders.get('Authorization')).toBe('Bearer fresh-access-tok');
  });

  it('clears session and stops without infinite loop when refresh fails', async () => {
    setInMemoryAccessToken('expired-access-tok');
    setInMemoryRefreshToken('revoked-refresh-tok');

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        json: async () => ({ detail: { code: 'UNAUTHORIZED', message: 'Expired' } }),
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        json: async () => ({ detail: { code: 'UNAUTHORIZED', message: 'Refresh revoked' } }),
      });

    vi.stubGlobal('fetch', fetchMock);

    const blob = new Blob(['fake-jpg'], { type: 'image/jpeg' });
    await expect(
      scannerService.uploadScanImage('scan-3', blob, 'ingredient_label', 1),
    ).rejects.toBeInstanceOf(ApiClientError);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(hasInMemoryAccessToken()).toBe(false);
  });

  it('restores session via HttpOnly cookie on startup and deduplicates concurrent refreshes', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        access_token: 'cookie-restored-access',
        refresh_token: 'rotated-refresh',
        token_type: 'bearer',
        expires_in_seconds: 900,
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const [s1, s2] = await Promise.all([refreshSessionWithStatus(), refreshSessionWithStatus()]);
    expect(s1).toBe('authenticated');
    expect(s2).toBe('authenticated');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect((fetchMock.mock.calls[0][1] as RequestInit).credentials).toBe('include');
    expect(hasInMemoryAccessToken()).toBe(true);
  });

  it('does not destroy valid tokens on transient network errors and clears them on explicit logout', async () => {
    setInMemoryAccessToken('valid-access');
    setInMemoryRefreshToken('valid-refresh');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Network unreachable')));

    const status = await refreshSessionWithStatus();
    expect(status).toBe('network_error');
    expect(hasInMemoryAccessToken()).toBe(true);

    const logoutFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ status: 'logged_out' }),
    });
    vi.stubGlobal('fetch', logoutFetch);
    await authService.logout();
    expect(hasInMemoryAccessToken()).toBe(false);
    expect((logoutFetch.mock.calls[0][1] as RequestInit).credentials).toBe('include');
  });

  it('waits for in-flight startup session restore before firing protected feature requests and attaches Bearer header', async () => {
    let resolveRefresh!: (val: unknown) => void;
    const refreshPending = new Promise((res) => {
      resolveRefresh = res;
    });

    const fetchMock = vi.fn((url: string, _init?: RequestInit) => {
      void _init;
      if (url.endsWith('/auth/refresh')) {
        return refreshPending;
      }
      return Promise.resolve({
        ok: true,
        status: 200,
        json: async () => ({ items: [] }),
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    // Start startup session restore while access token is still null
    const restorePromise = refreshSessionWithStatus();

    // Immediately fire protected requests across multiple features
    const p1 = profileService.getMyProfile();
    const p2 = routineService.list();
    const p3 = barcodeService.scanImage(new Blob(['img'], { type: 'image/jpeg' }));

    // Only /auth/refresh should have been sent so far (protected requests wait!)
    expect(fetchMock).toHaveBeenCalledTimes(1);

    resolveRefresh({
      ok: true,
      status: 200,
      json: async () => ({
        access_token: 'restored-global-token',
        refresh_token: 'new-refresh-token',
        token_type: 'bearer',
        expires_in_seconds: 900,
      }),
    });

    await Promise.all([restorePromise, p1, p2, p3]);
    expect(fetchMock).toHaveBeenCalledTimes(4);

    // Every outgoing protected request must carry the restored Bearer token
    for (let i = 1; i <= 3; i++) {
      const init = fetchMock.mock.calls[i][1] as RequestInit;
      const headers = init.headers as Headers;
      expect(headers.get('Authorization')).toBe('Bearer restored-global-token');
      expect(init.credentials).toBe('include');
    }
  });
});
