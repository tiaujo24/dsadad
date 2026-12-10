/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          teal: '#1ce0bd',
          teal2: '#26ddb5',
          teal3: '#27e4ba',
          blue: '#43adff',
          red: '#ff5966',
          yellow: '#ffca3e',
          violet: '#855fff',
        },
        dark: {
          bg: '#080e18',
          surface: '#0d1623',
          card: '#111c2d',
          border: '#223246',
          hover: '#162032',
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'sans-serif'],
        heading: ['"Space Grotesk"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
