// Storefront theme presets.
//
// Every theme defines the same set of CSS custom properties (see
// app/globals.css for the defaults / fallbacks). SettingsProvider writes
// these onto <html> at runtime, so switching the theme in Admin -> "Shop &
// Theme" repaints the live customer site within seconds — no redeploy, no
// rebuild, no hard refresh required.
//
// To add a new theme: copy a block, change the id/label/swatch and the
// hex values, then add it to THEMES below. Nothing else needs to change.

export const THEMES = [
  {
    id: "classic",
    label: "Classic Ink & Gold",
    swatch: ["#22262B", "#B9832A", "#EAE6DC"],
    vars: {
      "--nnc-ink": "#22262B",
      "--nnc-ink-soft": "#565F66",
      "--nnc-muted": "#8A8F94",
      "--nnc-on-ink-soft": "#C9CDD1",
      "--nnc-paper": "#EAE6DC",
      "--nnc-paper-deep": "#DFD9C9",
      "--nnc-card": "#FBF9F3",
      "--nnc-line": "#C9C2AC",
      "--nnc-stamp": "#AE3B2E",
      "--nnc-stamp-soft": "#F3DAD5",
      "--nnc-seal": "#2F6B4F",
      "--nnc-seal-soft": "#DCEBE1",
      "--nnc-gold": "#B9832A",
      "--nnc-gold-soft": "#F2E6C9",
    },
  },
  {
    id: "ocean",
    label: "Ocean Blue",
    swatch: ["#17303D", "#2E86AB", "#E4EEF2"],
    vars: {
      "--nnc-ink": "#17303D",
      "--nnc-ink-soft": "#4C6B78",
      "--nnc-muted": "#8A9CA5",
      "--nnc-on-ink-soft": "#C6DBE3",
      "--nnc-paper": "#E4EEF2",
      "--nnc-paper-deep": "#D2E2E8",
      "--nnc-card": "#F7FBFC",
      "--nnc-line": "#BDD3DA",
      "--nnc-stamp": "#B14A3A",
      "--nnc-stamp-soft": "#F4DAD3",
      "--nnc-seal": "#1F7A5C",
      "--nnc-seal-soft": "#D9EEE4",
      "--nnc-gold": "#2E86AB",
      "--nnc-gold-soft": "#D9EBF2",
    },
  },
  {
    id: "forest",
    label: "Forest Green",
    swatch: ["#1E2A22", "#3E7C4A", "#E8EEE4"],
    vars: {
      "--nnc-ink": "#1E2A22",
      "--nnc-ink-soft": "#516153",
      "--nnc-muted": "#8B978B",
      "--nnc-on-ink-soft": "#CBD8CC",
      "--nnc-paper": "#E8EEE4",
      "--nnc-paper-deep": "#D8E3D2",
      "--nnc-card": "#F8FBF5",
      "--nnc-line": "#C3D2BE",
      "--nnc-stamp": "#AE3B2E",
      "--nnc-stamp-soft": "#F3DAD5",
      "--nnc-seal": "#2F6B4F",
      "--nnc-seal-soft": "#DCEBE1",
      "--nnc-gold": "#3E7C4A",
      "--nnc-gold-soft": "#DEEBDD",
    },
  },
  {
    id: "royal",
    label: "Royal Purple",
    swatch: ["#241B32", "#7C4FBF", "#EDE7F4"],
    vars: {
      "--nnc-ink": "#241B32",
      "--nnc-ink-soft": "#5F5470",
      "--nnc-muted": "#9C93A9",
      "--nnc-on-ink-soft": "#D6CEE3",
      "--nnc-paper": "#EDE7F4",
      "--nnc-paper-deep": "#DED4EA",
      "--nnc-card": "#FAF8FC",
      "--nnc-line": "#CFC1DE",
      "--nnc-stamp": "#AE3B2E",
      "--nnc-stamp-soft": "#F3DAD5",
      "--nnc-seal": "#2F6B4F",
      "--nnc-seal-soft": "#DCEBE1",
      "--nnc-gold": "#7C4FBF",
      "--nnc-gold-soft": "#E7DEF3",
    },
  },
  {
    id: "sunset",
    label: "Sunset Coral",
    swatch: ["#2E2320", "#E2683D", "#FBEBE0"],
    vars: {
      "--nnc-ink": "#2E2320",
      "--nnc-ink-soft": "#6B5A52",
      "--nnc-muted": "#A6968D",
      "--nnc-on-ink-soft": "#E8D4C8",
      "--nnc-paper": "#FBEBE0",
      "--nnc-paper-deep": "#F3DCCB",
      "--nnc-card": "#FFF8F2",
      "--nnc-line": "#E6C7B3",
      "--nnc-stamp": "#AE3B2E",
      "--nnc-stamp-soft": "#F3DAD5",
      "--nnc-seal": "#2F6B4F",
      "--nnc-seal-soft": "#DCEBE1",
      "--nnc-gold": "#E2683D",
      "--nnc-gold-soft": "#FBDFCC",
    },
  },
  {
    id: "charcoal",
    label: "Charcoal Mono",
    swatch: ["#1C1C1C", "#8A8A8A", "#EDEDED"],
    vars: {
      "--nnc-ink": "#1C1C1C",
      "--nnc-ink-soft": "#5A5A5A",
      "--nnc-muted": "#8F8F8F",
      "--nnc-on-ink-soft": "#D2D2D2",
      "--nnc-paper": "#EDEDED",
      "--nnc-paper-deep": "#DEDEDE",
      "--nnc-card": "#FAFAFA",
      "--nnc-line": "#CBCBCB",
      "--nnc-stamp": "#AE3B2E",
      "--nnc-stamp-soft": "#F3DAD5",
      "--nnc-seal": "#2F6B4F",
      "--nnc-seal-soft": "#DCEBE1",
      "--nnc-gold": "#4A4A4A",
      "--nnc-gold-soft": "#DADADA",
    },
  },
  {
    id: "midnight",
    label: "Midnight Teal",
    swatch: ["#122023", "#2E9E93", "#E1EDEC"],
    vars: {
      "--nnc-ink": "#122023",
      "--nnc-ink-soft": "#4C6265",
      "--nnc-muted": "#8AA09E",
      "--nnc-on-ink-soft": "#C3DAD8",
      "--nnc-paper": "#E1EDEC",
      "--nnc-paper-deep": "#CFE1DF",
      "--nnc-card": "#F5FBFA",
      "--nnc-line": "#BBD5D2",
      "--nnc-stamp": "#B14A3A",
      "--nnc-stamp-soft": "#F4DAD3",
      "--nnc-seal": "#1F8F6B",
      "--nnc-seal-soft": "#D6EFE5",
      "--nnc-gold": "#2E9E93",
      "--nnc-gold-soft": "#D6EEEB",
    },
  },
  {
    id: "rosegold",
    label: "Rose Gold",
    swatch: ["#2E2126", "#C97B8A", "#FAEBEE"],
    vars: {
      "--nnc-ink": "#2E2126",
      "--nnc-ink-soft": "#6E555C",
      "--nnc-muted": "#A88E93",
      "--nnc-on-ink-soft": "#E9D3D8",
      "--nnc-paper": "#FAEBEE",
      "--nnc-paper-deep": "#F1D9DE",
      "--nnc-card": "#FFF8F9",
      "--nnc-line": "#E6C4CA",
      "--nnc-stamp": "#AE3B2E",
      "--nnc-stamp-soft": "#F3DAD5",
      "--nnc-seal": "#2F6B4F",
      "--nnc-seal-soft": "#DCEBE1",
      "--nnc-gold": "#C97B8A",
      "--nnc-gold-soft": "#F6DFE2",
    },
  },
  {
    id: "amber",
    label: "Warm Amber",
    swatch: ["#2B1F14", "#D97D2B", "#FBEFDF"],
    vars: {
      "--nnc-ink": "#2B1F14",
      "--nnc-ink-soft": "#6B5947",
      "--nnc-muted": "#A6957F",
      "--nnc-on-ink-soft": "#E9D9C4",
      "--nnc-paper": "#FBEFDF",
      "--nnc-paper-deep": "#F1DDC2",
      "--nnc-card": "#FFF9F1",
      "--nnc-line": "#E4CBA6",
      "--nnc-stamp": "#AE3B2E",
      "--nnc-stamp-soft": "#F3DAD5",
      "--nnc-seal": "#3E7C4A",
      "--nnc-seal-soft": "#DEEBDD",
      "--nnc-gold": "#D97D2B",
      "--nnc-gold-soft": "#FBE2C7",
    },
  },
];

export const DEFAULT_THEME_ID = "classic";

export function getTheme(id) {
  return THEMES.find((t) => t.id === id) || THEMES.find((t) => t.id === DEFAULT_THEME_ID);
}

export function applyThemeVars(themeId) {
  if (typeof document === "undefined") return;
  const theme = getTheme(themeId);
  const root = document.documentElement;
  Object.entries(theme.vars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
}
