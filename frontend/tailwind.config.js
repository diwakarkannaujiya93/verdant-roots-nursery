/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#245C3A',
          50: '#EEF5F0',
          100: '#D6E7DC',
          600: '#1F5032',
          700: '#1A442A',
          800: '#143622',
        },
        sage: {
          DEFAULT: '#A8C686',
          100: '#EEF4E7',
          200: '#DCE9CE',
          600: '#7C9B58',
        },
        cream: {
          DEFAULT: '#FAF9F2',
          100: '#F3F1E5',
          200: '#E9E5D2',
        },
        earth: {
          DEFAULT: '#8B6848',
          100: '#F2ECE6',
          600: '#75563B',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(36, 92, 58, 0.06)',
        card: '0 4px 20px rgba(24, 34, 24, 0.05)',
      },
    },
  },
  plugins: [],
};
