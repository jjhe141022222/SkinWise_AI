import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#244A40',
          deep: '#1A362F',
          soft: '#2E5D50',
        },
        sage: {
          DEFAULT: '#52796F',
          light: '#6D9389',
        },
        mint: {
          DEFAULT: '#84A98C',
          subtle: '#E8F0EA',
        },
        ivory: '#FAF8F5',
        beige: '#F4F1DE',
        surface: 'var(--sw-surface)',
        canvas: 'var(--sw-canvas)',
        ink: {
          DEFAULT: 'var(--sw-text-primary)',
          muted: 'var(--sw-text-secondary)',
        },
        border: 'var(--sw-border)',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'Manrope', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        clinical: '0 1px 2px rgba(30, 37, 40, 0.04), 0 4px 12px rgba(30, 37, 40, 0.03)',
        elevated: '0 8px 24px rgba(30, 37, 40, 0.08)',
      },
      borderRadius: {
        clinical: '10px',
        'clinical-lg': '14px',
      },
    },
  },
  plugins: [],
};

export default config;
