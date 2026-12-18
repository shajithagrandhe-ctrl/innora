module.exports = {
  content: ['./dashboard/**/*.{html,tsx}', './components/**/*.tsx'],
  theme: { extend: {} },
  plugins: [require('@tailwindcss/container-queries')],
};
