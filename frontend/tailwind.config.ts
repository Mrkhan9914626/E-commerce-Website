import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#08090f',
          raised: '#12141c',
        },
        gold: {
          DEFAULT: '#d4af5a',
          soft: 'rgba(212,175,90,0.35)',
          50: '#fdf8ed',
          100: '#f9edcc',
          200: '#f2db95',
          300: '#e8c55e',
          400: '#d4af5a',
          500: '#b8943a',
          600: '#9a772e',
          700: '#7c5e24',
          800: '#5e471b',
          900: '#403012',
        },
        cream: {
          DEFAULT: '#f4ecd8',
          50: '#fdfaf2',
          100: '#f9f2e0',
          200: '#f0e5c8',
          300: '#e4d5a8',
          400: '#d4bf82',
          500: '#c0a560',
          600: '#a88a48',
          700: '#8a6f3a',
          800: '#6b552d',
          900: '#4d3d20',
        },
        muted: {
          DEFAULT: '#9a9488',
          light: '#b0aba0',
        },
      },
      fontFamily: {
        display: ['Cinzel', 'serif'],
        body: ['Jost', 'sans-serif'],
      },
      backgroundImage: {
        'lattice': (
          "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0L60 30L30 60L0 30Z' stroke='rgba(212,175,90,0.08)' fill='none' stroke-width='0.5'/%3E%3Cpath d='M0 0L60 60M60 0L0 60' stroke='rgba(212,175,90,0.06)' stroke-width='0.5'/%3E%3C/svg%3E\")"
        ),
      },
      letterSpacing: {
        'display': '0.04em',
        'wide': '0.08em',
        'wider': '0.12em',
      },
      borderRadius: {
        'sharp': '2px',
        'arch': '4px',
      },
      fontSize: {
        'display-hero': ['5.5rem', { lineHeight: '1', letterSpacing: '0.02em' }],
        'display-1': ['3.25rem', { lineHeight: '1.15', letterSpacing: '0.04em' }],
        'display-2': ['2.25rem', { lineHeight: '1.2', letterSpacing: '0.03em' }],
        'display-3': ['1.5rem', { lineHeight: '1.3', letterSpacing: '0.03em' }],
      },
    },
  },
  plugins: [],
} satisfies Config;
