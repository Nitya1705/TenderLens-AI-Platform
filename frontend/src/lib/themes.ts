export type ThemeId =
  | "executive-slate"
  | "midnight-command"
  | "civic-emerald"
  | "amber-blueprint";

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  tagline: string;
  isDark: boolean;
  swatches: [string, string, string];
}

export const THEMES: ThemeMeta[] = [
  {
    id: "executive-slate",
    name: "Executive Slate",
    tagline: "Crisp daylight boardroom",
    isDark: false,
    swatches: ["#F8FAFC", "#2563EB", "#0F172A"],
  },
  {
    id: "midnight-command",
    name: "Midnight Command",
    tagline: "Dark AI analyst cockpit",
    isDark: true,
    swatches: ["#090F1D", "#38BDF8", "#818CF8"],
  },
  {
    id: "civic-emerald",
    name: "Civic Emerald",
    tagline: "GovTech & public procurement",
    isDark: false,
    swatches: ["#F2F6F4", "#047857", "#D97706"],
  },
  {
    id: "amber-blueprint",
    name: "Amber Blueprint",
    tagline: "Infrastructure drafting studio",
    isDark: false,
    swatches: ["#FCF9F2", "#B45309", "#1E293B"],
  },
];

const THEME_STORAGE_KEY = "tenderlens_theme";

export function getSavedTheme(): ThemeId {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  if (THEMES.some((t) => t.id === saved)) {
    return saved as ThemeId;
  }
  return "midnight-command";
}

export function applyTheme(themeId: ThemeId): void {
  document.documentElement.setAttribute("data-theme", themeId);
  localStorage.setItem(THEME_STORAGE_KEY, themeId);
}
