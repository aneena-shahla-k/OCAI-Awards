/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        navy: {
          950: '#070D1F',
          900: '#0B132B',
          800: '#111C3D',
          700: '#1C2B57',
        },
        gold: {
          400: '#FBBF24',
          500: '#D4AF37',
          600: '#B8921F',
        },
      },
    },
  },
  plugins: [],
};
