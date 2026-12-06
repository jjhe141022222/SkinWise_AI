import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi, afterEach } from 'vitest';
import { MarkdownText } from '@/features/assistant/MarkdownText';
import { assistantService } from '@/services/assistant-service';

describe('Lumi Markdown & Multi-Turn Assistant Service', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders headings, lists, tables, and code blocks safely', () => {
    const md = [
      '# Ringkasan Lumi',
      '',
      '- Poin pertama dengan **tebal**',
      '- Poin kedua dengan `Niacinamide`',
      '',
      '| Bahan | Fungsi |',
      '| --- | --- |',
      '| Glycerin | Humectant |',
      '',
      '```txt',
      'AM: Cleanser -> SPF',
      '```',
    ].join('\n');

    const html = renderToStaticMarkup(React.createElement(MarkdownText, { content: md }));
    expect(html).toContain('Ringkasan Lumi');
    expect(html).toContain('<strong>tebal</strong>');
    expect(html).toContain('<table');
    expect(html).toContain('Glycerin');
    expect(html).toContain('AM: Cleanser -&gt; SPF');
  });

  it('forwards conversation history, privacy flag, and language to /assistant/chat', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          provider_status: 'connected',
          provider_name: 'gemini',
          reply: 'Ini jawaban lanjutan.',
          context_attached: {
            skin_profile: null,
            latest_skin_analysis_status: null,
            active_routines_count: 0,
            progress_records_count: 0,
            catalog_products_available: 31,
            matched_ingredients: [],
          },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    await assistantService.chat('Lanjutkan', {
      history: [{ role: 'user', content: 'Halo Lumi' }],
      include_skin_profile: false,
      language: 'id',
    });

    const [, init] = fetchMock.mock.calls[0];
    const parsed = JSON.parse(init.body as string);
    expect(parsed.message).toBe('Lanjutkan');
    expect(parsed.history).toHaveLength(1);
    expect(parsed.include_skin_profile).toBe(false);
    expect(parsed.language).toBe('id');
  });
});
