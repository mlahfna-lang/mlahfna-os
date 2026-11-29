/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          canvas: "#021024",     // Main Background
          surface: "#052659",    // Cards, Panels, Sidebar
          primary: "#5483B3",    // Primary Buttons, Active States
          muted: "#7DA0CA",      // Secondary Borders, Icons
          ice: "#C1E8FF",        // High-contrast Text, Headers
        },
        semantic: {
          success: "#10B981",    // Strictly for Profit/ROI/Completed
          warning: "#F59E0B",    // Strictly for Pending/Warnings
          danger: "#EF4444",     // Strictly for Defects/RTO/Loss
        },
      },
      fontFamily: {
        sans: [
          "var(--font-ibm-arabic)",
          "var(--font-cairo)",
          "IBM Plex Sans Arabic",
          "Cairo",
          "var(--font-inter)",
          "Inter",
          "system-ui",
          "sans-serif",
        ],
        mono: [
          "var(--font-jetbrains-mono)",
          "JetBrains Mono",
          "Fira Code",
          "ui-monospace",
          "monospace",
        ],
      },
    },
  },
  plugins: [],
};
