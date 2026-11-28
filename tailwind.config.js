/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: '#F8F4EC', // Warm cream page background
        surface: '#FFFFFF', // Pure white card surface
        ink: {
          DEFAULT: '#1F2A33', // Primary high-contrast text
          secondary: '#55616D', // Secondary text
          muted: '#7E8B97',
        },
        teal: {
          DEFAULT: '#2F6F62', // Deep teal primary accent
          hover: '#285E53',
          active: '#1F4A41',
          light: '#E8F2EF',
        },
        sage: {
          DEFAULT: '#DCEBE0', // Ready, success, selected backgrounds
          text: '#24523F',
          border: '#BCD5C3',
        },
        sky: {
          DEFAULT: '#DCE9F5', // Drinks, info
          text: '#1D4361',
          border: '#BFD6EC',
        },
        powder: {
          DEFAULT: '#DCE9F5', // Alias for drinks
          text: '#1D4361',
          border: '#BFD6EC',
        },
        peach: {
          DEFAULT: '#FBE0CF', // Snacks, preparing, highlights
          text: '#8A4B1F',
          border: '#F5C7A8',
        },
        lilac: {
          DEFAULT: '#E8E2F3', // Sandwiches & rolls, neutral accents
          text: '#473266',
          border: '#D4C9E8',
        },
        butter: {
          DEFAULT: '#F8EDC8', // Cart, rolls, offers
          text: '#614B15',
          border: '#EEDCA3',
        },
        rose: {
          DEFAULT: '#F4D3D3', // Error, full slot tint
          text: '#7A2E2E',
          border: '#E7AFAF',
        },
        border: {
          subtle: 'rgba(36, 48, 58, 0.08)',
          strong: 'rgba(36, 48, 58, 0.16)',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Manrope', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      fontSize: {
        'xs': ['13px', '18px'],
        'sm': ['14px', '20px'],
        'base': ['16px', '24px'],
        'lg': ['18px', '26px'],
        'xl': ['20px', '28px'],
        '2xl': ['24px', '32px'],
        '28': ['28px', '36px'],
        '3xl': ['32px', '40px'],
        '4xl': ['38px', '46px'],
        '5xl': ['48px', '56px'],
        'token': ['64px', '72px'],
      },
      boxShadow: {
        'card': '0 6px 24px rgba(36, 48, 58, 0.07)',
        'card-hover': '0 10px 30px rgba(36, 48, 58, 0.11)',
        'float': '0 12px 36px rgba(36, 48, 58, 0.15)',
        'dropdown': '0 12px 32px rgba(36, 48, 58, 0.12)',
        'sheet': '0 -8px 32px rgba(36, 48, 58, 0.15)',
      },
      borderRadius: {
        'chip': '14px',
        'btn': '14px',
        'card': '20px',
        'tile': '16px',
        'sheet': '24px',
      }
    },
  },
  plugins: [],
}
