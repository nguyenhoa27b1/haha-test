/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    // Fix: Updated glob pattern to be more specific to project source files.
    // This improves performance by avoiding scanning directories like `node_modules`.
    "./*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
