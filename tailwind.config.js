/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        bg: '#0A0A0F',
        'bg-card': '#111118',
        'bg-card-hover': '#15151E',
        border: '#1F1F2A',
        'border-strong': '#2A2A38',
        text: '#FFFFFF',
        'text-muted': '#9090A5',
        'text-dim': '#606070',
        accent: '#38BDF8',
        'accent-dim': 'rgba(56, 189, 248, 0.5)',
        leak: '#EF4444',
        success: '#22C55E',
        purple: '#A855F7',
      },
    },
  },
  plugins: [],
};
