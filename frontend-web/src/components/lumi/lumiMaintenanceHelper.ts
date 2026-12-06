import type { AIStatusDto } from '@/services/assistant-service';

export type MaintenanceReason =
  | 'unconfigured'
  | 'invalid_key'
  | 'timeout'
  | 'rate_limit'
  | 'provider_error'
  | 'server_unavailable'
  | 'recovering';

export function evaluateAiStatusForMaintenance(status: AIStatusDto | null): {
  inMaintenance: boolean;
  reason: MaintenanceReason;
} {
  if (!status) {
    return { inMaintenance: false, reason: 'recovering' };
  }
  if (status.overall_status === 'ready') {
    return { inMaintenance: false, reason: 'recovering' };
  }
  const hasAnyLlm = status.providers.some(
    (p) => p.capability === 'llm_chat' && p.configured,
  );
  if (!hasAnyLlm || status.diagnostics?.provider_status === 'unconfigured') {
    return { inMaintenance: true, reason: 'unconfigured' };
  }
  return { inMaintenance: true, reason: 'server_unavailable' };
}

export function classifyChatFailureToMaintenance(
  errorCode?: string | null,
  httpStatus?: number,
): { triggerMaintenance: boolean; reason: MaintenanceReason } {
  const code = (errorCode || '').toLowerCase();

  if (code === 'network_error' || code === 'session_expired' || code === 'unauthorized') {
    // User auth or transient client network issues must never be misclassified as provider outage
    return { triggerMaintenance: false, reason: 'recovering' };
  }
  if ((code === 'http_401' || code === 'http_403') || (!code.startsWith('provider_') && (httpStatus === 401 || httpStatus === 403))) {
    // HTTP 401/403 from FastAPI auth middleware is a user auth issue, not a Gemini API key failure
    return { triggerMaintenance: false, reason: 'recovering' };
  }
  if (code.includes('unconfigured')) {
    return { triggerMaintenance: true, reason: 'unconfigured' };
  }
  if (code === 'provider_http_401' || code === 'provider_http_403') {
    return { triggerMaintenance: true, reason: 'invalid_key' };
  }
  if (code.includes('429') || code.includes('rate') || httpStatus === 429) {
    return { triggerMaintenance: true, reason: 'rate_limit' };
  }
  if (code.includes('timeout')) {
    return { triggerMaintenance: true, reason: 'timeout' };
  }
  if (
    code.includes('500') ||
    code.includes('502') ||
    code.includes('503') ||
    code.includes('backend_unavailable') ||
    (httpStatus !== undefined && httpStatus >= 500)
  ) {
    return { triggerMaintenance: true, reason: 'server_unavailable' };
  }
  if (code.includes('provider_') || code.includes('malformed_provider')) {
    return { triggerMaintenance: true, reason: 'provider_error' };
  }
  return { triggerMaintenance: true, reason: 'recovering' };
}

export function getMaintenanceReasonLabel(
  reason: MaintenanceReason,
  language: 'id' | 'en',
): string {
  const labels: Record<'id' | 'en', Record<MaintenanceReason, string>> = {
    id: {
      unconfigured: 'Konfigurasi layanan AI belum tersedia',
      invalid_key: 'Kredensial layanan AI sedang diperiksa',
      timeout: 'Waktu tunggu respons AI habis',
      rate_limit: 'Batas permintaan layanan AI sedang penuh',
      provider_error: 'Provider AI sedang mengalami gangguan',
      server_unavailable: 'Server layanan AI sementara tidak tersedia',
      recovering: 'Layanan AI sedang dalam proses pemulihan',
    },
    en: {
      unconfigured: 'AI service configuration is not available',
      invalid_key: 'AI service credentials are being verified',
      timeout: 'AI response timed out',
      rate_limit: 'AI service rate limit or quota reached',
      provider_error: 'AI provider is experiencing an interruption',
      server_unavailable: 'AI server is temporarily unavailable',
      recovering: 'AI service is recovering',
    },
  };
  return labels[language][reason];
}
