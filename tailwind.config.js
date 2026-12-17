/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1f2a24',
        canvas: '#f5f6f1',
        brand: {
          50: '#edf8f2',
          100: '#d7efe0',
          500: '#27845b',
          600: '#1d6d4a',
          700: '#18573d',
        },
      },
      boxShadow: {
        soft: '0 12px 40px rgba(39, 55, 45, 0.08)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
