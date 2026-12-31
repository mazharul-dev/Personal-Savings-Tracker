/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: 'var(--color-primary)',
        royal: 'var(--color-royal)',
        gold: 'var(--color-accent)',
        olive: 'var(--color-secondary)',
      },
      fontFamily: {
        sans: ['var(--font-family)', 'Poppins', 'Noto Sans Bengali', 'sans-serif'],
      },
      borderRadius: {
        card: 'var(--card-radius)',
      },
    },
  },
  plugins: [],
};
