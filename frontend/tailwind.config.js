/** @type {import('tailwindcss').Config} */
import { colors } from "./src/shared/theme/colors.js";

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Every color utility (bg-*, text-*, border-*, ring-*, from-*, to-*, ...)
      // derives from the single source of truth in src/shared/theme/colors.js.
      // `white`/`black` come from Tailwind's defaults (see src/colors.js).
      colors,
    },
  },
  plugins: [],
};
