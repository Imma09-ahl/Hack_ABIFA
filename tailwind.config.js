/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        momo: {
          yellow: '#FFCC00',
          yellowDark: '#E6B800',
          blue: '#004F9F',
          dark: '#0F172A',
        },
        verdict: {
          danger: {
            DEFAULT: '#DC2626',
            light: '#FEF2F2',
            border: '#F87171',
            dark: '#991B1B',
          },
          doute: {
            DEFAULT: '#D97706',
            light: '#FFFBEB',
            border: '#FBBF24',
            dark: '#92400E',
          },
          safe: {
            DEFAULT: '#059669',
            light: '#ECFDF5',
            border: '#34D399',
            dark: '#065F46',
          },
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
