/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border, 220 13% 91%))",
        background: "hsl(var(--background, 0 0% 100%))",
        foreground: "hsl(var(--foreground, 224 71% 4%))",
        muted: {
          DEFAULT: "hsl(var(--muted, 220 14% 96%))",
          foreground: "hsl(var(--muted-foreground, 220 9% 46%))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary, 217 91% 60%))",
          foreground: "hsl(var(--primary-foreground, 210 40% 98%))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent, 220 14% 96%))",
          foreground: "hsl(var(--accent-foreground, 224 71% 4%))",
        },
        surface: {
          app: "hsl(var(--surface-app, var(--background)))",
          sidebar: "hsl(var(--surface-sidebar, var(--muted)))",
          card: "hsl(var(--surface-card, var(--background)))",
          hover: "hsl(var(--surface-card-hover, var(--accent)))",
          input: "hsl(var(--surface-input, var(--background)))",
        },
      },
    },
  },
  plugins: [],
}
