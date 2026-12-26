import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#5b5bd6',
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#5b5bd6',
          700: '#4f46b8',
          800: '#4338ca',
          900: '#3730a3'
        },
        ink: {
          900: '#111a35',
          950: '#0b1228'
        },
        canvas: '#f7f8fc'
      },
      boxShadow: {
        soft: '0 12px 36px -24px rgba(15, 23, 42, 0.22)',
        card: '0 20px 40px -24px rgba(79, 70, 229, 0.35)',
        glow: '0 20px 60px -20px rgba(129, 140, 248, 0.45)'
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'sans-serif'
        ]
      },
      borderRadius: {
        '4xl': '2rem'
      }
    }
  },
  plugins: []
};

export default config;
