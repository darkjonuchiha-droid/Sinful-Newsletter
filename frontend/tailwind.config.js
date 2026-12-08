import { rose, gold, ink, canvas, positive, caution, critical, info } from './src/lib/tokens.js';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    // Minor third from a 15px body, set in Outfit.
    fontSize: {
      xs: ['0.75rem', { lineHeight: '1rem' }],
      sm: ['0.84375rem', { lineHeight: '1.25rem' }],
      base: ['0.9375rem', { lineHeight: '1.5rem' }],
      lg: ['1.0625rem', { lineHeight: '1.625rem' }],
      xl: ['1.25rem', { lineHeight: '1.75rem' }],
      '2xl': ['1.5rem', { lineHeight: '2rem' }],
      '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
      '4xl': ['2.5rem', { lineHeight: '2.75rem' }],
      '5xl': ['3.25rem', { lineHeight: '3.5rem' }],
    },
    extend: {
      colors: { rose, gold, ink, canvas, positive, caution, critical, info },
      fontFamily: {
        sans: ['Outfit', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        display: ['Outfit', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'Consolas', 'monospace'],
      },
      borderRadius: {
        control: '8px',  // buttons, inputs, chips
        panel: '14px',   // panels, tables, modals
        card: '18px',    // stat tiles and package cards
      },
      boxShadow: {
        // Cards sit on paper with a hairline and the softest lift; only overlays really float.
        card: '0 1px 2px rgb(42 27 34 / 0.04), 0 10px 26px -14px rgb(42 27 34 / 0.16)',
        lift: '0 2px 6px rgb(42 27 34 / 0.06), 0 18px 40px -18px rgb(42 27 34 / 0.22)',
        overlay: '0 24px 60px -18px rgb(42 27 34 / 0.30), 0 0 0 1px rgb(42 27 34 / 0.05)',
      },
      maxWidth: { content: '78rem' },
      keyframes: {
        'drawer-in': { from: { transform: 'translateX(100%)' }, to: { transform: 'translateX(0)' } },
        'modal-in': { from: { opacity: '0', transform: 'translateY(8px) scale(0.98)' }, to: { opacity: '1', transform: 'none' } },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'toast-in': { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: {
        'drawer-in': 'drawer-in 220ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        'modal-in': 'modal-in 180ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        'fade-in': 'fade-in 180ms ease-out',
        'toast-in': 'toast-in 200ms cubic-bezier(0.2, 0.8, 0.2, 1)',
      },
    },
  },
  plugins: [],
};
