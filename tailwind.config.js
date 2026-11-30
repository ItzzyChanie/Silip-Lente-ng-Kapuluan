/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Baloo 2"', 'system-ui', 'sans-serif'],
        body: ['Nunito', 'system-ui', 'sans-serif'],
      },
      colors: {
        jeep: { red: '#e23b3b', yellow: '#ffc93c', blue: '#2f6fdb' },
        rice: '#7cc04b',
        capiz: '#f6f1e4',
        narra: '#8a5a3b',
        sunset: '#ff8a3d',
        ink: '#2a1f1a',
      },
      keyframes: {
        pop: { '0%': { transform: 'scale(0.6)', opacity: '0' }, '100%': { transform: 'scale(1)', opacity: '1' } },
        floatUp: {
          '0%': { transform: 'translateY(10px) scale(0.6)', opacity: '0' },
          '15%': { transform: 'translateY(0) scale(1.15)', opacity: '1' },
          '100%': { transform: 'translateY(-70px) scale(1)', opacity: '0' },
        },
      },
      boxShadow: {
        chunky: '0 6px 0 0 rgba(42,31,26,0.35), 0 12px 24px rgba(0,0,0,0.25)',
      },
    },
  },
  plugins: [],
};
