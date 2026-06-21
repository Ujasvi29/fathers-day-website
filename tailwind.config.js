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
          light: '#1E3E62',
          DEFAULT: '#0B192C',
          dark: '#050C16',
        },
        sky: {
          light: '#A7E6FF',
          DEFAULT: '#3ABEF9',
          dark: '#3572EF',
        },
        powder: {
          light: '#E8F9FF',
          DEFAULT: '#80C4E9',
          dark: '#5AA9E6',
        },
        silver: {
          DEFAULT: '#E2E8F0',
          light: '#F8FAFC',
          dark: '#94A3B8',
          glow: '#E2E8F0',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans: ['"Inter"', 'sans-serif'],
        handwritten: ['"Caveat"', 'cursive'],
      },
      animation: {
        'float-slow': 'float 8s ease-in-out infinite',
        'float-medium': 'float 5s ease-in-out infinite',
        'pulse-subtle': 'pulseSubtle 3s ease-in-out infinite',
        'spin-slow': 'spin 12s linear infinite',
        'glow-silver': 'glowSilver 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-20px) rotate(3deg)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '0.8', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.05)' },
        },
        glowSilver: {
          '0%': { boxShadow: '0 0 5px rgba(226, 232, 240, 0.4), 0 0 10px rgba(226, 232, 240, 0.2)' },
          '100%': { boxShadow: '0 0 15px rgba(226, 232, 240, 0.8), 0 0 25px rgba(128, 196, 233, 0.6)' },
        }
      }
    },
  },
  plugins: [],
}
