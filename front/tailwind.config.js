/** @type {import('tailwindcss').Config} */
module.exports = {
  "darkMode": "class",
  "content": [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  "theme": {
    "extend": {
      "colors": {
        "ink": "#111827",
        "canvas": "#ffffff",
        "surface": "#ffffff",
        "surface2": "#f8fafc",
        "text": "#111827",
        "muted": "#6b7280",
        "border": "#e5e7eb",
        "primary": "#1e40af",
        "primaryHover": "#1e3a8a",
        "accent": "#f59e0b",
        "accent2": "#e11d48",
        "good": "#22C55E",
        "warn": "#f97316",
        "travel-blue": "#1e40af",
        "travel-gold": "#f59e0b",
        "travel-red": "#e11d48",
        "travel-light": "#eff6ff"
      },
      "fontFamily": {
        "libre-bodoni": [
          "Libre Bodoni",
          "sans-serif"
        ],
        "heading": [
          "Libre Bodoni",
          "serif"
        ],
        "body": [
          "Public Sans",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica",
          "Arial",
          "Apple Color Emoji",
          "Segoe UI Emoji"
        ]
      }
    }
  },
  "plugins": []
};
