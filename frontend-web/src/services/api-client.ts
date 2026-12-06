export interface ApiErrorPayload {
  code: string;
  message: string;
}

export class ApiClientError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export type SessionRefreshStatus = 'authenticated' | 'unauthenticated' | 'network_error';

const DEFAULT_TIMEOUT_MS = 12000;
const IS_DEV = Boolean(import.meta.env?.DEV);

function logDevDiagnostic(event: string, details: Record<string, unknown>): void {
  if (!IS_DEV) return;
  console.debug(`[SkinWise API] ${event}`, details);
}
let inMemoryAccessToken: string | null = null;
let inMemoryRefreshToken: string | null = null;
let inFlightRefresh: Promise<SessionRefreshStatus> | null = null;

export function setInMemoryAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function setInMemoryRefreshToken(token: string | null): void {
  inMemoryRefreshToken = token;
}

export function hasInMemoryAccessToken(): boolean {
  return Boolean(inMemoryAccessToken && inMemoryAccessToken.trim());
}

export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL as string | undefined;
  if (configured && configured.trim()) {
    return configured.trim().replace(/\/+$/, '');
  }
  return '/api/v1';
}

export async function refreshSessionWithStatus(): Promise<SessionRefreshStatus> {
  if (inFlightRefresh) {
    return inFlightRefresh;
  }
  const tokenToUse = inMemoryRefreshToken?.trim() || undefined;
  inFlightRefresh = (async () => {
    try {
      const resp = await fetch(`${getApiBaseUrl()}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tokenToUse ? { refresh_token: tokenToUse } : {}),
      });
      if (resp.status === 400 || resp.status === 401 || resp.status === 403 || resp.status === 422) {
        inMemoryAccessToken = null;
        inMemoryRefreshToken = null;
        logDevDiagnostic('refresh_unauthenticated', { status: resp.status });
        return 'unauthenticated';
      }
      if (!resp.ok) {
        logDevDiagnostic('refresh_server_error', { status: resp.status });
        return 'network_error';
      }
      const contentType = resp.headers?.get?.('content-type') ?? null;
      if (contentType !== null && !contentType.toLowerCase().includes('application/json')) {
        logDevDiagnostic('refresh_non_json_response', { status: resp.status, contentType });
        return 'network_error';
      }
      const data = (await resp.json()) as { access_token?: string; refresh_token?: string };
      if (!data.access_token) {
        inMemoryAccessToken = null;
        inMemoryRefreshToken = null;
        return 'unauthenticated';
      }
      inMemoryAccessToken = data.access_token;
      if (data.refresh_token) {
        inMemoryRefreshToken = data.refresh_token;
      }
      logDevDiagnostic('refresh_success', { hasAccessToken: true });
      return 'authenticated';
    } catch (err) {
      logDevDiagnostic('refresh_network_error', {
        errorName: err instanceof Error ? err.name : 'UnknownError',
      });
      // Preserve existing tokens on transient network errors
      return 'network_error';
    } finally {
      inFlightRefresh = null;
    }
  })();
  return inFlightRefresh;
}

export async function refreshSessionToken(): Promise<boolean> {
  const status = await refreshSessionWithStatus();
  return status === 'authenticated';
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { timeoutMs?: number; _retried?: boolean } = {}
): Promise<T> {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, headers, _retried = false, ...rest } = options;
  const isAuthEndpoint =
    path === '/auth/login' ||
    path === '/auth/refresh' ||
    path === '/auth/register' ||
    path === '/auth/logout';

  // Wait for any in-flight startup restoration or token refresh before sending protected requests
  if (!isAuthEndpoint && inFlightRefresh) {
    await inFlightRefresh;
  }

  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  const mergedHeaders = new Headers(headers || {});
  if (!mergedHeaders.has('Content-Type') && rest.body && !(rest.body instanceof FormData)) {
    mergedHeaders.set('Content-Type', 'application/json');
  }
  if (inMemoryAccessToken && !mergedHeaders.has('Authorization')) {
    mergedHeaders.set('Authorization', `Bearer ${inMemoryAccessToken}`);
  }

  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  try {
    let resp: Response;
    try {
      resp = await fetch(`${getApiBaseUrl()}${path}`, {
        ...rest,
        credentials: 'include',
        headers: mergedHeaders,
        signal: controller.signal,
      });
    } catch (err) {
      const durationMs = Math.round(
        (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startedAt,
      );
      const isAbort = err instanceof Error && err.name === 'AbortError';
      logDevDiagnostic('request_transport_error', {
        method: rest.method || 'GET',
        path,
        hasAuthHeader: mergedHeaders.has('Authorization'),
        errorName: err instanceof Error ? err.name : 'UnknownError',
        durationMs,
      });
      throw new ApiClientError(
        0,
        isAbort ? 'REQUEST_TIMEOUT' : 'NETWORK_ERROR',
        isAbort ? 'Permintaan timeout. Coba lagi.' : 'Koneksi bermasalah. Coba lagi.',
      );
    }

    if (resp.status === 401 && !_retried && !isAuthEndpoint) {
      logDevDiagnostic('request_401_attempting_refresh', {
        method: rest.method || 'GET',
        path,
        hadAuthHeader: mergedHeaders.has('Authorization'),
      });
      const refreshStatus = await refreshSessionWithStatus();
      if (refreshStatus === 'authenticated') {
        const retryHeaders = new Headers(headers || {});
        if (!retryHeaders.has('Content-Type') && rest.body && !(rest.body instanceof FormData)) {
          retryHeaders.set('Content-Type', 'application/json');
        }
        if (inMemoryAccessToken) {
          retryHeaders.set('Authorization', `Bearer ${inMemoryAccessToken}`);
        }
        return apiRequest<T>(path, {
          ...rest,
          headers: retryHeaders,
          timeoutMs,
          _retried: true,
        });
      }
      if (refreshStatus === 'unauthenticated') {
        throw new ApiClientError(
          401,
          'SESSION_EXPIRED',
          'Sesi kamu telah berakhir. Silakan login kembali.',
        );
      }
      throw new ApiClientError(0, 'NETWORK_ERROR', 'Koneksi bermasalah. Coba lagi.');
    }

    const contentType = resp.headers?.get?.('content-type') ?? null;
    const isJsonResponse = contentType === null || contentType.toLowerCase().includes('application/json');

    if (!resp.ok) {
      let errCode = `HTTP_${resp.status}`;
      let errMsg = resp.statusText || 'Request failed';
      if (isJsonResponse) {
        try {
          const body = await resp.json();
          const detail = body?.detail;
          if (detail?.code) errCode = detail.code;
          if (detail?.message) errMsg = detail.message;
        } catch {
          // Ignore JSON parse failure
        }
      } else {
        errCode = 'BACKEND_UNAVAILABLE';
        errMsg = `Server mengembalikan respons non-JSON (HTTP ${resp.status}). Periksa koneksi backend API.`;
      }
      throw new ApiClientError(resp.status, errCode, errMsg);
    }

    if (!isJsonResponse) {
      throw new ApiClientError(
        503,
        'BACKEND_UNAVAILABLE',
        'Backend API belum terhubung atau mengembalikan halaman HTML. Periksa konfigurasi VITE_API_BASE_URL.',
      );
    }

    try {
      return (await resp.json()) as T;
    } catch {
      throw new ApiClientError(
        503,
        'BACKEND_UNAVAILABLE',
        'Respons server tidak valid (bukan JSON). Periksa koneksi backend API.',
      );
    }
  } finally {
    globalThis.clearTimeout(timer);
  }
}
