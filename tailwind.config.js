/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#165DFF',
          600: '#0E42D2',
          700: '#0B35A8',
          800: '#08287E',
          900: '#061B54',
        },
        success: {
          50: '#F0FFF4',
          500: '#00B42A',
          600: '#009A23',
        },
        warning: {
          50: '#FFF7E6',
          500: '#FF7D00',
          600: '#E67000',
        },
        danger: {
          50: '#FFF1F0',
          500: '#F53F3F',
          600: '#D93030',
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px currentColor' },
          '100%': { boxShadow: '0 0 20px currentColor' },
        }
      }
    },
  },
  plugins: [],
};
