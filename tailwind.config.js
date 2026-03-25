/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        store: {
          cream: '#faf7f2',
          ink: '#1c1917',
          accent: '#c2410c',
          accenthover: '#9a3412',
          sage: '#4d7c0f',
        },
      },
      boxShadow: {
        card: '0 4px 24px -4px rgb(0 0 0 / 0.08), 0 2px 8px -2px rgb(0 0 0 / 0.06)',
        'card-dark': '0 4px 24px -4px rgb(0 0 0 / 0.35), 0 2px 8px -2px rgb(0 0 0 / 0.2)',
      },
    },
  },
  plugins: [],
}
