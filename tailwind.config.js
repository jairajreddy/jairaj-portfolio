/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#050505",
        primary: "#A855F7",
        secondary: "#7C3AED",
        glow: "#C084FC",
      },
      fontFamily: {
        orbitron: ["Orbitron", "sans-serif"],
        syne: ["Syne", "sans-serif"],
        sans: ["Inter", "sans-serif"],
      },
      animation: {
        'float-slow': 'float 8s ease-in-out infinite',
        'float-medium': 'float 5s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'heartbeat': 'heartbeat 1.5s ease-in-out infinite',
        'lightning-flash': 'lightning-flash 5s infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0) scale(1)' },
          '50%': { transform: 'translateY(-15px) scale(1.02)' },
        },
        heartbeat: {
          '0%, 100%': { transform: 'scale(1)', filter: 'drop-shadow(0 0 2px #A855F7)' },
          '50%': { transform: 'scale(1.15)', filter: 'drop-shadow(0 0 8px #C084FC)' },
        },
        'lightning-flash': {
          '0%, 94%, 98%, 100%': { opacity: '0.02' },
          '95%, 97%': { opacity: '0.15', filter: 'brightness(1.5) blur(1px)' },
        }
      },
      boxShadow: {
        'neon-purple': '0 0 15px rgba(168, 85, 247, 0.5), 0 0 30px rgba(124, 58, 237, 0.2)',
        'neon-glow': '0 0 20px rgba(192, 132, 252, 0.7), 0 0 40px rgba(168, 85, 247, 0.3)',
      }
    },
  },
  plugins: [],
}
