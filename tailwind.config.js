/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#040814',
          900: '#060B18',
          850: '#081022',
          800: '#0A1226',
          700: '#111B36',
          600: '#1A2748',
        },
        bio: {
          300: '#67E8F9',
          400: '#22D3EE',
          500: '#06B6D4',
        },
        tech: {
          300: '#A5B4FC',
          400: '#818CF8',
          500: '#6366F1',
        },
        glow: {
          300: '#6EE7B7',
          400: '#34D399',
          500: '#10B981',
        },
      },
      fontFamily: {
        sans: ['"Segoe UI"', '"PingFang SC"', '"Microsoft YaHei"', '"Noto Sans SC"', 'system-ui', 'sans-serif'],
        display: ['Bahnschrift', '"DIN Alternate"', '"Segoe UI"', '"PingFang SC"', '"Microsoft YaHei"', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Cascadia Code"', 'Consolas', '"SFMono-Regular"', 'monospace'],
      },
      boxShadow: {
        'glow-cyan': '0 0 0 1px rgba(34,211,238,0.25), 0 8px 40px -8px rgba(34,211,238,0.35)',
        'glow-violet': '0 0 0 1px rgba(129,140,248,0.25), 0 8px 40px -8px rgba(129,140,248,0.35)',
        'inner-glow': 'inset 0 1px 0 0 rgba(255,255,255,0.06), inset 0 0 40px -18px rgba(34,211,238,0.35)',
        panel: '0 24px 60px -24px rgba(0,0,0,0.75)',
      },
      backgroundImage: {
        'grid-fine':
          'linear-gradient(rgba(148,163,184,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.055) 1px, transparent 1px)',
        'radial-fade': 'radial-gradient(ellipse at center, rgba(34,211,238,0.16), transparent 65%)',
      },
      backgroundSize: {
        grid: '44px 44px',
      },
      keyframes: {
        'breathe': {
          '0%, 100%': { opacity: '0.45', boxShadow: '0 0 0 0 rgba(34,211,238,0.0)' },
          '50%': { opacity: '1', boxShadow: '0 0 22px 0 rgba(34,211,238,0.35)' },
        },
        'diff-pulse': {
          '0%, 100%': { backgroundColor: 'rgba(34,211,238,0.07)' },
          '50%': { backgroundColor: 'rgba(34,211,238,0.18)' },
        },
        'scan': {
          '0%': { transform: 'translateX(-110%)' },
          '100%': { transform: 'translateX(210%)' },
        },
        'aurora': {
          '0%, 100%': { transform: 'translate3d(0,0,0) scale(1)', opacity: '0.55' },
          '33%': { transform: 'translate3d(6%, -4%, 0) scale(1.12)', opacity: '0.8' },
          '66%': { transform: 'translate3d(-5%, 5%, 0) scale(0.95)', opacity: '0.6' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        breathe: 'breathe 2.8s ease-in-out infinite',
        'diff-pulse': 'diff-pulse 2.2s ease-in-out infinite',
        scan: 'scan 2.2s linear infinite',
        aurora: 'aurora 18s ease-in-out infinite',
        'float-slow': 'float-slow 6s ease-in-out infinite',
        'spin-slow': 'spin-slow 14s linear infinite',
        shimmer: 'shimmer 2.4s linear infinite',
      },
    },
  },
  plugins: [],
};
