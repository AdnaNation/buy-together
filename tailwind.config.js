/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#14231D",
        forest: "#176B4A",
        mint: "#E8F4EC",
        canvas: "#F7F8F4",
        amber: "#E7A83E"
      },
      boxShadow: {
        soft: "0 12px 40px rgba(20, 35, 29, 0.08)"
      }
    }
  },
  plugins: []
};
