/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        glass: {
          surface: 'rgba(255, 255, 255, 0.08)',
          border: 'rgba(255, 255, 255, 0.16)',
          highlight: 'rgba(255, 255, 255, 0.28)',
        },
      },
      boxShadow: {
        glass: '0 8px 32px rgba(2, 6, 23, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.22)',
        'glass-hover': '0 14px 44px rgba(14, 165, 233, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.34)',
      },
      backdropBlur: {
        liquid: '22px',
      },
    },
  },
  plugins: [],
};
