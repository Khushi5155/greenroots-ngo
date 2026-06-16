/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        green: {
          50:  '#E1F5EE',
          100: '#C3EBD7',
          200: '#87D7AF',
          500: '#1D9E75',
          700: '#0F6E56',
          900: '#085041',
        },
        amber: {
          50:  '#FAEEDA',
          500: '#BA7517',
          700: '#633806',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};
