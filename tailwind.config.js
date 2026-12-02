/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ivory: "#FAF7F2",
        cream: "#F3ECE2",
        blush: "#F6D4DE",
        rose: "#E79DB3",
        rosedeep: "#D97E9C",
        sky: "#CFE0F2",
        blue: "#9DBDE0",
        bluedeep: "#6F99C6",
        ink: "#2A2630",
        muted: "#6B6475",
        silver: "#C7CBD1",
      },
      fontFamily: {
        display: ["var(--font-bodoni)", "Georgia", "serif"],
        sans: ["var(--font-jost)", "Helvetica Neue", "Arial", "sans-serif"],
      },
      letterSpacing: {
        tightish: "-0.02em",
        wideish: "0.18em",
      },
    },
  },
  plugins: [],
};
