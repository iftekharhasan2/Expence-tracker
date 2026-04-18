/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./index.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#0F172A",
        surface: "#1E293B",
        card: "#263148",
        accent: "#38BDF8",
        success: "#34D399",
        danger: "#F87171",
        warning: "#FBBF24",
        muted: "#64748B",
        textPrimary: "#F1F5F9",
        textSecondary: "#94A3B8",
      },
    },
  },
  plugins: [],
};
