/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        note: {
          yellow: '#fef08a',
          emerald: '#a7f3d0',
          blue: '#bae6fd',
          purple: '#e9d5ff',
          pink: '#fbcfe8',
          orange: '#fed7aa',
        }
      },
    },
  },
  plugins: [],
};
