/**
 * Runtime theme system. Each theme is a small set of "seed" colours that
 * expands into the full CSS-variable set. Applied by writing the variables
 * inline onto <html>, so switching is instant — no reload, no flash of CSS.
 */

export interface Seed {
  bg: string; // page background
  fg: string; // body text
  primary: string; // brand colour (buttons, links)
  primaryFg: string; // text on primary
  gold: string; // metallic accent
  goldSoft: string; // faint gold wash
  surface: string; // cards / secondary / muted
  border: string;
  mutedFg: string; // secondary text
  card: string; // raised surfaces
  ivory: string; // light tone for inverted (dark) sections
  ink: string; // dark tone for inverted sections (footer/hero)
}

export interface Theme {
  id: string;
  label: string;
  swatch: [string, string, string]; // dropdown preview chips
  light: Seed;
  dark: Seed;
}

function expand(s: Seed): Record<string, string> {
  return {
    "--background": s.bg,
    "--foreground": s.fg,
    "--ivory": s.ivory,
    "--ink": s.ink,
    "--card": s.card,
    "--card-foreground": s.fg,
    "--popover": s.card,
    "--popover-foreground": s.fg,
    "--primary": s.primary,
    "--primary-foreground": s.primaryFg,
    "--secondary": s.surface,
    "--secondary-foreground": s.fg,
    "--muted": s.surface,
    "--muted-foreground": s.mutedFg,
    "--accent": s.gold,
    "--accent-foreground": s.primaryFg,
    "--gold": s.gold,
    "--gold-soft": s.goldSoft,
    "--destructive": "#B91C1C",
    "--destructive-foreground": "#FAF7F2",
    "--border": s.border,
    "--input": s.border,
    "--ring": s.primary,
  };
}

