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
        institutional: {
          blue: "#0056D2",
          darkBlue: "#00419E",
          midnight: "#002766",
          lightBlue: "#EBF3FF",
          border: "#E1E6EB",
          text: "#1F1F1F",
          subtext: "#5E5E5E",
          bg: "#F5F7FA",
          success: "#1F7042",
          warning: "#9E6A00",
        },
        siksha: {
          blue: "#0056D2",
          darkBlue: "#00419E",
          midnight: "#002766",
          lightBlue: "#EBF3FF",
          border: "#E1E6EB",
          text: "#1F1F1F",
          subtext: "#5E5E5E",
          bg: "#F5F7FA",
          success: "#1F7042",
          warning: "#9E6A00",
        },
        brand: {
          indigo: "#1E1B4B",
          saffron: "#D97706",
          teams: "#4F46E5",
          hybrid: "#0F766E",
          success: "#15803D",
        },
        primary: {
          DEFAULT: "#070235",
          container: "#1E1B4B",
          fixed: "#E3DFFF",
          "fixed-dim": "#C4C1FB",
        },
        secondary: {
          DEFAULT: "#4B41E1",
          container: "#645EFB",
          fixed: "#E2DFFF",
          "fixed-dim": "#C3C0FF",
        },
        tertiary: {
          DEFAULT: "#D97706",
          container: "#381A00",
          fixed: "#FFDCC3",
          "fixed-dim": "#FFB77D",
        },
        surface: {
          DEFAULT: "#F8F9FF",
          container: "#E5EEFF",
          "container-low": "#EFF4FF",
          "container-lowest": "#FFFFFF",
          "container-high": "#DCE9FF",
          "container-highest": "#D3E4FE",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        headline: ["var(--font-jakarta)", "Plus Jakarta Sans", "sans-serif"],
        serif: ["var(--font-cinzel)", "Cinzel", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
export default config;
