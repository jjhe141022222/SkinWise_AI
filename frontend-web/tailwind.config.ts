import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Official Dark Cherry x Rose x Lavender brand constants
        'deep-plum': '#211923',
        'dark-cherry': '#352432',
        burgundy: '#493044',
        'wine-berry': '#593448',
        'berry-rose': '#79445F',
        'dusty-rose': '#A85F7C',
        'rose-pink': '#D58AA6',
        'soft-pink': '#E9B7C7',
        'soft-lavender': '#C9B8DF',

        // Theme-aware semantic tokens
        forest: {
          DEFAULT: 'var(--sw-text-accent)',
          deep: '#A85F7C',
          soft: 'var(--sw-surface-active)',
        },
        sage: {
          DEFAULT: 'var(--sw-text-accent)',
          light: '#E9B7C7',
        },
        mint: {
          DEFAULT: '#E9B7C7',
          subtle: 'var(--sw-surface-elevated)',
        },
        midnight: 'var(--sw-canvas)',
        'slate-blue': 'var(--sw-text-secondary)',
        powder: {
          DEFAULT: '#D58AA6',
          pale: 'var(--sw-border-accent)',
          soft: 'var(--sw-surface-elevated)',
        },
        blush: {
          DEFAULT: '#E9B7C7',
          soft: 'var(--sw-surface-active)',
        },
        lavender: {
          DEFAULT: '#C9B8DF',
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
        clinical: '0 4px 16px rgba(33, 25, 35, 0.08), 0 1px 4px rgba(33, 25, 35, 0.05)',
        elevated: '0 12px 32px rgba(33, 25, 35, 0.16)',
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
