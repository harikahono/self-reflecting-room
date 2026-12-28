/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0c0c0e',
        charcoal: '#161619',
        smoke: '#1e1e22',
        bone: '#e8e5df',
        ash: '#8f8c86',
        faint: '#575551',
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'enter-from-right': {
          '0%': { opacity: '0', transform: 'translateX(72px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'enter-from-left': {
          '0%': { opacity: '0', transform: 'translateX(-72px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        rise: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        breathe: {
          '0%, 100%': { opacity: '0.5', transform: 'scale(1)' },
          '50%': { opacity: '0.85', transform: 'scale(1.06)' },
        },
      },
      animation: {
        'slide-left': 'enter-from-left 620ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'slide-right': 'enter-from-right 620ms cubic-bezier(0.22, 1, 0.36, 1) both',
        rise: 'rise 900ms cubic-bezier(0.22, 1, 0.36, 1) both',
        breathe: 'breathe 9s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
