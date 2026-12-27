/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        kumkum: {
          DEFAULT: '#8B1E2D',
          dark: '#6D1421',
          light: '#A12B2F',
        },
        saffron: {
          DEFAULT: '#D96B00',
          soft: '#FFF1DC',
        },
        gold: {
          DEFAULT: '#C6922B',
          bright: '#E5B24C',
        },
        parchment: '#FFF8EE',
        midnight: {
          DEFAULT: '#130F1A',
          card: '#1E1828',
          soft: '#2A2137',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        display: ['"Cinzel"', '"Noto Sans Devanagari"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
