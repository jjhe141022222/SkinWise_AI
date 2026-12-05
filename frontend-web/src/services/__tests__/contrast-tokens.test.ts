import { describe, expect, it } from 'vitest';

const hexToRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
};

const luminance = (hex: string): number => {
  const channels = hexToRgb(hex).map((c) => {
    const srgb = c / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
};

const contrastRatio = (fg: string, bg: string): number => {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
};

describe('Dark Cherry interactive state WCAG AA contrast', () => {
  it('meets >= 4.5:1 contrast for normal, hover, selected, muted, and disabled states', () => {
    const pairs: Array<{ name: string; fg: string; bg: string }> = [
      { name: 'Normal card (#F8EFF5 on #352432)', fg: '#F8EFF5', bg: '#352432' },
      { name: 'Normal elevated (#F8EFF5 on #493044)', fg: '#F8EFF5', bg: '#493044' },
      { name: 'Hover (#FFFFFF on #593448)', fg: '#FFFFFF', bg: '#593448' },
      { name: 'Selected (#FFFFFF on #79445F)', fg: '#FFFFFF', bg: '#79445F' },
      { name: 'Selected checkmark (#211923 on #E9B7C7)', fg: '#211923', bg: '#E9B7C7' },
      { name: 'Muted description (#DCC9D6 on #352432)', fg: '#DCC9D6', bg: '#352432' },
      { name: 'Placeholder (#BBA8B8 on #352432)', fg: '#BBA8B8', bg: '#352432' },
      { name: 'Disabled (#BBA8B8 on #211923)', fg: '#BBA8B8', bg: '#211923' },
      // Light Mode pairs
      { name: 'Light primary (#211923 on #FFFFFF)', fg: '#211923', bg: '#FFFFFF' },
      { name: 'Light canvas (#211923 on #FAF7FB)', fg: '#211923', bg: '#FAF7FB' },
      { name: 'Light secondary (#493044 on #FFFFFF)', fg: '#493044', bg: '#FFFFFF' },
      { name: 'Light muted (#6E556B on #FFFFFF)', fg: '#6E556B', bg: '#FFFFFF' },
      { name: 'Light accent (#79445F on #FAF7FB)', fg: '#79445F', bg: '#FAF7FB' },
      { name: 'Light active nav (#211923 on #EADAEF)', fg: '#211923', bg: '#EADAEF' },
    ];

    for (const pair of pairs) {
      expect(contrastRatio(pair.fg, pair.bg), pair.name).toBeGreaterThanOrEqual(4.5);
    }
  });
});
