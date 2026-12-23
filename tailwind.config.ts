import type { Config } from "tailwindcss";

/** A token from index.css, with Tailwind's /50 and the like. */
const token = (name: string) => `color-mix(in srgb, var(--${name}) calc(<alpha-value> * 100%), transparent)`;

/** Colours, corners and shadows are replaced, not extended: a class for anything outside DESIGN.md does not exist. */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./client/src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      inherit: "inherit",
      background: token("paper"),
      sheet: token("sheet"),
      foreground: token("ink1"),
      quiet: token("grey"),
      claude: token("ink2"),
      danger: token("red"),
      rule: "var(--rule)",
      "rule-strong": "var(--rule-strong)",
      field: token("field"),
      shade: token("shade"),
      scrim: "var(--scrim)",
    },
    borderRadius: { none: "0", full: "9999px" },
    boxShadow: {},
    dropShadow: {},
    fontFamily: {
      sans: ["var(--sans)"],
      serif: ["var(--serif)"],
      mono: ["ui-monospace", "SF Mono", "Menlo", "monospace"],
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
