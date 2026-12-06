import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Official Ocean Jelly brand constants
        'deep-plum': '#17234F',
        'dark-cherry': '#202A65',
        burgundy: '#303E91',
        'wine-berry': '#5369D9',
        'berry-rose': '#A5A9F5',
        'dusty-rose': '#63D6CE',
        'rose-pink': '#D8B4F8',
        'soft-pink': '#FFB6E1',
        'soft-lavender': '#D8B4F8',

        // Theme-aware semantic tokens
        forest: {
          DEFAULT: 'var(--sw-text-accent)',
          deep: '#5369D9',
          soft: 'var(--sw-surface-active)',
        },
        sage: {
          DEFAULT: 'var(--sw-text-accent)',
          light: '#DDF5FF',
        },
        mint: {
          DEFAULT: '#63D6CE',
          subtle: 'var(--sw-surface-elevated)',
        },
        midnight: 'var(--sw-canvas)',
        'slate-blue': 'var(--sw-text-secondary)',
        powder: {
          DEFAULT: '#63D6CE',
          pale: 'var(--sw-border-accent)',
          soft: 'var(--sw-surface-elevated)',
        },
        blush: {
          DEFAULT: '#FFB6E1',
          soft: 'var(--sw-surface-active)',
        },
        lavender: {
          DEFAULT: '#D8B4F8',
          soft: 'var(--sw-surface-elevated)',
        },
        ivory: 'var(--sw-canvas)',
        beige: 'var(--sw-surface-elevated)',
        surface: 'var(--sw-surface)',
        canvas: 'var(--sw-canvas)',
        ink: {
          DEFAULT: 'var(--sw-text-primary)',
          muted: 'var(--sw-text-secondary)',
          subtle: 'var(--sw-text-muted)',
        },
        border: 'var(--sw-border)',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'Manrope', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        clinical: '0 6px 22px rgba(83, 105, 217, 0.12), 0 2px 8px rgba(99, 214, 206, 0.08)',
        elevated: '0 14px 34px rgba(23, 35, 79, 0.18), 0 4px 14px rgba(83, 105, 217, 0.14)',
      },
      borderRadius: {
        clinical: '14px',
        'clinical-lg': '20px',
      },
    },
  },
  plugins: [],
};

export default config;
