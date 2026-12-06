import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ApiClientError,
  getInMemoryRefreshToken,
  hasInMemoryAccessToken,
  refreshSessionWithStatus,
  setInMemoryAccessToken,
  setInMemoryRefreshToken,
  setOnSessionExpiredListener,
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

  it('persists rotated refresh_token across reloads, notifies session-expired listener on 401, and revokes latest token on logout', async () => {
    const store: Record<string, string> = {};
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => store[k] ?? null,
        setItem: (k: string, v: string) => {
          store[k] = v;
        },
        removeItem: (k: string) => {
          delete store[k];
        },
      },
    });

    setInMemoryRefreshToken('initial-refresh-tok');
    expect(store['skinwise_refresh_token']).toBe('initial-refresh-tok');

    // Simulate page reload where access token is null but stored refresh token exists
    setInMemoryAccessToken(null);
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        access_token: 'new-access-after-reload',
        refresh_token: 'rotated-refresh-tok',
        token_type: 'bearer',
        expires_in_seconds: 900,
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const status = await refreshSessionWithStatus();
    expect(status).toBe('authenticated');
    expect(getInMemoryRefreshToken()).toBe('rotated-refresh-tok');
    expect(store['skinwise_refresh_token']).toBe('rotated-refresh-tok');

    // Logout must send the latest rotated refresh token and clear localStorage
    await authService.logout();
    const logoutCallBody = JSON.parse((fetchMock.mock.calls[1][1] as RequestInit).body as string);
    expect(logoutCallBody.refresh_token).toBe('rotated-refresh-tok');
    expect(store['skinwise_refresh_token']).toBeUndefined();

    // Expired refresh triggers onSessionExpiredListener
    const expiredSpy = vi.fn();
    setOnSessionExpiredListener(expiredSpy);
    setInMemoryRefreshToken('expired-refresh-tok');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: false, status: 401, json: async () => ({}) }),
    );
    const expiredStatus = await refreshSessionWithStatus();
    expect(expiredStatus).toBe('unauthenticated');
    expect(expiredSpy).toHaveBeenCalledTimes(1);
    expect(store['skinwise_refresh_token']).toBeUndefined();
    setOnSessionExpiredListener(null);
  });

  it('uses navigator.locks when available, uses rotated token from another tab, and aborts if another tab logged out', async () => {
    const store: Record<string, string> = {};
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => store[k] ?? null,
        setItem: (k: string, v: string) => {
          store[k] = v;
        },
        removeItem: (k: string) => {
          delete store[k];
        },
      },
    });

    const lockReq = vi.fn(async (_name: string, _opts: unknown, cb: () => Promise<unknown>) => {
      // Simulate another tab having rotated the refresh token while we waited for the lock
      store['skinwise_refresh_token'] = 'rotated-by-tab-a';
      return cb();
    });
    vi.stubGlobal('navigator', { locks: { request: lockReq } });

    setInMemoryRefreshToken('old-token-before-lock');
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        access_token: 'tab-b-access',
        refresh_token: 'rotated-by-tab-b',
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const status = await refreshSessionWithStatus();
    expect(status).toBe('authenticated');
    expect(lockReq).toHaveBeenCalledTimes(1);
    const sentBody = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
    expect(sentBody.refresh_token).toBe('rotated-by-tab-a');
    expect(store['skinwise_refresh_token']).toBe('rotated-by-tab-b');

    // If another tab logged out (cleared storage) while waiting for lock, abort without calling fetch
    const logoutLockReq = vi.fn(async (_name: string, _opts: unknown, cb: () => Promise<unknown>) => {
      delete store['skinwise_refresh_token'];
      return cb();
    });
    vi.stubGlobal('navigator', { locks: { request: logoutLockReq } });
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const statusAfterOtherTabLogout = await refreshSessionWithStatus();
    expect(statusAfterOtherTabLogout).toBe('unauthenticated');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('falls back to localStorage lock cleanly when navigator.locks is unavailable', async () => {
    const store: Record<string, string> = {};
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => store[k] ?? null,
        setItem: (k: string, v: string) => {
          store[k] = v;
        },
        removeItem: (k: string) => {
          delete store[k];
        },
      },
    });
    vi.stubGlobal('navigator', {});

    setInMemoryRefreshToken('fallback-lock-refresh');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          access_token: 'fallback-access',
          refresh_token: 'fallback-rotated',
        }),
      }),
    );

    const status = await refreshSessionWithStatus();
    expect(status).toBe('authenticated');
    expect(store['skinwise_refresh_token']).toBe('fallback-rotated');
    expect(store['skinwise_refresh_lock']).toBeUndefined();
  });

  it('respects active lock past 10s (stale TTL > 12s timeout) and recovers stale lock (>15s) without deadlock', async () => {
    const store: Record<string, string> = {};
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => store[k] ?? null,
        setItem: (k: string, v: string) => {
          store[k] = v;
        },
        removeItem: (k: string) => {
          delete store[k];
        },
      },
    });
    vi.stubGlobal('navigator', {});

    // 11s-old lock must NOT be treated as stale (since request timeout is 12s and stale TTL is 15s)
    store['skinwise_refresh_token'] = 'pre-rotation';
    store['skinwise_refresh_lock'] = `other-tab:${Date.now() - 11_000}`;
    setInMemoryRefreshToken('pre-rotation');

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        access_token: 'waited-access',
        refresh_token: 'after-tab-a-and-b',
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    // Simulate Tab A finishing & releasing lock with rotated token after 60ms
    setTimeout(() => {
      store['skinwise_refresh_token'] = 'rotated-by-tab-a-11s';
      delete store['skinwise_refresh_lock'];
    }, 60);

    const status = await refreshSessionWithStatus();
    expect(status).toBe('authenticated');
    const sentBody = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
    expect(sentBody.refresh_token).toBe('rotated-by-tab-a-11s');
    expect(store['skinwise_refresh_lock']).toBeUndefined();

    // 16s-old lock (> 15s stale TTL) must be recovered immediately without deadlock
    store['skinwise_refresh_lock'] = `crashed-tab:${Date.now() - 16_000}`;
    const staleRecoveryStatus = await refreshSessionWithStatus();
    expect(staleRecoveryStatus).toBe('authenticated');
    expect(store['skinwise_refresh_lock']).toBeUndefined();
  });
});
