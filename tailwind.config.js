/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        spotify: {
          green: '#1DB954',
          greenHover: '#1ed760',
          black: '#121212',
          dark: '#181818',
          card: '#242424',
          hover: '#2a2a2a',
          subtext: '#b3b3b3',
        },
      },
    },
  },
  plugins: [],
};
