const path = require('path');

module.exports = {
  plugins: [
    require('@tailwindcss/postcss')({
      content: [
        './src/**/*.{ts,tsx,js,jsx}',
        './src/app/**/*.{ts,tsx,js,jsx}',
      ],
    }),
  ],
}