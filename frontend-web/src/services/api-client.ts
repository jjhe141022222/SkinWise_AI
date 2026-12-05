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

const DEFAULT_TIMEOUT_MS = 12000;
let inMemoryAccessToken: string | null = null;

export function setInMemoryAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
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

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { timeoutMs?: number } = {}
): Promise<T> {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, headers, ...rest } = options;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  const mergedHeaders = new Headers(headers || {});
  if (!mergedHeaders.has('Content-Type') && rest.body && !(rest.body instanceof FormData)) {
    mergedHeaders.set('Content-Type', 'application/json');
  }
  if (inMemoryAccessToken && !mergedHeaders.has('Authorization')) {
    mergedHeaders.set('Authorization', `Bearer ${inMemoryAccessToken}`);
  }

  try {
    const resp = await fetch(`${getApiBaseUrl()}${path}`, {
      ...rest,
      headers: mergedHeaders,
      signal: controller.signal,
    });

    if (!resp.ok) {
      let errCode = `HTTP_${resp.status}`;
      let errMsg = resp.statusText || 'Request failed';
      try {
        const body = await resp.json();
        const detail = body?.detail;
        if (detail?.code) errCode = detail.code;
        if (detail?.message) errMsg = detail.message;
      } catch {
        // Ignore JSON parse failure
      }
      throw new ApiClientError(resp.status, errCode, errMsg);
    }

    return (await resp.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}
