/** @type {import('tailwindcss').Config} */
export default {
  content: [
      "./index.html",              
    "./src/**/*.{js,ts,jsx,tsx}" 
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#f2fbf5",
          100: "#e3f9ea",
          200: "#c3efcf",
          300: "#9fe3b1",
          400: "#77d593",
          500: "#4fc875",   // light green primary
          600: "#3aae64",
          700: "#2f8d52",
          800: "#266f42",
          900: "#1f5936"
        }
      }
    },
  },
  plugins: [],
}

