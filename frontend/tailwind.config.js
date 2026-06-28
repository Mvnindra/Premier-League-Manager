/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        /* PL Brand */
        'pl-purple':        '#37003C',
        'pl-purple-mid':    '#4d0055',
        'pl-purple-light':  '#6b0077',
        'pl-green':         '#00FF87',
        'pl-green-dark':    '#00cc6a',
        /* Dark UI surfaces */
        'dark-900': '#09090f',
        'dark-800': '#0f0f1e',
        'dark-700': '#14142a',
        'dark-600': '#1a1a35',
        'dark-500': '#22224a',
        'dark-400': '#2d2d5e',
        'dark-300': '#3d3d72',
        /* Text */
        'text-muted':    '#6b7280',
        'text-dim':      '#9ca3af',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        'card': '14px',
      },
      boxShadow: {
        'card': '0 4px 24px 0 rgba(0,0,0,0.45)',
        'glow-green': '0 0 20px rgba(0,255,135,0.25)',
        'glow-purple': '0 0 20px rgba(55,0,60,0.6)',
      },
      backgroundImage: {
        'pl-gradient': 'linear-gradient(135deg, #37003C 0%, #6b0077 100%)',
        'card-gradient': 'linear-gradient(135deg, #14142a 0%, #1a1a35 100%)',
        'green-gradient': 'linear-gradient(135deg, #00FF87 0%, #00cc6a 100%)',
      },
      animation: {
        'pulse-green': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
};
