/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        qb: {
          bg: '#111111',
          header: '#0E0E0E',
          surface: '#1A1A1A',
          elevated: '#222222',
          border: '#2A2A2A',
          orange: '#FF7A00',
          muted: '#9E9E9E',
          hint: '#6E6E73',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
