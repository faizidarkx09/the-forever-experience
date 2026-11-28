/**
 * Ten theme directions (spec §4). Each theme is a CONFIGURATION — same
 * components, different tokens/fonts/section backgrounds/animation preset.
 * Never duplicate the app per theme. Components read var(--paper),
 * var(--ink), var(--champagne) etc. from the wrapper's inline style.
 */
import type { Theme, ThemeId } from "@/types";

const serif = (family: string) => `${family}, Georgia, serif`;
const sans = "Manrope, system-ui, sans-serif";
const mono = "DM Mono, ui-monospace, monospace";

export const THEMES: Record<ThemeId, Theme> = {
  "european-editorial": {
    id: "european-editorial",
    name: "European Editorial",
    description: "Modern, refined, timeless. Warm ivory, black, muted champagne.",
    tokens: {
      paper: "#F8F6F1", paperDeep: "#EEEAE2", ink: "#242320", muted: "#77736D",
      champagne: "#B59A75", sage: "#A3A894", dark: "#20211F", white: "#FFFFFF", line: "#DCD6CB",
    },
    fonts: { display: serif("Cormorant Garamond"), body: sans, mono },
    buttonStyle: "outline",
    navStyle: "transparent-to-paper",
    sectionBackgrounds: ["paper", "paper-deep", "paper", "dark", "paper", "paper-deep", "paper"],
    imageTreatment: "warm",
    animationPreset: "editorial",
    decorative: "fine-line",
  },
  mediterranean: {
    id: "mediterranean",
    name: "Mediterranean Destination",
    description: "Sunlit, relaxed, sophisticated. Limestone, sea blue, olive.",
    tokens: {
      paper: "#FDFBF7", paperDeep: "#F4EFE6", ink: "#2A2E2B", muted: "#6E7368",
      champagne: "#C2A878", sage: "#7A7F5A", dark: "#2E5A6B", white: "#FFFFFF", line: "#DDD5C2",
    },
    fonts: { display: serif("Playfair Display"), body: sans, mono },
    buttonStyle: "solid",
    navStyle: "transparent-to-paper",
    sectionBackgrounds: ["paper", "paper-deep", "paper", "dark", "paper", "paper-deep", "paper"],
    imageTreatment: "sunlit",
    animationPreset: "editorial",
    decorative: "map-line",
  },
  "black-tie": {
    id: "black-tie",
    name: "Black Tie Evening",
    description: "Dramatic, formal, cinematic. Charcoal, warm black, ivory.",
    tokens: {
      paper: "#F5F1E8", paperDeep: "#E9E2D2", ink: "#1E1E20", muted: "#6B675F",
      champagne: "#B59A75", sage: "#8A8F7A", dark: "#121112", white: "#FFFFFF", line: "#CFC7B4",
    },
    fonts: { display: serif("Bodoni Moda"), body: sans, mono },
    buttonStyle: "solid",
    navStyle: "transparent-to-paper",
    sectionBackgrounds: ["dark", "paper", "dark", "paper", "dark", "paper", "dark"],
    imageTreatment: "high-contrast",
    animationPreset: "dramatic",
    decorative: "fine-line",
  },
  "modern-garden": {
    id: "modern-garden",
    name: "Modern Garden",
    description: "Natural, romantic, fresh. Sage, soft cream, olive, muted blush.",
    tokens: {
      paper: "#F7F5EE", paperDeep: "#EDEAD9", ink: "#2C2E26", muted: "#6F7263",
      champagne: "#B59A75", sage: "#A3A894", dark: "#3E4A35", white: "#FFFFFF", line: "#D8D5C4",
    },
    fonts: { display: serif("Cormorant Garamond"), body: sans, mono },
    buttonStyle: "outline",
    navStyle: "transparent-to-paper",
    sectionBackgrounds: ["paper", "paper-deep", "paper", "paper-deep", "paper", "paper-deep", "paper"],
    imageTreatment: "natural",
    animationPreset: "editorial",
    decorative: "botanical",
  },
  "swiss-minimal": {
    id: "swiss-minimal",
    name: "Swiss Minimal",
    description: "Architectural, precise, contemporary. White, graphite, one accent.",
    tokens: {
      paper: "#FFFFFF", paperDeep: "#F2F0EC", ink: "#2B2B2B", muted: "#8A8580",
      champagne: "#B59A75", sage: "#9AA08E", dark: "#1F1F1F", white: "#FFFFFF", line: "#E2DFD8",
    },
    fonts: { display: serif("Cormorant Garamond"), body: sans, mono },
    buttonStyle: "solid",
    navStyle: "solid",
    sectionBackgrounds: ["paper", "paper-deep", "paper", "paper-deep", "paper", "paper-deep", "paper"],
    imageTreatment: "crisp",
    animationPreset: "minimal",
    decorative: "grid",
  },
  "french-chateau": {
    id: "french-chateau",
    name: "French Chateau",
    description: "Heritage, romance, understated grandeur. Parchment, stone, deep green.",
    tokens: {
      paper: "#F2EBDD", paperDeep: "#E7DCC4", ink: "#2A2A22", muted: "#756E5C",
      champagne: "#A98F5F", sage: "#7A8A6A", dark: "#2F4A38", white: "#FFFFFF", line: "#D3C8AC",
    },
    fonts: { display: serif("Cormorant Garamond"), body: sans, mono },
    buttonStyle: "outline",
    navStyle: "transparent-to-paper",
    sectionBackgrounds: ["paper", "paper-deep", "paper", "dark", "paper", "paper-deep", "paper"],
    imageTreatment: "warm",
    animationPreset: "editorial",
    decorative: "ornamental",
  },
  coastal: {
    id: "coastal",
    name: "Coastal Contemporary",
    description: "Airy, effortless, premium. Sand, sea-glass, ivory, driftwood.",
    tokens: {
      paper: "#FAF7F0", paperDeep: "#EFE7D8", ink: "#2C2E2A", muted: "#7A756A",
      champagne: "#C0A67E", sage: "#8FB5B0", dark: "#33484A", white: "#FFFFFF", line: "#DED5C2",
    },
    fonts: { display: serif("Playfair Display"), body: sans, mono },
    buttonStyle: "outline",
    navStyle: "transparent-to-paper",
    sectionBackgrounds: ["paper", "paper-deep", "paper", "paper-deep", "paper", "paper-deep", "paper"],
    imageTreatment: "airy",
    animationPreset: "editorial",
    decorative: "wave",
  },
  "editorial-romance": {
    id: "editorial-romance",
    name: "Editorial Romance",
    description: "Fashion magazine, intimate, expressive. Cream, ink, muted rose.",
    tokens: {
      paper: "#F7F1E8", paperDeep: "#EFE4D4", ink: "#221F1C", muted: "#7A6E62",
      champagne: "#C99A8E", sage: "#A3A894", dark: "#3B2A20", white: "#FFFFFF", line: "#DCCFB9",
    },
    fonts: { display: serif("Playfair Display"), body: sans, mono },
    buttonStyle: "solid",
    navStyle: "transparent-to-paper",
    sectionBackgrounds: ["paper", "paper-deep", "paper", "dark", "paper", "paper-deep", "paper"],
    imageTreatment: "fashion",
    animationPreset: "dramatic",
    decorative: "fine-line",
  },
  cultural: {
    id: "cultural",
    name: "Modern Cultural Celebration",
    description: "Contemporary, expressive, family-centred. Terracotta and emerald accents.",
    tokens: {
      paper: "#F8F3EA", paperDeep: "#F0E6D2", ink: "#2A2118", muted: "#77695A",
      champagne: "#B65C3A", sage: "#1F4D3A", dark: "#33241A", white: "#FFFFFF", line: "#DFD2B8",
    },
    fonts: { display: serif("Cormorant Garamond"), body: sans, mono },
    buttonStyle: "solid",
    navStyle: "transparent-to-paper",
    sectionBackgrounds: ["paper", "paper-deep", "paper", "dark", "paper", "paper-deep", "paper"],
    imageTreatment: "warm",
    animationPreset: "editorial",
    decorative: "pattern",
  },
  monochrome: {
    id: "monochrome",
    name: "Modern Luxury Monochrome",
    description: "Quiet luxury, minimal, polished. Ivory, black, stone, subtle metallic.",
    tokens: {
      paper: "#F7F5F0", paperDeep: "#ECE9E1", ink: "#111111", muted: "#6E6E6E",
      champagne: "#B8A88A", sage: "#9A9A92", dark: "#111111", white: "#FFFFFF", line: "#D8D5CE",
    },
    fonts: { display: serif("Cormorant Garamond"), body: sans, mono },
    buttonStyle: "outline",
    navStyle: "solid",
    sectionBackgrounds: ["paper", "paper-deep", "paper", "dark", "paper", "paper-deep", "paper"],
    imageTreatment: "crisp",
    animationPreset: "minimal",
    decorative: "none",
  },
};

function themeVars(t: Theme): Record<string, string> {
  return {
    "--paper": t.tokens.paper,
    "--paper-deep": t.tokens.paperDeep,
    "--ink": t.tokens.ink,
    "--muted": t.tokens.muted,
    "--champagne": t.tokens.champagne,
    "--sage": t.tokens.sage,
    "--dark": t.tokens.dark,
    "--white": t.tokens.white,
    "--line": t.tokens.line,
    "--font-display": t.fonts.display,
    "--font-body": t.fonts.body,
    "--font-mono": t.fonts.mono,
  };
}

export const THEME_LIST = Object.values(THEMES).map((t) => ({
  ...t,
  vars: themeVars(t),
}));

export const ACTIVE_THEME_ID: ThemeId = "european-editorial";

export const ACTIVE_THEME = { ...THEMES[ACTIVE_THEME_ID], vars: themeVars(THEMES[ACTIVE_THEME_ID]) };

export function getTheme(id: ThemeId): Theme & { vars: Record<string, string> } {
  const t = THEMES[id];
  return { ...t, vars: themeVars(t) };
}
