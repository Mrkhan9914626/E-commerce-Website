import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#fef7e0',
          100: '#fce6a0',
          200: '#f5c842',
          300: '#d4a72c',
          400: '#b8860b',
          500: '#9a7209',
          600: '#7c5c07',
          700: '#5e4605',
          800: '#403004',
          900: '#221a02',
        },
        cream: {
          50: '#fefcf5',
          100: '#fdf8e8',
          200: '#faf0cc',
          300: '#f5e3a3',
          400: '#edd177',
          500: '#e0b94a',
          600: '#c9a03a',
          700: '#a8832f',
          800: '#8a6b29',
          900: '#6b5322',
        },
        charcoal: {
          50: '#f7f7f7',
          100: '#e1e1e1',
          200: '#c4c4c4',
          300: '#a3a3a3',
          400: '#7a7a7a',
          500: '#5a5a5a',
          600: '#404040',
          700: '#2d2d2d',
          800: '#1f1f1f',
          900: '#141414',
        },
        terracotta: {
          50: '#fdf4f0',
          100: '#f9e3d8',
          200: '#f2c7b1',
          300: '#e8a585',
          400: '#dc7a5c',
          500: '#c25d3e',
          600: '#a34b32',
          700: '#843d29',
          800: '#6b3223',
          900: '#552a1e',
        },
      },
      fontFamily: {
        display: ['Playfair Display', 'Georgia', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'hero-pattern': "url('/hero-bg.jpg')",
      },
    },
  },
  plugins: [],
} satisfies Config;
