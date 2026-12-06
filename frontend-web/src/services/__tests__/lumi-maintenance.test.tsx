import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AppStateProvider } from '@/store/AppStateContext';
import { LumiMaintenanceCard } from '@/components/lumi/LumiMaintenanceCard';
import {
  classifyChatFailureToMaintenance,
  evaluateAiStatusForMaintenance,
  getMaintenanceReasonLabel,
} from '@/components/lumi/lumiMaintenanceHelper';
import type { AIStatusDto } from '@/services/assistant-service';

function makeStatus(overall: 'ready' | 'fallback_only', geminiConfigured: boolean): AIStatusDto {
  return {
    overall_status: overall,
    providers: [
      {
        name: 'gemini',
        capability: 'llm_chat',
        configured: geminiConfigured,
        status: geminiConfigured ? 'configured' : 'unconfigured',
        model: 'gemini-2.5-flash',
      },
    ],
    usage_summary: {
      total_requests: 0,
      connected_requests: 0,
      fallback_requests: 0,
      error_count: 0,
      avg_latency_ms: 0,
    },
    diagnostics: {
      gemini_api_key_configured: geminiConfigured,
      gemini_model: 'gemini-2.5-flash',
      provider_status: geminiConfigured ? 'configured' : 'unconfigured',
    },
  };
}

describe('Lumi AI Temporary Maintenance Mode', () => {
  it('detects ready vs unconfigured vs recovered AI status accurately', () => {
    const ready = evaluateAiStatusForMaintenance(makeStatus('ready', true));
    expect(ready.inMaintenance).toBe(false);

    const unconfigured = evaluateAiStatusForMaintenance(makeStatus('fallback_only', false));
    expect(unconfigured.inMaintenance).toBe(true);
    expect(unconfigured.reason).toBe('unconfigured');

    // Recovery back to ready unlocks Lumi
    const recovered = evaluateAiStatusForMaintenance(makeStatus('ready', true));
    expect(recovered.inMaintenance).toBe(false);
  });

  it('classifies timeout, rate limit, invalid key, server error, and transient network error properly', () => {
    expect(classifyChatFailureToMaintenance('provider_timeout')).toEqual({
      triggerMaintenance: true,
      reason: 'timeout',
    });
    expect(classifyChatFailureToMaintenance('REQUEST_TIMEOUT')).toEqual({
      triggerMaintenance: true,
      reason: 'timeout',
    });
    expect(classifyChatFailureToMaintenance('provider_http_429', 429)).toEqual({
      triggerMaintenance: true,
      reason: 'rate_limit',
    });
    expect(classifyChatFailureToMaintenance('provider_http_401')).toEqual({
      triggerMaintenance: true,
      reason: 'invalid_key',
    });
    expect(classifyChatFailureToMaintenance('BACKEND_UNAVAILABLE', 503)).toEqual({
      triggerMaintenance: true,
      reason: 'server_unavailable',
    });
    // Transient network error and user auth 401/403 must NOT trigger provider maintenance
    expect(classifyChatFailureToMaintenance('NETWORK_ERROR', 0).triggerMaintenance).toBe(false);
    expect(classifyChatFailureToMaintenance('SESSION_EXPIRED', 401).triggerMaintenance).toBe(false);
    expect(classifyChatFailureToMaintenance('HTTP_401', 401).triggerMaintenance).toBe(false);
    expect(classifyChatFailureToMaintenance('HTTP_403', 403).triggerMaintenance).toBe(false);
  });

  it('renders LumiMaintenanceCard with lemony Lumi sad mascot, exact apology copy, and recovery buttons', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <AppStateProvider>
          <LumiMaintenanceCard reason="unconfigured" onRetry={() => {}} />
        </AppStateProvider>
      </MemoryRouter>,
    );

    expect(html).toContain('Lumi Sedang Istirahat Sebentar! 🍋');
    expect(html).toContain('Huhu, maaf ya! 🥺💛');
    expect(html).toContain('Lumi sedang dalam pemulihan.');
    expect(html).toContain('Fitur SkinWise lainnya tetap bisa kamu gunakan seperti biasa.');
    expect(html).toContain('Coba Lagi');
    expect(html).toContain('Kembali ke Dashboard');
    expect(html).toContain('Lumi skincare mascot (sad)');
    expect(html).toContain('#FDE047');
    expect(html).toContain(getMaintenanceReasonLabel('unconfigured', 'id'));
  });
});
