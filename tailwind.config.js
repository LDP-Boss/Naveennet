/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "var(--nnc-paper)",
        paperDeep: "var(--nnc-paper-deep)",
        card: "var(--nnc-card)",
        ink: "var(--nnc-ink)",
        inkSoft: "var(--nnc-ink-soft)",
        line: "var(--nnc-line)",
        stamp: "var(--nnc-stamp)",
        seal: "var(--nnc-seal)",
        gold: "var(--nnc-gold)",
        goldSoft: "var(--nnc-gold-soft)",
        sealSoft: "var(--nnc-seal-soft)",
        stampSoft: "var(--nnc-stamp-soft)",
      },
      fontFamily: {
        display: ["Bitter", "serif"],
        body: ["Inter", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
      keyframes: {
        stampPop: {
          "0%": { transform: "scale(0.6) rotate(-9deg)", opacity: 0 },
          "60%": { transform: "scale(1.08) rotate(-9deg)", opacity: 1 },
          "100%": { transform: "scale(1) rotate(-9deg)", opacity: 1 },
        },
        toastIn: {
          from: { transform: "translate(-50%, -14px)", opacity: 0 },
          to: { transform: "translate(-50%, 0)", opacity: 1 },
        },
        popIn: {
          from: { transform: "scale(0.94)", opacity: 0 },
          to: { transform: "scale(1)", opacity: 1 },
        },
      },
      animation: {
        stampPop: "stampPop 0.35s ease-out",
        toastIn: "toastIn 0.25s ease-out",
        popIn: "popIn 0.3s ease-out",
      },
    },
  },
  plugins: [],
};
