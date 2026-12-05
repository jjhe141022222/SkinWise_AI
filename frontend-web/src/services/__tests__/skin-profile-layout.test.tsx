import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppStateProvider } from '@/store/AppStateContext';
import { AppShell } from '@/components/layout/AppShell';
import { SkinProfileHubPage } from '@/features/hubs/SkinProfileHubPage';

describe('SkinProfileHubPage simplified layout', () => {
  it('renders exactly one Lumi welcome banner, all three feature tabs, and no Explore clutter', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/skin-profile']}>
        <AppStateProvider>
          <AppShell>
            <SkinProfileHubPage defaultTab="assessment" />
          </AppShell>
        </AppStateProvider>
      </MemoryRouter>,
    );

    const mainHtml = html.match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';

    const welcomeMatches = mainHtml.match(/aria-label="Lumi introduction for Skin Profile"/g) ?? [];
    expect(welcomeMatches).toHaveLength(1);

    expect(mainHtml).toContain('Skin Assessment');
    expect(mainHtml).toContain('Facial Skin Analysis');
    expect(mainHtml).toContain('Skin Progress &amp; Journal');

    expect(mainHtml).not.toContain('Explore with Lumi');
    expect(mainHtml).not.toContain('Explore Skin Profile');
    expect(mainHtml).not.toContain('Replay Welcome');
    expect(mainHtml).not.toContain('Lumi Skin Profile Companion');
  });
});
