import { heroui } from "@heroui/theme";

/**
 * EGP colour scale. 700 is the brand green (#464C45); lighter steps are the
 * sage/grey tints used for surfaces, darker steps are the ink used for text.
 */
const brand = {
  50: "#F3F4F2",
  100: "#E7E9E5",
  200: "#D0D4CD",
  300: "#B1B7AE",
  400: "#8C9388",
  500: "#6B7368",
  600: "#565D55",
  700: "#464C45",
  800: "#363B35",
  900: "#2D322C",
  950: "#1F231E",
};

/** HeroUI's dark scales run the other way: 50 is the darkest step. */
const brandDark = Object.fromEntries(
  [50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((step, i, steps) => [
    step,
    brand[steps[steps.length - 1 - i]],
  ]),
);

const darkSurfaces = {
  content1: "#232722",
  content2: "#2F332D",
  content3: "#3E433C",
  content4: "#4F544D",
  divider: "rgba(241, 242, 239, 0.14)",
  default: {
    50: "#1C1F1A",
    100: "#2F332D",
    200: "#3E433C",
    300: "#565B53",
    400: "#969B92",
    500: "#AEB2AA",
    600: "#C4C7C0",
    700: "#D8DAD4",
    800: "#E6E7E3",
    900: "#F3F3F1",
    DEFAULT: "#3E433C",
    foreground: "#F1F2EF",
  },
};

const heroTheme = (dark) => ({
  colors: {
    background: dark ? "#171A16" : "#F3F3F1",
    foreground: dark ? "#F1F2EF" : "#1F231E",
    focus: dark ? "#B1B7AE" : "#464C45",
    primary: dark
      ? { ...brandDark, DEFAULT: "#D3C4A8", foreground: "#1F231E" }
      : { ...brand, DEFAULT: "#464C45", foreground: "#FFFFFF" },
    secondary: dark
      ? { ...brandDark, DEFAULT: "#8C9388", foreground: "#171A16" }
      : { ...brand, DEFAULT: "#5D625B", foreground: "#FFFFFF" },
    ...(dark && darkSurfaces),
  },
});

/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./contexts/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./config/**/*.{js,ts,jsx,tsx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#1F231E",
        muted: "#4C514A",
        soft: "#5D625B",
        paper: "#F3F3F1",
        mist: "#D2D1CF",
        line: { DEFAULT: "#CFCFCB", dark: "#BEBFBA" },
        sage: "#8C9388",
        sand: "#D3C4A8",
        brand,
        gray: {
          50: "#F7F7F5",
          100: "#EEEEEB",
          200: "#E0E0DC",
          300: "#CFCFCB",
          400: "#9A9F96",
          500: "#6B7068",
          600: "#4F544D",
          700: "#3E433C",
          800: "#2A2E29",
          900: "#1F231E",
          950: "#151814",
        },
        "warm-beige": {
          DEFAULT: "#E6DDD1",
          light: "#EFEAE3",
          lighter: "#FAF7F3",
          dark: "#D4C9BC",
        },
        "egp-green": {
          DEFAULT: "#464C45",
          light: "#5a6259",
          dark: "#3a4039",
          darker: "#2d322c",
        },
        "egp-beige": {
          DEFAULT: "#E6DDD1",
          light: "#EFEAE3",
          lighter: "#F5F1EC",
          dark: "#D4C9BC",
          darker: "#CFC4B6",
          darkest: "#B8A99A",
        },
      },
      /* Soft corners: controls are pills, panels and photographs are generous. */
      borderRadius: {
        sm: "6px",
        DEFAULT: "8px",
        md: "10px",
        lg: "14px",
        xl: "18px",
        "2xl": "24px",
        "3xl": "32px",
        "4xl": "clamp(28px, 3.4vw, 52px)",
      },
      boxShadow: {
        sm: "0 1px 2px rgb(31 35 30 / 0.05)",
        DEFAULT: "0 1px 3px rgb(31 35 30 / 0.07)",
        md: "0 4px 14px rgb(31 35 30 / 0.07)",
        lg: "0 10px 30px rgb(31 35 30 / 0.09)",
        xl: "0 18px 48px rgb(31 35 30 / 0.12)",
        "2xl": "0 28px 70px rgb(31 35 30 / 0.18)",
      },
      transitionTimingFunction: {
        egp: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      fontFamily: {
        sans: ["var(--font-montserrat)", "system-ui", "sans-serif"],
        montserrat: ["var(--font-montserrat)", "sans-serif"],
        mono: ["var(--font-mono)"],
      },
    },
  },
  darkMode: "class",
  plugins: [
    heroui({
      layout: {
        radius: { small: "14px", medium: "18px", large: "28px" },
      },
      themes: { light: heroTheme(false), dark: heroTheme(true) },
    }),
  ],
};

module.exports = config;
