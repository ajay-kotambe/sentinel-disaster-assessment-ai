import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Bebas Neue'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
        body: ["'DM Sans'", "sans-serif"],
      },
      colors: {
        sentinel: {
          bg: "#070B0F",
          panel: "#0D1117",
          border: "#1C2333",
          accent: "#00FFB2",
          accentDim: "#00CC8E",
          danger: "#FF3A3A",
          warning: "#FFB800",
          safe: "#00FFB2",
          text: "#E2E8F0",
          muted: "#4A5568",
        },
      },
      animation: {
        "scan-line": "scanLine 2s linear infinite",
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        "fade-up": "fadeUp 0.5s ease-out forwards",
        "progress-bar": "progressBar 3s ease-in-out",
        flicker: "flicker 0.15s infinite",
        radar: "radar 3s linear infinite",
      },
      keyframes: {
        scanLine: {
          "0%": { transform: "translateY(-100%)", opacity: "0.8" },
          "100%": { transform: "translateY(400px)", opacity: "0" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 5px #00FFB2, 0 0 20px #00FFB220" },
          "50%": { boxShadow: "0 0 20px #00FFB2, 0 0 60px #00FFB240" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        flicker: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.7" },
        },
        radar: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
