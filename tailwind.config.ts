import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#00C853",
          50: "#E8FFF0",
          100: "#C8FFD8",
          200: "#8FFFA8",
          300: "#56FF78",
          400: "#1DFF48",
          500: "#00C853",
          600: "#00A844",
          700: "#008836",
          800: "#006827",
          900: "#004818",
        },
        accent: {
          DEFAULT: "#FF6D00",
          50: "#FFF3E8",
          100: "#FFE0C2",
          200: "#FFC285",
          300: "#FFA348",
          400: "#FF850A",
          500: "#FF6D00",
          600: "#CC5700",
          700: "#994100",
          800: "#662B00",
          900: "#331600",
        },
        dark: {
          DEFAULT: "#1A1A2E",
          50: "#F0F0F5",
          100: "#D0D0E0",
          200: "#A1A1C1",
          300: "#7272A2",
          400: "#434383",
          500: "#1A1A2E",
          600: "#141425",
          700: "#0E0E1C",
          800: "#080813",
          900: "#02020A",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Poppins", "system-ui", "sans-serif"],
      },
      animation: {
        "bounce-slow": "bounce 2s infinite",
        "pulse-slow": "pulse 3s infinite",
        "streak-fire": "streakFire 0.5s ease-in-out",
      },
      keyframes: {
        streakFire: {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.2)" },
          "100%": { transform: "scale(1)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
