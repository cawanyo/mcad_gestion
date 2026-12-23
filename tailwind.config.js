/** @type {import('tailwindcss').Config} */
const plugin = require('tailwindcss/plugin');

// MCAD "warm light" palette. The app's markup speaks in `zinc` (neutrals)
// and `blue` (accent); both scales are redefined here so every screen moves
// to the new look from one place.
//   zinc: ivory paper at the light end, deep navy ink at the dark end
//   blue: terracotta, the single accent (buttons, links, active states)
const ink = {
  50: '#FAF7F2',
  100: '#F3EEE6',
  200: '#E7E0D4',
  300: '#D3CABB',
  400: '#9C968E',
  500: '#6B6A70',
  600: '#4E5064',
  700: '#3A3E55',
  800: '#272C45',
  900: '#1B2340',
  950: '#121830',
};
const terracotta = {
  50: '#FDF5EF',
  100: '#FBE7D8',
  200: '#F5CDB0',
  300: '#EDA87F',
  400: '#E1814F',
  500: '#D0632F',
  600: '#B64A1C',
  700: '#983B16',
  800: '#7A3015',
  900: '#622913',
  950: '#381408',
};

module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        zinc: ink,
        blue: terracotta,
        brand: terracotta,
        gold: { 300: '#F0D58C', 400: '#E6BE5A', 500: '#D4A23A', 600: '#B3842A' },
        sidebar: ink[900],
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'ui-serif', 'Georgia', 'serif'],
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgb(27 35 64 / 0.05)',
        sm: '0 1px 3px 0 rgb(27 35 64 / 0.07), 0 1px 2px -1px rgb(27 35 64 / 0.05)',
        md: '0 6px 16px -4px rgb(27 35 64 / 0.10), 0 2px 6px -2px rgb(27 35 64 / 0.06)',
        lg: '0 14px 32px -8px rgb(27 35 64 / 0.14), 0 4px 10px -4px rgb(27 35 64 / 0.06)',
        xl: '0 24px 48px -12px rgb(27 35 64 / 0.18)',
        '2xl': '0 32px 64px -16px rgb(27 35 64 / 0.24)',
      },
      backdropBlur: { xs: '2px' },
      // xs nudged up from 12px: most secondary text in the app uses it.
      fontSize: { xs: ['0.8rem', { lineHeight: '1.15rem' }] },
    },
  },
  plugins: [
    // Tailwind v4 names already used in the markup.
    plugin(({ addUtilities }) => {
      addUtilities({ '.outline-hidden': { outline: '2px solid transparent', 'outline-offset': '2px' } });
    }),
  ],
};
