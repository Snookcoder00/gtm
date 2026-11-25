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
        gtm: {
          navy: {
            950: "#051122",
            900: "#0A1D37",
            800: "#0D2240",
            700: "#14325C",
          },
          gold: {
            600: "#B8860B",
            500: "#D4A017",
            400: "#EAB308",
            300: "#F59E0B",
            200: "#FDE68A",
            100: "#FEF6D8",
          },
          emerald: {
            700: "#08523A",
            600: "#0B6E4F",
            500: "#0F8A63",
            100: "#E6F4EF",
          },
          alabaster: "#FBF9F5",
          surface: "#F8FAFC",
          ink: "#0F172A",
          slate: "#475569",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        serif: ["var(--font-fraunces)", "Georgia", "serif"],
      },
      boxShadow: {
        "gtm-card": "0 12px 32px -8px rgba(5, 17, 34, 0.08)",
        "gtm-elevated": "0 20px 48px -12px rgba(5, 17, 34, 0.18)",
        "gtm-gold": "0 8px 24px -4px rgba(212, 160, 23, 0.32)",
      },
    },
  },
  plugins: [],
};

export default config;
