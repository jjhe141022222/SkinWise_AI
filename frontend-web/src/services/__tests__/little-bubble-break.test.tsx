import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AppStateProvider } from '@/store/AppStateContext';
import { LumiMascot } from '@/components/brand/LumiMascot';
import { LittleBubbleBreak } from '@/components/lumi/LittleBubbleBreak';
import {
  getBubbleBreakCopy,
  type BubbleBreakCondition,
} from '@/components/lumi/littleBubbleBreakCopy';
import { PublicWelcomePage } from '@/features/welcome/PublicWelcomePage';
import { NotFoundPage } from '@/features/welcome/NotFoundPage';
import { SHOWCASE_FEATURES } from '@/features/welcome/featureDemosData';

describe('Lumi & Lumo Complete Public Welcome & Little Bubble Break', () => {
  it('provides distinct contextual messages for all 8 conditions in id and en', () => {
    const conditions: BubbleBreakCondition[] = [
      'PLAY_BREAK',
      'NOT_IMPLEMENTED',
      'TEMPORARILY_UNAVAILABLE',
      'MAINTENANCE',
      'AI_PROVIDER_UNAVAILABLE',
      'NETWORK_ERROR',
      'TIMEOUT',
      'RATE_LIMIT',
    ];

    for (const lang of ['id', 'en'] as const) {
      const titles = new Set<string>();
      const lumiLines = new Set<string>();
      const lumoLines = new Set<string>();
      for (const cond of conditions) {
        const msg = getBubbleBreakCopy(cond, lang);
        titles.add(msg.title);
        lumiLines.add(msg.lumiLine);
        lumoLines.add(msg.lumoLine);
      }
      expect(titles.size).toBe(conditions.length);
      expect(lumiLines.size).toBe(conditions.length);
      expect(lumoLines.size).toBe(conditions.length);
    }

    expect(getBubbleBreakCopy('TEMPORARILY_UNAVAILABLE', 'id').lumiLine).not.toContain('pengembangan');
    expect(getBubbleBreakCopy('MAINTENANCE', 'id').lumiLine).not.toContain('pengembangan');
    expect(getBubbleBreakCopy('NETWORK_ERROR', 'id').badge).toContain('Jaringan');
    expect(getBubbleBreakCopy('TIMEOUT', 'id').badge).toContain('Waktu Tunggu');
    expect(getBubbleBreakCopy('RATE_LIMIT', 'id').badge).toContain('Batas Permintaan');
  });

  it('preserves Lumi lemony yellow palette and cute sad pose', () => {
    const svg = renderToStaticMarkup(<LumiMascot mood="sad" />);
    expect(svg).toContain('#FDE047');
    expect(svg).toContain('#FACC15');
    expect(svg).toContain('Lumi skincare mascot (sad)');
  });

  it('renders PublicWelcomePage with Hero, Little Bubble Break, all 9 feature demos, Meet Lumi & Lumo, and Get Started without login', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={['/']}>
        <AppStateProvider>
          <PublicWelcomePage />
        </AppStateProvider>
      </MemoryRouter>,
    );

    expect(html).toContain('Your Skin, Your Story, Your Smart Companion.');
    expect(html).toContain('Discover smarter skincare with SkinWise AI.');
    expect(html).toContain('Haiiii! Aku Lumi!');
    expect(html).toContain('Explore Features');
    expect(html).toContain('Play with Lumi');
    expect(html).toContain('Get Started');
    expect(html).toContain('bubble-break-score');
    expect(SHOWCASE_FEATURES).toHaveLength(9);
    for (const feat of SHOWCASE_FEATURES) {
      expect(html).toContain(feat.name.replace("'", '&#x27;'));
    }
    expect(html).toContain('Meet Lumi &amp; Lumo');
    expect(html).toContain('Ready to start your skin journey?');
    expect(html).toContain('Create Your Account');
    expect(html).toContain('Already have an account? Login');
  });

  it('renders LittleBubbleBreak and dedicated 404 NotFoundPage cleanly', () => {
    const breakHtml = renderToStaticMarkup(
      <MemoryRouter>
        <AppStateProvider>
          <LittleBubbleBreak condition="AI_PROVIDER_UNAVAILABLE" onRetry={() => {}} />
        </AppStateProvider>
      </MemoryRouter>,
    );
    expect(breakHtml).toContain('Lumi · Lemony Companion');
    expect(breakHtml).toContain('Lumo · Ocean Tech Guide');
    expect(breakHtml).toContain('Main Lagi');
    expect(breakHtml).toContain('Coba Lagi');
    expect(breakHtml).toContain('Kembali ke Halaman Sebelumnya');

    const notFoundHtml = renderToStaticMarkup(
      <MemoryRouter>
        <AppStateProvider>
          <NotFoundPage />
        </AppStateProvider>
      </MemoryRouter>,
    );
    expect(notFoundHtml).toContain('404');
    expect(notFoundHtml).toContain('Halaman Tidak Ditemukan');
  });
});
