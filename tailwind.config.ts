import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          green: '#1B4332',
          'green-mid': '#2D6A4F',
          'green-light': '#52B788',
          gold: '#D97706',
          'gold-light': '#F59E0B',
          cream: '#FAF7F2',
          'cream-dark': '#F0E8D8',
        },
      },
    },
  },
  plugins: [],
};

export default config;
