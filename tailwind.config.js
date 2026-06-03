/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Restrained dark "cockpit" palette
        ink: {
          950: "#0a0e14",
          900: "#0e131b",
          850: "#141a24",
          800: "#1a212d",
          700: "#232c3a",
          600: "#2f3a4c",
        },
        accent: {
          DEFAULT: "#5e9ec7",
          muted: "#3d7a9e",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
