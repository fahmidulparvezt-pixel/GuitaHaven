export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F7F0E3',
        beige: '#E9DCC3',
        sand: '#D9C7A5',
        walnut: '#5B3A24',
        espresso: '#2E1B10',
        charcoal: '#1F1C19',
        gold: '#B8893B',
        'gold-soft': '#D8B677',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        body: ['Figtree', 'system-ui', 'sans-serif'],
      },
      boxShadow: { warm: '0 10px 30px -12px rgba(46,27,16,.35)' },
    },
  },
  plugins: [],
};
