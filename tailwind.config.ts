import tailwindcssAnimate from "tailwindcss-animate";
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        "primary-gradient": "linear-gradient(180deg, #24684F 0%, #1E5A48 100%)",
        "hero-gradient": "linear-gradient(135deg, #e8f5f0 0%, #d4edde 100%)",
        "purple-gradient": "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        "pink-gradient": "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
        "blue-cta": "linear-gradient(135deg, #1E5A48 0%, #11352A 100%)",
      },
      colors: {
        primary: {
          DEFAULT: "#1E5A48",
          50: "#EEF5F2",
          100: "#D6E8E0",
          200: "#ADD1C2",
          300: "#7FB39E",
          400: "#4C8E76",
          500: "#2C7059",
          600: "#1E5A48",
          700: "#174738",
          800: "#11352A",
          900: "#0B241C",
          light: "#EEF5F2",
        },
        marigold: {
          DEFAULT: "#F2A93B",
          50: "#FEF6E8",
          100: "#FCE7C2",
          700: "#8A5A10",
        },
        clay: "#B5432A",
        success: "#00B517",
        warning: "#FF9017",
        danger: "#B5432A",
        background: "#F3F5F3",
        surface: "#FFFFFF",
        "surface-hover": "#F1F5F2",
        "text-primary": "#17211D",
        "text-secondary": "#5E6B65",
        "text-muted": "#4A5651",
        border: "#DCE3DF",
        "border-light": "#EAEFEC",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-inter)", "system-ui", "sans-serif"],
      },
      fontSize: {
        display: ["2.5rem", { lineHeight: "1.2", fontWeight: "600" }],
        "heading-1": ["2rem", { lineHeight: "1.3", fontWeight: "600" }],
        "heading-2": ["1.5rem", { lineHeight: "1.4", fontWeight: "600" }],
        "heading-3": ["1.25rem", { lineHeight: "1.4", fontWeight: "600" }],
        "body-lg": ["1rem", { lineHeight: "1.5" }],
        body: ["0.875rem", { lineHeight: "1.5" }],
        caption: ["0.75rem", { lineHeight: "1.5" }],
      },
      spacing: {
        "18": "4.5rem",
        "88": "22rem",
        "128": "32rem",
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "6px",
        md: "8px",
        lg: "12px",
        xl: "16px",
        "2xl": "20px",
      },
      boxShadow: {
        card: "0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04)",
        "card-hover": "0 4px 12px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06)",
        dropdown: "0 4px 20px rgba(0, 0, 0, 0.12)",
        focus: "0 0 0 3px rgba(30, 90, 72, 0.2)",
      },
      animation: {
        "fade-in": "fadeIn 0.2s ease-out",
        "slide-up": "slideUp 0.3s ease-out",
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
