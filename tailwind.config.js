/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class', '.dark'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        hdfc: {
          canvas: '#0d0d0d',
          base: '#000000',
          'surface-1': '#121212',
          'surface-2': '#15161a',
          card: '#1b1b1b',
          'card-alt': '#1d1d1d',
          elevated: '#252525',
          interactive: '#292929',
          dropdown: '#414141',
          midnight: '#062841',
          accent: {
            DEFAULT: '#a3baf9',
            secondary: '#4ba1eb',
            hover: '#4d6dc6',
          },
          navy: {
            DEFAULT: '#004c8f',
            dark: '#004083',
            deep: '#003462',
          },
          text: {
            primary: '#ffffff',
            secondary: '#f9fafb',
            disabled: '#6b7280',
            inverse: '#292929',
          },
          alert: {
            DEFAULT: '#ed232a',
            light: '#f33737',
            alt: '#e7131a',
          },
          success: {
            DEFAULT: '#00b947',
            alt: '#66cc00',
          },
          badge: {
            peach: '#feecdc',
            lavender: '#f1effe',
            ice: '#e2effa',
          },
        },
      },
      boxShadow: {
        'hdfc-card': '0 17px 90.4px 0 rgba(0, 0, 0, 0.16)',
      },
    },
  },
  plugins: [],
};
