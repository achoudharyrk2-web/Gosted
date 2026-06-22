/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ax: {
          dark: '#0A0A0F',
          darker: '#06060A',
          card: 'rgba(15, 15, 25, 0.7)',
          border: 'rgba(255, 69, 0, 0.2)',
          orange: '#FF4500',
          'orange-light': '#FF6B35',
          'orange-dark': '#DC2626',
          text: '#E8E8EC',
          muted: '#6B7280',
          success: '#22C55E',
          error: '#EF4444',
          warning: '#F59E0B',
        },
      },
      fontFamily: {
        gaming: ['Orbitron', 'sans-serif'],
        body: ['Rajdhani', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'shimmer': 'shimmer 2s infinite',
        'page-enter': 'pageEnter 0.4s cubic-bezier(0.4, 0, 0.2, 1) forwards',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 4px 20px rgba(255, 69, 0, 0.4), 0 0 40px rgba(255, 69, 0, 0.1)' },
          '50%': { boxShadow: '0 6px 30px rgba(255, 69, 0, 0.6), 0 0 60px rgba(255, 69, 0, 0.2), 0 0 100px rgba(220, 38, 38, 0.1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        pageEnter: {
          from: { opacity: '0', transform: 'translateY(20px) scale(0.98)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
    },
  },
  plugins: [],
};
