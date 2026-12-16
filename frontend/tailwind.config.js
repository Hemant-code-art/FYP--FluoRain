/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./frontend/index.html",
    "./frontend/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sky: {
          50: '#F3F8F9',
          100: '#E6F0F1',
          200: '#CCDDE0',
          300: '#AFCBD0',
          400: '#83AEB7',
          500: '#4F8290',
          600: '#3E6F7D',
          700: '#315967',
          800: '#294A55',
          900: '#203A44',
        },
        babyblue: {
          50: '#F3F8F9',
          100: '#E6F0F1',
          200: '#CCDDE0',
          300: '#AFCBD0',
          400: '#83AEB7',
          500: '#4F8290',
          600: '#3E6F7D',
          700: '#315967',
          800: '#294A55',
          900: '#203A44',
        },
        fluorain: {
          navy: '#183748',
          dark: '#294E5D',
          blue: '#4F8290',
          sky: '#E6F0F1',
          ice: '#F6F9F8',
          mint: '#86AFA2',
          cream: '#FCFDFC',
          border: '#D5E1DF',
        }
      },
      fontFamily: {
        sans: ['DM Sans', 'Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        display: ['DM Serif Display', 'Georgia', 'serif'],
      },
      boxShadow: {
        'soft': '0 8px 24px -12px rgba(26, 58, 66, 0.18)',
        'card': '0 12px 32px -20px rgba(26, 58, 66, 0.24)',
        'float': '0 18px 36px -24px rgba(26, 58, 66, 0.26)',
        'baby': '0 8px 22px -15px rgba(55, 103, 114, 0.28)',
      }
    },
  },
  plugins: [],
}

