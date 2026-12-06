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

describe('Ocean Jelly interactive state WCAG AA contrast', () => {
  it('meets >= 4.5:1 contrast for Dark Ocean and Light Ice White tokens', () => {
    const pairs: Array<{ name: string; fg: string; bg: string }> = [
      // Dark Midnight Navy / Deep Indigo Ocean Jelly Mode
      { name: 'Dark card (#F2FCFF on #202A65)', fg: '#F2FCFF', bg: '#202A65' },
      { name: 'Dark elevated (#F2FCFF on #28357A)', fg: '#F2FCFF', bg: '#28357A' },
      { name: 'Dark active (#FFFFFF on #303E91)', fg: '#FFFFFF', bg: '#303E91' },
      { name: 'Dark selected Cobalt (#FFFFFF on #5369D9)', fg: '#FFFFFF', bg: '#5369D9' },
      { name: 'Dark muted (#DDF5FF on #202A65)', fg: '#DDF5FF', bg: '#202A65' },
      { name: 'Dark placeholder (#A5A9F5 on #17234F)', fg: '#A5A9F5', bg: '#17234F' },
      // Light Mode (Pure Snow #FFFFFF / Cloud White #F8FBFF / Ice Blue #EAF7FF / Soft Periwinkle #E9EAFF)
      { name: 'Light heading (#17234F on #FFFFFF)', fg: '#17234F', bg: '#FFFFFF' },
      { name: 'Light body (#35416B on #FFFFFF)', fg: '#35416B', bg: '#FFFFFF' },
      { name: 'Light secondary (#5C688A on #FFFFFF)', fg: '#5C688A', bg: '#FFFFFF' },
      { name: 'Light heading on Ice Blue (#17234F on #EAF7FF)', fg: '#17234F', bg: '#EAF7FF' },
      { name: 'Light accent (#157A75 on #F8FBFF)', fg: '#157A75', bg: '#F8FBFF' },
      { name: 'Light active nav (#17234F on #E9EAFF)', fg: '#17234F', bg: '#E9EAFF' },
      { name: 'Light primary button (#FFFFFF on #5369D9)', fg: '#FFFFFF', bg: '#5369D9' },
    ];

    for (const pair of pairs) {
      expect(contrastRatio(pair.fg, pair.bg), pair.name).toBeGreaterThanOrEqual(4.5);
    }
  });
});
