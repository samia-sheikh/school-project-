/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",   // main HTML
    "./*.html",       // any other HTML in root
    "./*.js"          // only your JS files in root
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
