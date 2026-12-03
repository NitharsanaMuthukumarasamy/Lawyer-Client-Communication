/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4f8',
          100: '#d9e2ec',
          200: '#bcccdc',
          300: '#9fb3c8',
          400: '#829ab1',
          500: '#627d98',
          600: '#486581',
          700: '#334e68',
          800: '#1E3E62',
          900: '#0B192C',
          950: '#060D17',
        },
        gold: {
          50: '#fdfbf7',
          100: '#f9f5eb',
          200: '#f3e8cc',
          300: '#e9d5a1',
          400: '#dfbe71',
          500: '#D4AF37',
          600: '#b89327',
          700: '#91711c',
          800: '#6e5416',
          900: '#4f3c12',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Merriweather', 'Georgia', 'serif'],
      }
    },
  },
  plugins: [],
}
