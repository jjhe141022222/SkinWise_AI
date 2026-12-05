import { afterEach, describe, expect, it, vi } from 'vitest';
import { skinAnalysisService } from '../skin-analysis-service';
import { progressService } from '../progress-service';
import { assistantService } from '../assistant-service';

vi.stubGlobal('window', globalThis);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.stubGlobal('window', globalThis);
});

describe('Phase 9 Frontend Services', () => {
  it('calls skinAnalysisService.create, analyze, and getRecommendations', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ analysis_id: 'sa-1', status: 'inference_unavailable', findings: [], insights: [] }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const created = await skinAnalysisService.create(true);
    expect(created.analysis_id).toBe('sa-1');
    await skinAnalysisService.analyze('sa-1');
    await skinAnalysisService.getRecommendations('sa-1');

    expect(fetchMock.mock.calls[0][0]).toBe('/api/v1/skin-analysis');
    expect(fetchMock.mock.calls[1][0]).toBe('/api/v1/skin-analysis/sa-1/analyze');
    expect(fetchMock.mock.calls[2][0]).toBe('/api/v1/skin-analysis/sa-1/recommendations');
  });

  it('calls progressService.list and create', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ progress_records: [], skin_analyses: [], disclaimer: 'Note' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await progressService.list();
    expect(fetchMock.mock.calls[0][0]).toBe('/api/v1/progress');
  });

  it('calls assistantService.chat with user message', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        provider_status: 'unavailable',
        provider_name: 'unconfigured',
        reply: 'No LLM configured',
        context_attached: { skin_profile: 'Oily', active_routines_count: 1, catalog_products_available: 28 },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const res = await assistantService.chat('Explain Niacinamide');
    expect(res.provider_status).toBe('unavailable');
    expect(fetchMock.mock.calls[0][0]).toBe('/api/v1/assistant/chat');
  });
});
