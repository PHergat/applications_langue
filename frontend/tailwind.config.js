/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17211d",
        moss: "#55745d",
        meadow: "#8dbf74",
        clay: "#b75f3a",
        butter: "#f7d77a",
        cloud: "#f6f5ef"
      },
      boxShadow: {
        soft: "0 18px 60px rgba(25, 34, 29, 0.12)"
      }
    }
  },
  plugins: []
};
