import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        base: "var(--bg-base)",
        surface: "var(--bg-surface)",
        subtle: "var(--bg-subtle)",
        elevated: "var(--bg-elevated)",
        border: "var(--border)",
        fg: {
          DEFAULT: "var(--text-primary)",
          muted: "var(--text-secondary)",
          faint: "var(--text-tertiary)",
        },
        magenta: {
          DEFAULT: "var(--brand-magenta)",
          bright: "var(--brand-magenta-bright)",
          deep: "var(--brand-magenta-deep)",
        },
        gold: {
          DEFAULT: "var(--brand-gold)",
          bright: "var(--brand-gold-bright)",
          deep: "var(--brand-gold-deep)",
        },
        cta: "var(--cta)",
        accent: "var(--accent)",
        link: "var(--link)",
      },
      borderRadius: {
        md: "12px",
        lg: "16px",
        pill: "999px",
      },
      fontFamily: {
        sans: ["var(--font-latin)", "var(--font-cjk)", "sans-serif"],
      },
      boxShadow: {
        /* 克制柔阴影：亮色有层次，深色不过曝 */
        glow:
          "0 1px 2px rgba(17,22,20,0.06), 0 10px 24px rgba(17,63,58,0.10)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
