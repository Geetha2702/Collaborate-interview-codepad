/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  corePlugins: {
    // Keep preflight disabled so Tailwind never overrides our existing global.css dark theme
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#05070c',
          900: '#0b0f18',
          850: '#111726',
          800: '#161e30',
        },
        cyanGlow: '#22d3ee',
        indigoGlow: '#6366f1',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
};
