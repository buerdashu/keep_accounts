/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f3fbf8',
          100: '#d8f3eb',
          500: '#159a7f',
          600: '#0f7c68',
          700: '#0d6456',
        },
        ink: '#172026',
        paper: '#f7f8f5',
      },
      boxShadow: {
        panel: '0 18px 45px rgba(23, 32, 38, 0.08)',
      },
    },
  },
  plugins: [],
}
