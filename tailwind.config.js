/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#f7f3ea',
        card: '#fffdf8',
        ink: '#241c16',
        muted: '#6b5e52',
        line: '#e6dccb',
        pine: '#1f6b4a',
        copper: '#9a4318',
      },
      fontFamily: {
        sans: ['"Segoe UI"', 'system-ui', 'sans-serif'],
        serif: ['Palatino', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 12px 32px rgba(36, 28, 22, 0.08)',
      },
    },
  },
  plugins: [],
}