export const THEMES: Theme[] = [
  {
    id: "ivory-maison",
    label: "Ivory Maison",
    swatch: ["#FAF7F2", "#1B4332", "#B8960C"],
    light: {
      bg: "#FAF7F2",
      fg: "#1A1A1A",
      primary: "#1B4332",
      primaryFg: "#FAF7F2",
      gold: "#B8960C",
      goldSoft: "#F5EDD0",
      surface: "#F2EDE4",
      border: "#E5DDD0",
      mutedFg: "#6B6358",
      card: "#FFFFFF",
      ivory: "#FAF7F2",
      ink: "#0A120D",
    },
    dark: {
      bg: "#0A120D",
      fg: "#F0EDE8",
      primary: "#2D6A4F",
      primaryFg: "#F0EDE8",
      gold: "#C9A82A",
      goldSoft: "#1E2410",
      surface: "#162218",
      border: "#1E3025",
      mutedFg: "#8A9E8C",
      card: "#0F1A12",
      ivory: "#F0EDE8",
      ink: "#0A120D",
    },
  },
  {
    id: "royal-maroon",
    label: "Royal Maroon",
    swatch: ["#FBF7F0", "#6B1F2A", "#C19A4B"],
    light: {
      bg: "#FBF7F0",
      fg: "#2A1115",
      primary: "#6B1F2A",
      primaryFg: "#FBF7F0",
      gold: "#C19A4B",
      goldSoft: "#F4E6CC",
      surface: "#F4EBE0",
      border: "#E7D9C8",
      mutedFg: "#7A5C52",
      card: "#FFFFFF",
      ivory: "#FBF7F0",
      ink: "#1E0A0E",
    },
    dark: {
      bg: "#1A0A0E",
      fg: "#F4E9E2",
      primary: "#9C3543",
      primaryFg: "#F4E9E2",
      gold: "#D4B05E",
      goldSoft: "#2A1410",
      surface: "#241015",
      border: "#33191F",
      mutedFg: "#B08A82",
      card: "#1F0D11",
      ivory: "#F4E9E2",
      ink: "#1A0A0E",
    },
  },
  {
    id: "midnight-gold",
    label: "Midnight & Gold",
    swatch: ["#0A0A0A", "#D4AF37", "#141414"],
    light: {
      bg: "#0A0A0A",
      fg: "#F7F5F2",
      primary: "#D4AF37",
      primaryFg: "#0A0A0A",
      gold: "#D4AF37",
      goldSoft: "#2A2310",
      surface: "#141414",
      border: "#2A2A2A",
      mutedFg: "#8C8C84",
      card: "#111111",
      ivory: "#F7F5F2",
      ink: "#0A0A0A",
    },
    dark: {
      bg: "#0A0A0A",
      fg: "#F7F5F2",
      primary: "#D4AF37",
      primaryFg: "#0A0A0A",
      gold: "#D4AF37",
      goldSoft: "#2A2310",
      surface: "#141414",
      border: "#2A2A2A",
      mutedFg: "#8C8C84",
      card: "#111111",
      ivory: "#F7F5F2",
      ink: "#0A0A0A",
    },
  },
  {
    id: "blush-rose",
    label: "Blush & Rose Gold",
    swatch: ["#FDF6F3", "#9C5B6B", "#B76E79"],
    light: {
      bg: "#FDF6F3",
      fg: "#2C1A1C",
      primary: "#9C5B6B",
      primaryFg: "#FDF6F3",
      gold: "#B76E79",
      goldSoft: "#F6E4E0",
      surface: "#F8E9E6",
      border: "#EED9D4",
      mutedFg: "#86686C",
      card: "#FFFFFF",
      ivory: "#FDF6F3",
      ink: "#23121A",
    },
    dark: {
      bg: "#1E1216",
      fg: "#F4E6E5",
      primary: "#C77E8E",
      primaryFg: "#1E1216",
      gold: "#D08A95",
      goldSoft: "#2A1820",
      surface: "#281A1E",
      border: "#382429",
      mutedFg: "#B58F94",
      card: "#23151A",
      ivory: "#F4E6E5",
      ink: "#1E1216",
    },
  },
  {
    id: "sapphire-platinum",
    label: "Sapphire & Platinum",
    swatch: ["#F6F8FB", "#1A3A6B", "#8A94A6"],
    light: {
      bg: "#F6F8FB",
      fg: "#11203A",
      primary: "#1A3A6B",
      primaryFg: "#F6F8FB",
      gold: "#8A94A6",
      goldSoft: "#E3EAF3",
      surface: "#EAF0F7",
      border: "#D6E0EC",
      mutedFg: "#5C6B82",
      card: "#FFFFFF",
      ivory: "#F6F8FB",
      ink: "#0C162A",
    },
    dark: {
      bg: "#0B1424",
      fg: "#E8EEF8",
      primary: "#3D6BAE",
      primaryFg: "#0B1424",
      gold: "#A6B2C6",
      goldSoft: "#14233D",
      surface: "#13203A",
      border: "#1E2F4F",
      mutedFg: "#8294B0",
      card: "#0F1B30",
      ivory: "#E8EEF8",
      ink: "#0B1424",
    },
  },
  {
    id: "saffron-ivory",
    label: "Saffron & Ivory",
    swatch: ["#FBF6EC", "#B5532A", "#CB9A3E"],
    light: {
      bg: "#FBF6EC",
      fg: "#2E1B10",
      primary: "#B5532A",
      primaryFg: "#FBF6EC",
      gold: "#CB9A3E",
      goldSoft: "#F5E6CC",
      surface: "#F3E8D6",
      border: "#E8D8BF",
      mutedFg: "#7A5C44",
      card: "#FFFFFF",
      ivory: "#FBF6EC",
      ink: "#22130A",
    },
    dark: {
      bg: "#1C120A",
      fg: "#F4E8D8",
      primary: "#D2693B",
      primaryFg: "#1C120A",
      gold: "#DBAA52",
      goldSoft: "#2A1C0E",
      surface: "#261A0F",
      border: "#352513",
      mutedFg: "#B59477",
      card: "#21160C",
      ivory: "#F4E8D8",
      ink: "#1C120A",
    },
  },
  {
    id: "plum-champagne",
    label: "Plum & Champagne",
    swatch: ["#FAF8F4", "#4A2A4D", "#C9A66B"],
    light: {
      bg: "#FAF8F4",
      fg: "#241226",
      primary: "#4A2A4D",
      primaryFg: "#FAF8F4",
      gold: "#C9A66B",
      goldSoft: "#F0E6D6",
      surface: "#F0E9EE",
      border: "#E3D7E0",
      mutedFg: "#6E5C70",
      card: "#FFFFFF",
      ivory: "#FAF8F4",
      ink: "#190C1B",
    },
    dark: {
      bg: "#170B19",
      fg: "#EFE6F0",
      primary: "#7A4E7E",
      primaryFg: "#EFE6F0",
      gold: "#D4B582",
      goldSoft: "#241229",
      surface: "#201024",
      border: "#2E1A33",
      mutedFg: "#A78FA9",
      card: "#1B0D1F",
      ivory: "#EFE6F0",
      ink: "#170B19",
    },
  },
];

export const DEFAULT_THEME = "ivory-maison";

/** Write a theme's variables inline onto <html>. */
export function applyTheme(themeId: string, dark: boolean) {
  const theme = THEMES.find((t) => t.id === themeId) ?? THEMES[0];
  const tokens = expand(dark ? theme.dark : theme.light);
  const root = document.documentElement;
  for (const [k, v] of Object.entries(tokens)) root.style.setProperty(k, v);
}
