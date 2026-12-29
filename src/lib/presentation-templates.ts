/**
 * Combinatorial Presentation Template Engine for MyGen.
 * Combines 4 orthogonal design axes:
 *   25 curated palettes × 10 typography pairings × 8 background motifs × 6 deck cadences
 *   = 12,000 distinct, WCAG-AA legible presentation templates.
 *
 * Every template resolves deterministically from its ID across web preview,
 * live HTML publishing, chat cards, and native .pptx export.
 */

export type TemplateCategory =
  | "all"
  | "executive"
  | "pitch"
  | "tech"
  | "education"
  | "creative"
  | "minimal"
  | "finance";

export interface TemplatePalette {
  id: string;
  name: string;
  category: Exclude<TemplateCategory, "all">;
  isLight: boolean;
  bg1: string;
  bg2: string;
  bg3: string;
  fg: string;
  mutedFg: string;
  accent: string;
  accent2: string;
  cardBg: string;
  surfaceBg: string;
  border: string;
  pptBg: string;
  pptCardBg: string;
  pptFg: string;
  pptMuted: string;
  pptAccent: string;
  pptAccent2: string;
  pptFontColorOnAccent: string;
}

export interface TemplateTypography {
  id: string;
  name: string;
  headingClass: string;
  bodyClass: string;
  headingCss: string;
  bodyCss: string;
  pptHeadingFont: string;
  pptBodyFont: string;
  tracking: string;
}

export interface TemplateMotif {
  id: string;
  name: string;
  description: string;
}

export interface TemplateCadence {
  id: string;
  name: string;
  description: string;
  preferredSequence: Array<
    "hero" | "split" | "cards" | "stats" | "comparison" | "timeline" | "quote" | "standard"
  >;
}

export interface PresentationTemplateSpec {
  id: string;
  name: string;
  category: Exclude<TemplateCategory, "all">;
  palette: TemplatePalette;
  typography: TemplateTypography;
  motif: TemplateMotif;
  cadence: TemplateCadence;
  bgCss: string;
  isLight: boolean;
}

export const TEMPLATE_PALETTES: TemplatePalette[] = [
  {
    id: "midnight",
    name: "Midnight Sapphire",
    category: "executive",
    isLight: false,
    bg1: "#070e20",
    bg2: "#0c1938",
    bg3: "#132957",
    fg: "#f8fafc",
    mutedFg: "#cbd5e1",
    accent: "#38bdf8",
    accent2: "#818cf8",
    cardBg: "rgba(12, 25, 56, 0.84)",
    surfaceBg: "rgba(56, 189, 248, 0.14)",
    border: "rgba(148, 163, 184, 0.24)",
    pptBg: "070E20",
    pptCardBg: "0F1F42",
    pptFg: "F8FAFC",
    pptMuted: "CBD5E1",
    pptAccent: "38BDF8",
    pptAccent2: "818CF8",
    pptFontColorOnAccent: "070E20",
  },
  {
    id: "ivory",
    name: "Consulting Ivory",
    category: "executive",
    isLight: true,
    bg1: "#faf8f4",
    bg2: "#f3efe7",
    bg3: "#eae3d5",
    fg: "#18181b",
    mutedFg: "#52525b",
    accent: "#0f766e",
    accent2: "#0284c7",
    cardBg: "rgba(255, 255, 255, 0.92)",
    surfaceBg: "rgba(15, 118, 110, 0.09)",
    border: "rgba(24, 24, 27, 0.14)",
    pptBg: "FAF8F4",
    pptCardBg: "FFFFFF",
    pptFg: "18181B",
    pptMuted: "52525B",
    pptAccent: "0F766E",
    pptAccent2: "0284C7",
    pptFontColorOnAccent: "FFFFFF",
  },
  {
    id: "charcoal",
    name: "Boardroom Charcoal",
    category: "executive",
    isLight: false,
    bg1: "#0f1115",
    bg2: "#171b22",
    bg3: "#202631",
    fg: "#f4f4f5",
    mutedFg: "#a1a1aa",
    accent: "#60a5fa",
    accent2: "#38bdf8",
    cardBg: "rgba(24, 28, 36, 0.88)",
    surfaceBg: "rgba(96, 165, 250, 0.12)",
    border: "rgba(255, 255, 255, 0.12)",
    pptBg: "0F1115",
    pptCardBg: "181C24",
    pptFg: "F4F4F5",
    pptMuted: "A1A1AA",
    pptAccent: "60A5FA",
    pptAccent2: "38BDF8",
    pptFontColorOnAccent: "0F1115",
  },
  {
    id: "paper",
    name: "Swiss Paper",
    category: "minimal",
    isLight: true,
    bg1: "#ffffff",
    bg2: "#f8fafc",
    bg3: "#f1f5f9",
    fg: "#0f172a",
    mutedFg: "#475569",
    accent: "#2563eb",
    accent2: "#0ea5e9",
    cardBg: "rgba(255, 255, 255, 0.96)",
    surfaceBg: "rgba(37, 99, 235, 0.08)",
    border: "rgba(15, 23, 42, 0.12)",
    pptBg: "FFFFFF",
    pptCardBg: "F1F5F9",
    pptFg: "0F172A",
    pptMuted: "475569",
    pptAccent: "2563EB",
    pptAccent2: "0EA5E9",
    pptFontColorOnAccent: "FFFFFF",
  },
  {
    id: "emerald",
    name: "Emerald Biotech",
    category: "education",
    isLight: false,
    bg1: "#04231d",
    bg2: "#06372d",
    bg3: "#0a4c3e",
    fg: "#ecfdf5",
    mutedFg: "#a7f3d0",
    accent: "#34d399",
    accent2: "#2dd4bf",
    cardBg: "rgba(6, 55, 45, 0.84)",
    surfaceBg: "rgba(52, 211, 153, 0.14)",
    border: "rgba(110, 231, 183, 0.24)",
    pptBg: "04231D",
    pptCardBg: "0A4236",
    pptFg: "ECFDF5",
    pptMuted: "A7F3D0",
    pptAccent: "34D399",
    pptAccent2: "2DD4BF",
    pptFontColorOnAccent: "04231D",
  },
  {
    id: "crimson",
    name: "Crimson Capital",
    category: "finance",
    isLight: false,
    bg1: "#160a0d",
    bg2: "#261116",
    bg3: "#381820",
    fg: "#fff1f2",
    mutedFg: "#fecdd3",
    accent: "#fb7185",
    accent2: "#f59e0b",
    cardBg: "rgba(38, 17, 22, 0.86)",
    surfaceBg: "rgba(251, 113, 133, 0.14)",
    border: "rgba(251, 113, 133, 0.25)",
    pptBg: "160A0D",
    pptCardBg: "2A141A",
    pptFg: "FFF1F2",
    pptMuted: "FECDD3",
    pptAccent: "FB7185",
    pptAccent2: "F59E0B",
    pptFontColorOnAccent: "160A0D",
  },
  {
    id: "cobalt",
    name: "Venture Cobalt",
    category: "pitch",
    isLight: false,
    bg1: "#081226",
    bg2: "#0f275c",
    bg3: "#1d4ed8",
    fg: "#f8fafc",
    mutedFg: "#dbeafe",
    accent: "#38bdf8",
    accent2: "#a5b4fc",
    cardBg: "rgba(8, 18, 38, 0.78)",
    surfaceBg: "rgba(56, 189, 248, 0.16)",
    border: "rgba(191, 219, 254, 0.26)",
    pptBg: "081226",
    pptCardBg: "102654",
    pptFg: "F8FAFC",
    pptMuted: "DBEAFE",
    pptAccent: "38BDF8",
    pptAccent2: "A5B4FC",
    pptFontColorOnAccent: "081226",
  },
  {
    id: "slate_amber",
    name: "Executive Amber",
    category: "finance",
    isLight: false,
    bg1: "#111318",
    bg2: "#1b1f27",
    bg3: "#252b36",
    fg: "#f8fafc",
    mutedFg: "#cbd5e1",
    accent: "#f59e0b",
    accent2: "#38bdf8",
    cardBg: "rgba(27, 31, 39, 0.88)",
    surfaceBg: "rgba(245, 158, 11, 0.14)",
    border: "rgba(245, 158, 11, 0.22)",
    pptBg: "111318",
    pptCardBg: "1E232D",
    pptFg: "F8FAFC",
    pptMuted: "CBD5E1",
    pptAccent: "F59E0B",
    pptAccent2: "38BDF8",
    pptFontColorOnAccent: "111318",
  },
  {
    id: "arctic",
    name: "Arctic Minimal",
    category: "minimal",
    isLight: true,
    bg1: "#f0f7fc",
    bg2: "#e6f0f8",
    bg3: "#dbe9f4",
    fg: "#0c2233",
    mutedFg: "#3b556b",
    accent: "#0284c7",
    accent2: "#0d9488",
    cardBg: "rgba(255, 255, 255, 0.9)",
    surfaceBg: "rgba(2, 132, 199, 0.1)",
    border: "rgba(12, 34, 51, 0.12)",
    pptBg: "F0F7FC",
    pptCardBg: "FFFFFF",
    pptFg: "0C2233",
    pptMuted: "3B556B",
    pptAccent: "0284C7",
    pptAccent2: "0D9488",
    pptFontColorOnAccent: "FFFFFF",
  },
  {
    id: "obsidian_cyan",
    name: "Neural Obsidian",
    category: "tech",
    isLight: false,
    bg1: "#07090f",
    bg2: "#0d111a",
    bg3: "#141d2e",
    fg: "#f2f5fa",
    mutedFg: "#93a0b8",
    accent: "#22e3f5",
    accent2: "#3b82f6",
    cardBg: "rgba(19, 25, 38, 0.88)",
    surfaceBg: "rgba(34, 227, 245, 0.12)",
    border: "rgba(40, 51, 74, 0.9)",
    pptBg: "07090F",
    pptCardBg: "131926",
    pptFg: "F2F5FA",
    pptMuted: "93A0B8",
    pptAccent: "22E3F5",
    pptAccent2: "3B82F6",
    pptFontColorOnAccent: "07090F",
  },
  {
    id: "indigo_saas",
    name: "Indigo SaaS",
    category: "tech",
    isLight: false,
    bg1: "#0b0c1e",
    bg2: "#131538",
    bg3: "#1d2057",
    fg: "#eef2ff",
    mutedFg: "#c7d2fe",
    accent: "#818cf8",
    accent2: "#38bdf8",
    cardBg: "rgba(23, 26, 66, 0.84)",
    surfaceBg: "rgba(129, 140, 248, 0.15)",
    border: "rgba(165, 180, 252, 0.25)",
    pptBg: "0B0C1E",
    pptCardBg: "181B45",
    pptFg: "EEF2FF",
    pptMuted: "C7D2FE",
    pptAccent: "818CF8",
    pptAccent2: "38BDF8",
    pptFontColorOnAccent: "0B0C1E",
  },
  {
    id: "forest_light",
    name: "Botanical Studio",
    category: "education",
    isLight: true,
    bg1: "#f4f7f4",
    bg2: "#e8efe8",
    bg3: "#dae6da",
    fg: "#132a1d",
    mutedFg: "#3d5a48",
    accent: "#15803d",
    accent2: "#0f766e",
    cardBg: "rgba(255, 255, 255, 0.9)",
    surfaceBg: "rgba(21, 128, 61, 0.1)",
    border: "rgba(19, 42, 29, 0.13)",
    pptBg: "F4F7F4",
    pptCardBg: "FFFFFF",
    pptFg: "132A1D",
    pptMuted: "3D5A48",
    pptAccent: "15803D",
    pptAccent2: "0F766E",
    pptFontColorOnAccent: "FFFFFF",
  },
  {
    id: "deep_teal",
    name: "Deep Teal",
    category: "tech",
    isLight: false,
    bg1: "#04282b",
    bg2: "#083c40",
    bg3: "#0d5157",
    fg: "#f0fdfa",
    mutedFg: "#99f6e4",
    accent: "#2dd4bf",
    accent2: "#38bdf8",
    cardBg: "rgba(8, 60, 64, 0.84)",
    surfaceBg: "rgba(45, 212, 191, 0.14)",
    border: "rgba(94, 234, 212, 0.25)",
    pptBg: "04282B",
    pptCardBg: "09454A",
    pptFg: "F0FDFA",
    pptMuted: "99F6E4",
    pptAccent: "2DD4BF",
    pptAccent2: "38BDF8",
    pptFontColorOnAccent: "04282B",
  },
  {
    id: "swiss_mono",
    name: "Monochrome Press",
    category: "minimal",
    isLight: true,
    bg1: "#f7f7f5",
    bg2: "#efefec",
    bg3: "#e5e5e0",
    fg: "#111111",
    mutedFg: "#525252",
    accent: "#111111",
    accent2: "#dc2626",
    cardBg: "rgba(255, 255, 255, 0.94)",
    surfaceBg: "rgba(17, 17, 17, 0.06)",
    border: "rgba(17, 17, 17, 0.16)",
    pptBg: "F7F7F5",
    pptCardBg: "FFFFFF",
    pptFg: "111111",
    pptMuted: "525252",
    pptAccent: "111111",
    pptAccent2: "DC2626",
    pptFontColorOnAccent: "FFFFFF",
  },
  {
    id: "solar",
    name: "Keynote Solar",
    category: "pitch",
    isLight: false,
    bg1: "#14100d",
    bg2: "#241913",
    bg3: "#352319",
    fg: "#fffbeb",
    mutedFg: "#fde68a",
    accent: "#f97316",
    accent2: "#facc15",
    cardBg: "rgba(36, 25, 19, 0.86)",
    surfaceBg: "rgba(249, 115, 22, 0.15)",
    border: "rgba(251, 146, 60, 0.28)",
    pptBg: "14100D",
    pptCardBg: "281D16",
    pptFg: "FFFBEB",
    pptMuted: "FDE68A",
    pptAccent: "F97316",
    pptAccent2: "FACC15",
    pptFontColorOnAccent: "14100D",
  },
  {
    id: "royal_plum",
    name: "Editorial Plum",
    category: "creative",
    isLight: false,
    bg1: "#160d24",
    bg2: "#24153d",
    bg3: "#331c57",
    fg: "#faf5ff",
    mutedFg: "#e9d5ff",
    accent: "#c084fc",
    accent2: "#f472b6",
    cardBg: "rgba(36, 21, 61, 0.84)",
    surfaceBg: "rgba(192, 132, 252, 0.15)",
    border: "rgba(216, 180, 254, 0.24)",
    pptBg: "160D24",
    pptCardBg: "271742",
    pptFg: "FAF5FF",
    pptMuted: "E9D5FF",
    pptAccent: "C084FC",
    pptAccent2: "F472B6",
    pptFontColorOnAccent: "160D24",
  },
  {
    id: "sandstone",
    name: "Warm Sandstone",
    category: "creative",
    isLight: true,
    bg1: "#fbf7f2",
    bg2: "#f3eadf",
    bg3: "#e8dac8",
    fg: "#291e16",
    mutedFg: "#6b5545",
    accent: "#b45309",
    accent2: "#0f766e",
    cardBg: "rgba(255, 252, 247, 0.92)",
    surfaceBg: "rgba(180, 83, 9, 0.09)",
    border: "rgba(41, 30, 22, 0.14)",
    pptBg: "FBF7F2",
    pptCardBg: "FFFCF7",
    pptFg: "291E16",
    pptMuted: "6B5545",
    pptAccent: "B45309",
    pptAccent2: "0F766E",
    pptFontColorOnAccent: "FFFFFF",
  },
  {
    id: "carbon_lime",
    name: "Carbon Signal",
    category: "pitch",
    isLight: false,
    bg1: "#0c0f0c",
    bg2: "#141a14",
    bg3: "#1c261c",
    fg: "#f7fee7",
    mutedFg: "#d9f99d",
    accent: "#a3e635",
    accent2: "#22d3ee",
    cardBg: "rgba(20, 26, 20, 0.88)",
    surfaceBg: "rgba(163, 230, 53, 0.13)",
    border: "rgba(163, 230, 53, 0.24)",
    pptBg: "0C0F0C",
    pptCardBg: "161D16",
    pptFg: "F7FEE7",
    pptMuted: "D9F99D",
    pptAccent: "A3E635",
    pptAccent2: "22D3EE",
    pptFontColorOnAccent: "0C0F0C",
  },
  {
    id: "heritage_navy",
    name: "Heritage Navy",
    category: "finance",
    isLight: true,
    bg1: "#f5f7fb",
    bg2: "#e9eef6",
    bg3: "#dce4f0",
    fg: "#0f203c",
    mutedFg: "#415472",
    accent: "#1e40af",
    accent2: "#0d9488",
    cardBg: "rgba(255, 255, 255, 0.94)",
    surfaceBg: "rgba(30, 64, 175, 0.08)",
    border: "rgba(15, 32, 60, 0.14)",
    pptBg: "F5F7FB",
    pptCardBg: "FFFFFF",
    pptFg: "0F203C",
    pptMuted: "415472",
    pptAccent: "1E40AF",
    pptAccent2: "0D9488",
    pptFontColorOnAccent: "FFFFFF",
  },
  {
    id: "titanium",
    name: "Titanium Dark",
    category: "minimal",
    isLight: false,
    bg1: "#121212",
    bg2: "#1b1b1d",
    bg3: "#262629",
    fg: "#fafafa",
    mutedFg: "#a1a1aa",
    accent: "#e4e4e7",
    accent2: "#38bdf8",
    cardBg: "rgba(28, 28, 30, 0.88)",
    surfaceBg: "rgba(255, 255, 255, 0.09)",
    border: "rgba(255, 255, 255, 0.13)",
    pptBg: "121212",
    pptCardBg: "1E1E21",
    pptFg: "FAFAFA",
    pptMuted: "A1A1AA",
    pptAccent: "E4E4E7",
    pptAccent2: "38BDF8",
    pptFontColorOnAccent: "121212",
  },
  {
    id: "ocean_glass",
    name: "Ocean Glass",
    category: "pitch",
    isLight: false,
    bg1: "#061b29",
    bg2: "#0b2e45",
    bg3: "#124263",
    fg: "#f0f9ff",
    mutedFg: "#bae6fd",
    accent: "#0ea5e9",
    accent2: "#2dd4bf",
    cardBg: "rgba(11, 46, 69, 0.82)",
    surfaceBg: "rgba(14, 165, 233, 0.16)",
    border: "rgba(125, 211, 252, 0.26)",
    pptBg: "061B29",
    pptCardBg: "0C354F",
    pptFg: "F0F9FF",
    pptMuted: "BAE6FD",
    pptAccent: "0EA5E9",
    pptAccent2: "2DD4BF",
    pptFontColorOnAccent: "061B29",
  },
  {
    id: "rose_editorial",
    name: "Studio Rose",
    category: "creative",
    isLight: true,
    bg1: "#fcf6f7",
    bg2: "#f7ebed",
    bg3: "#efdde1",
    fg: "#2a1218",
    mutedFg: "#6e424d",
    accent: "#be123c",
    accent2: "#0284c7",
    cardBg: "rgba(255, 255, 255, 0.92)",
    surfaceBg: "rgba(190, 18, 60, 0.08)",
    border: "rgba(42, 18, 24, 0.13)",
    pptBg: "FCF6F7",
    pptCardBg: "FFFFFF",
    pptFg: "2A1218",
    pptMuted: "6E424D",
    pptAccent: "BE123C",
    pptAccent2: "0284C7",
    pptFontColorOnAccent: "FFFFFF",
  },
  {
    id: "academic_blue",
    name: "Academic Slate",
    category: "education",
    isLight: true,
    bg1: "#f8fafc",
    bg2: "#f1f5f9",
    bg3: "#e2e8f0",
    fg: "#0f172a",
    mutedFg: "#475569",
    accent: "#0369a1",
    accent2: "#4f46e5",
    cardBg: "rgba(255, 255, 255, 0.94)",
    surfaceBg: "rgba(3, 105, 161, 0.08)",
    border: "rgba(15, 23, 42, 0.13)",
    pptBg: "F8FAFC",
    pptCardBg: "FFFFFF",
    pptFg: "0F172A",
    pptMuted: "475569",
    pptAccent: "0369A1",
    pptAccent2: "4F46E5",
    pptFontColorOnAccent: "FFFFFF",
  },
  {
    id: "bronze_velvet",
    name: "Bronze Velvet",
    category: "creative",
    isLight: false,
    bg1: "#14110f",
    bg2: "#211b17",
    bg3: "#302620",
    fg: "#fafaf9",
    mutedFg: "#d6d3d1",
    accent: "#d97706",
    accent2: "#fbbf24",
    cardBg: "rgba(33, 27, 23, 0.88)",
    surfaceBg: "rgba(217, 119, 6, 0.14)",
    border: "rgba(217, 119, 6, 0.25)",
    pptBg: "14110F",
    pptCardBg: "251E19",
    pptFg: "FAFAF9",
    pptMuted: "D6D3D1",
    pptAccent: "D97706",
    pptAccent2: "FBBF24",
    pptFontColorOnAccent: "14110F",
  },
  {
    id: "nordic_sky",
    name: "Nordic Sky",
    category: "education",
    isLight: false,
    bg1: "#0f172a",
    bg2: "#16243d",
    bg3: "#1e3457",
    fg: "#f1f5f9",
    mutedFg: "#cbd5e1",
    accent: "#7dd3fc",
    accent2: "#5eead4",
    cardBg: "rgba(22, 36, 61, 0.84)",
    surfaceBg: "rgba(125, 211, 252, 0.13)",
    border: "rgba(148, 163, 184, 0.24)",
    pptBg: "0F172A",
    pptCardBg: "1A2A47",
    pptFg: "F1F5F9",
    pptMuted: "CBD5E1",
    pptAccent: "7DD3FC",
    pptAccent2: "5EEAD4",
    pptFontColorOnAccent: "0F172A",
  },
];

export const TEMPLATE_TYPOGRAPHY: TemplateTypography[] = [
  {
    id: "editorial",
    name: "Editorial Serif",
    headingClass: "font-serif",
    bodyClass: "font-sans",
    headingCss: "Georgia, Cambria, 'Times New Roman', serif",
    bodyCss: "'Inter', system-ui, -apple-system, sans-serif",
    pptHeadingFont: "Georgia",
    pptBodyFont: "Calibri",
    tracking: "-0.02em",
  },
  {
    id: "swiss",
    name: "Swiss Geometric",
    headingClass: "font-sans",
    bodyClass: "font-sans",
    headingCss: "'Inter', 'Helvetica Neue', Arial, sans-serif",
    bodyCss: "'Inter', 'Helvetica Neue', Arial, sans-serif",
    pptHeadingFont: "Arial",
    pptBodyFont: "Arial",
    tracking: "-0.03em",
  },
  {
    id: "executive",
    name: "Executive Crisp",
    headingClass: "font-sans",
    bodyClass: "font-sans",
    headingCss: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
    bodyCss: "'Inter', system-ui, sans-serif",
    pptHeadingFont: "Calibri",
    pptBodyFont: "Calibri",
    tracking: "-0.025em",
  },
  {
    id: "technical",
    name: "Technical Mono",
    headingClass: "font-sans",
    bodyClass: "font-mono",
    headingCss: "'Inter', system-ui, sans-serif",
    bodyCss: "'JetBrains Mono', ui-monospace, monospace",
    pptHeadingFont: "Calibri",
    pptBodyFont: "Consolas",
    tracking: "-0.02em",
  },
  {
    id: "keynote",
    name: "Keynote Bold",
    headingClass: "font-sans",
    bodyClass: "font-sans",
    headingCss: "'Inter', system-ui, -apple-system, sans-serif",
    bodyCss: "'Inter', system-ui, -apple-system, sans-serif",
    pptHeadingFont: "Trebuchet MS",
    pptBodyFont: "Calibri",
    tracking: "-0.035em",
  },
  {
    id: "classic",
    name: "Classic Academic",
    headingClass: "font-serif",
    bodyClass: "font-serif",
    headingCss: "Georgia, 'Times New Roman', serif",
    bodyCss: "Georgia, 'Times New Roman', serif",
    pptHeadingFont: "Georgia",
    pptBodyFont: "Georgia",
    tracking: "-0.015em",
  },
  {
    id: "poster",
    name: "Studio Display",
    headingClass: "font-sans",
    bodyClass: "font-sans",
    headingCss: "'Segoe UI', 'Inter', system-ui, sans-serif",
    bodyCss: "'Inter', system-ui, sans-serif",
    pptHeadingFont: "Segoe UI",
    pptBodyFont: "Segoe UI",
    tracking: "-0.03em",
  },
  {
    id: "consulting",
    name: "Consulting Clean",
    headingClass: "font-serif",
    bodyClass: "font-sans",
    headingCss: "'Palatino Linotype', Georgia, serif",
    bodyCss: "'Inter', system-ui, sans-serif",
    pptHeadingFont: "Palatino Linotype",
    pptBodyFont: "Calibri",
    tracking: "-0.015em",
  },
  {
    id: "humanist",
    name: "Soft Humanist",
    headingClass: "font-sans",
    bodyClass: "font-sans",
    headingCss: "Verdana, 'Inter', sans-serif",
    bodyCss: "'Inter', system-ui, sans-serif",
    pptHeadingFont: "Verdana",
    pptBodyFont: "Calibri",
    tracking: "-0.02em",
  },
  {
    id: "code_brief",
    name: "Engineering Brief",
    headingClass: "font-mono",
    bodyClass: "font-sans",
    headingCss: "'JetBrains Mono', ui-monospace, monospace",
    bodyCss: "'Inter', system-ui, sans-serif",
    pptHeadingFont: "Consolas",
    pptBodyFont: "Calibri",
    tracking: "-0.025em",
  },
];

export const TEMPLATE_MOTIFS: TemplateMotif[] = [
  { id: "mesh", name: "Ambient Mesh", description: "Soft layered radial glow washes" },
  { id: "grid", name: "Architectural Grid", description: "Subtle hairline drafting grid" },
  { id: "clean", name: "Clean Canvas", description: "Pure distraction-free negative space" },
  { id: "diagonal", name: "Diagonal Plane", description: "Sharp angled geometric contrast" },
  { id: "horizon", name: "Horizon Beam", description: "Wide bottom-lit atmospheric band" },
  { id: "frame", name: "Editorial Frame", description: "Precision inset border rule" },
  { id: "sidebar", name: "Accent Spine", description: "Subtle vertical brand rail" },
  { id: "spotlight", name: "Stage Spotlight", description: "Centered keynote illumination" },
];

export const TEMPLATE_CADENCES: TemplateCadence[] = [
  {
    id: "executive_brief",
    name: "Executive Brief",
    description: "Action titles, quantified proof, comparison & roadmap",
    preferredSequence: ["hero", "stats", "comparison", "cards", "timeline", "standard"],
  },
  {
    id: "pitch_arc",
    name: "Investor Pitch",
    description: "Problem, solution pillars, traction, moat & milestones",
    preferredSequence: ["hero", "split", "cards", "stats", "comparison", "timeline"],
  },
  {
    id: "keynote_story",
    name: "Keynote Narrative",
    description: "Bold hero, single big stat, rule-of-three & quote",
    preferredSequence: ["hero", "stats", "cards", "split", "quote", "standard"],
  },
  {
    id: "data_review",
    name: "Data & QBR",
    description: "KPI callouts, benchmarks, side-by-side deltas & plan",
    preferredSequence: ["hero", "stats", "cards", "stats", "comparison", "timeline"],
  },
  {
    id: "learning_guide",
    name: "Concept Mastery",
    description: "Question hook, intuition, mechanisms, example & summary",
    preferredSequence: ["hero", "split", "cards", "quote", "timeline", "standard"],
  },
  {
    id: "visual_showcase",
    name: "Visual Showcase",
    description: "Hero imagery, alternating splits, cards & closing callout",
    preferredSequence: ["hero", "split", "cards", "split", "stats", "quote"],
  },
];

export const TOTAL_TEMPLATE_COUNT =
  TEMPLATE_PALETTES.length *
  TEMPLATE_TYPOGRAPHY.length *
  TEMPLATE_MOTIFS.length *
  TEMPLATE_CADENCES.length;

export function buildBgCss(palette: TemplatePalette): string {
  return `linear-gradient(135deg, ${palette.bg1} 0%, ${palette.bg2} 52%, ${palette.bg3} 100%)`;
}

export function composeTemplate(
  paletteId: string,
  typoId: string,
  motifId: string,
  cadenceId: string,
): PresentationTemplateSpec {
  const palette = TEMPLATE_PALETTES.find((p) => p.id === paletteId) || TEMPLATE_PALETTES[0];
  const typography = TEMPLATE_TYPOGRAPHY.find((t) => t.id === typoId) || TEMPLATE_TYPOGRAPHY[0];
  const motif = TEMPLATE_MOTIFS.find((m) => m.id === motifId) || TEMPLATE_MOTIFS[0];
  const cadence = TEMPLATE_CADENCES.find((c) => c.id === cadenceId) || TEMPLATE_CADENCES[0];

  return {
    id: `tpl_${palette.id}__${typography.id}__${motif.id}__${cadence.id}`,
    name: `${palette.name} · ${typography.name}`,
    category: palette.category,
    palette,
    typography,
    motif,
    cadence,
    bgCss: buildBgCss(palette),
    isLight: palette.isLight,
  };
}

export function getTemplateById(id?: string | null): PresentationTemplateSpec {
  if (!id) return composeTemplate("midnight", "editorial", "mesh", "executive_brief");
  if (id.startsWith("tpl_")) {
    const parts = id.slice(4).split("__");
    if (parts.length === 4) {
      return composeTemplate(parts[0], parts[1], parts[2], parts[3]);
    }
  }
  // Support legacy short IDs ("midnight", "ivory", "paper", etc.)
  const matchPalette = TEMPLATE_PALETTES.find((p) => p.id === id);
  if (matchPalette) {
    return composeTemplate(matchPalette.id, "executive", "mesh", "executive_brief");
  }
  return composeTemplate("midnight", "editorial", "mesh", "executive_brief");
}

export const FEATURED_TEMPLATES: PresentationTemplateSpec[] = [
  composeTemplate("midnight", "executive", "mesh", "executive_brief"),
  composeTemplate("ivory", "consulting", "frame", "executive_brief"),
  composeTemplate("paper", "swiss", "grid", "data_review"),
  composeTemplate("cobalt", "keynote", "spotlight", "pitch_arc"),
  composeTemplate("obsidian_cyan", "technical", "grid", "executive_brief"),
  composeTemplate("emerald", "editorial", "diagonal", "learning_guide"),
  composeTemplate("charcoal", "poster", "sidebar", "pitch_arc"),
  composeTemplate("slate_amber", "executive", "horizon", "data_review"),
  composeTemplate("arctic", "swiss", "clean", "learning_guide"),
  composeTemplate("indigo_saas", "keynote", "mesh", "pitch_arc"),
  composeTemplate("crimson", "consulting", "diagonal", "data_review"),
  composeTemplate("forest_light", "editorial", "frame", "learning_guide"),
  composeTemplate("solar", "keynote", "spotlight", "keynote_story"),
  composeTemplate("royal_plum", "editorial", "mesh", "visual_showcase"),
  composeTemplate("sandstone", "classic", "frame", "keynote_story"),
  composeTemplate("swiss_mono", "swiss", "sidebar", "executive_brief"),
  composeTemplate("carbon_lime", "code_brief", "grid", "pitch_arc"),
  composeTemplate("heritage_navy", "consulting", "sidebar", "data_review"),
  composeTemplate("ocean_glass", "poster", "horizon", "visual_showcase"),
  composeTemplate("titanium", "swiss", "clean", "keynote_story"),
  composeTemplate("rose_editorial", "editorial", "frame", "visual_showcase"),
  composeTemplate("academic_blue", "classic", "grid", "learning_guide"),
  composeTemplate("bronze_velvet", "consulting", "spotlight", "executive_brief"),
  composeTemplate("deep_teal", "technical", "diagonal", "data_review"),
];

export function recommendTemplateForTopic(topic: string): PresentationTemplateSpec {
  const s = (topic || "").toLowerCase();
  if (/\b(pitch|investor|seed|series\s*[abc]|fundraising|startup|vc)\b/.test(s)) {
    return composeTemplate("cobalt", "keynote", "spotlight", "pitch_arc");
  }
  if (/\b(finance|bank|revenue|profit|stock|market|qbr|kpi|budget|tax)\b/.test(s)) {
    return composeTemplate("heritage_navy", "consulting", "sidebar", "data_review");
  }
  if (/\b(ai|software|cloud|api|architecture|code|cyber|developer|data|ml|robotics)\b/.test(s)) {
    return composeTemplate("obsidian_cyan", "technical", "grid", "executive_brief");
  }
  if (/\b(health|bio|climate|energy|nature|sustainab|green|environment|medical)\b/.test(s)) {
    return composeTemplate("emerald", "editorial", "diagonal", "learning_guide");
  }
  if (/\b(school|student|history|science|education|lesson|course|university|physics|biology)\b/.test(s)) {
    return composeTemplate("ivory", "classic", "frame", "learning_guide");
  }
  if (/\b(design|brand|fashion|art|creative|media|film|music|portfolio)\b/.test(s)) {
    return composeTemplate("sandstone", "editorial", "frame", "visual_showcase");
  }
  if (/\b(launch|product|keynote|demo|marketing|brand)\b/.test(s)) {
    return composeTemplate("charcoal", "keynote", "spotlight", "keynote_story");
  }
  return composeTemplate("midnight", "executive", "mesh", "executive_brief");
}

export function searchTemplates(
  query = "",
  category: TemplateCategory = "all",
  limit = 24,
): PresentationTemplateSpec[] {
  const q = query.trim().toLowerCase();
  const matches: PresentationTemplateSpec[] = [];

  // Prefer featured templates first when no narrow search
  const pools: Array<{
    palette: TemplatePalette;
    typo: TemplateTypography;
    motif: TemplateMotif;
    cadence: TemplateCadence;
  }> = [];

  for (const p of TEMPLATE_PALETTES) {
    if (category !== "all" && p.category !== category) continue;
    for (let tIdx = 0; tIdx < TEMPLATE_TYPOGRAPHY.length; tIdx++) {
      const typo = TEMPLATE_TYPOGRAPHY[tIdx];
      const motif = TEMPLATE_MOTIFS[(tIdx + p.name.length) % TEMPLATE_MOTIFS.length];
      const cadence = TEMPLATE_CADENCES[(tIdx + p.id.length) % TEMPLATE_CADENCES.length];
      if (!q) {
        if (tIdx < 2) pools.push({ palette: p, typo, motif, cadence });
      } else {
        const hay = `${p.name} ${p.category} ${typo.name} ${motif.name} ${cadence.name}`.toLowerCase();
        if (hay.includes(q)) {
          pools.push({ palette: p, typo, motif, cadence });
        }
      }
      if (pools.length >= limit * 2) break;
    }
    if (pools.length >= limit * 2) break;
  }

  // If user searches a motif/cadence directly across all palettes
  if (q && pools.length < limit) {
    for (const p of TEMPLATE_PALETTES) {
      if (category !== "all" && p.category !== category) continue;
      for (const typo of TEMPLATE_TYPOGRAPHY) {
        for (const motif of TEMPLATE_MOTIFS) {
          for (const cadence of TEMPLATE_CADENCES) {
            const hay = `${p.name} ${p.category} ${typo.name} ${motif.name} ${cadence.name}`.toLowerCase();
            if (hay.includes(q)) {
              matches.push(composeTemplate(p.id, typo.id, motif.id, cadence.id));
              if (matches.length >= limit) return matches;
            }
          }
        }
      }
    }
  }

  if (!q) {
    const featuredFiltered = FEATURED_TEMPLATES.filter(
      (t) => category === "all" || t.category === category,
    );
    for (const f of featuredFiltered) {
      matches.push(f);
      if (matches.length >= limit) return matches;
    }
  }

  for (const item of pools) {
    const spec = composeTemplate(item.palette.id, item.typo.id, item.motif.id, item.cadence.id);
    if (!matches.some((m) => m.id === spec.id)) {
      matches.push(spec);
    }
    if (matches.length >= limit) break;
  }

  return matches;
}

/** Deterministic integer hash for varied procedural slide artwork */
function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Generates crisp, editorial, palette-matched vector artwork for a slide.
 * Zero embedded text or cheesy placeholder icons — looks like a bespoke keynote graphic.
 */
export function buildThemeArtworkSvg(
  slideTitle: string,
  topic: string,
  template?: PresentationTemplateSpec,
  variant = 0,
  layout = "split",
): string {
  const tpl = template || recommendTemplateForTopic(topic);
  const p = tpl.palette;
  const seed = hashSeed(`${slideTitle}|${topic}|${variant}|${layout}`);
  const styleIdx = (seed + variant) % 4;
  const softStroke = p.isLight ? 0.16 : 0.22;
  const gridOpacity = p.isLight ? 0.08 : 0.1;

  let artworkLayer = "";
  if (styleIdx === 0) {
    // Layered architectural ribbons & elevation curves
    artworkLayer = `
      <path d="M0 390 Q240 210 520 315 T960 215 L960 540 L0 540 Z" fill="${p.accent}" fill-opacity="0.14"/>
      <path d="M0 445 Q310 280 610 385 T960 295 L960 540 L0 540 Z" fill="${p.accent2}" fill-opacity="0.16"/>
      <path d="M0 390 Q240 210 520 315 T960 215" fill="none" stroke="${p.accent}" stroke-width="2.5" stroke-opacity="0.65"/>
      <path d="M0 445 Q310 280 610 385 T960 295" fill="none" stroke="${p.accent2}" stroke-width="1.8" stroke-opacity="0.5"/>
      <g transform="translate(640, 110)">
        <rect x="0" y="0" width="220" height="220" rx="28" fill="url(#cardGrad)" stroke="${p.accent}" stroke-opacity="0.35" stroke-width="1.5" transform="rotate(-12 110 110)"/>
        <rect x="28" y="28" width="164" height="164" rx="20" fill="none" stroke="${p.accent2}" stroke-opacity="0.45" stroke-width="1.5" transform="rotate(8 110 110)"/>
        <circle cx="110" cy="110" r="34" fill="${p.accent}" fill-opacity="0.28"/>
      </g>`;
  } else if (styleIdx === 1) {
    // Clean isometric ascending blocks (great for strategy, stats, growth)
    const bars = [120, 175, 235, 300, 365];
    artworkLayer = `
      <g>
        ${bars
          .map((h, i) => {
            const x = 150 + i * 140;
            const y = 460 - h;
            const col = i % 2 === 0 ? p.accent : p.accent2;
            const op = 0.22 + i * 0.1;
            return `
              <rect x="${x}" y="${y}" width="84" height="${h}" rx="12" fill="${col}" fill-opacity="${op.toFixed(2)}"/>
              <rect x="${x}" y="${y}" width="84" height="10" rx="5" fill="${col}" fill-opacity="0.85"/>
              <line x1="${x + 42}" y1="${y - 26}" x2="${x + 42}" y2="${y - 8}" stroke="${col}" stroke-width="2" stroke-opacity="0.45"/>
              <circle cx="${x + 42}" cy="${y - 30}" r="5" fill="${col}" fill-opacity="0.9"/>`;
          })
          .join("")}
        <path d="M192 ${460 - 150} L332 ${460 - 205} L472 ${460 - 265} L612 ${460 - 330} L752 ${460 - 395}" fill="none" stroke="${p.fg}" stroke-opacity="0.42" stroke-width="2.5" stroke-dasharray="6 6"/>
      </g>`;
  } else if (styleIdx === 2) {
    // Swiss geometric Bauhaus composition
    artworkLayer = `
      <g>
        <rect x="90" y="90" width="320" height="360" rx="20" fill="${p.accent}" fill-opacity="0.16" stroke="${p.accent}" stroke-opacity="${softStroke}"/>
        <circle cx="540" cy="270" r="170" fill="url(#glowA)"/>
        <circle cx="540" cy="270" r="126" fill="none" stroke="${p.accent}" stroke-width="2" stroke-opacity="0.5"/>
        <circle cx="540" cy="270" r="76" fill="none" stroke="${p.accent2}" stroke-width="1.5" stroke-opacity="0.55" stroke-dasharray="10 8"/>
        <path d="M540 144 A126 126 0 0 1 666 270" fill="none" stroke="${p.accent}" stroke-width="6" stroke-linecap="round"/>
        <rect x="690" y="130" width="175" height="125" rx="16" fill="${p.accent2}" fill-opacity="0.22"/>
        <rect x="690" y="285" width="175" height="125" rx="16" fill="none" stroke="${p.accent}" stroke-opacity="0.45" stroke-width="1.5"/>
        <line x1="130" y1="360" x2="365" y2="165" stroke="${p.accent2}" stroke-width="2" stroke-opacity="0.5"/>
      </g>`;
  } else {
    // Connected neural / systems lattice
    const nodes = [
      [190, 320, 14, p.accent],
      [340, 180, 20, p.accent2],
      [500, 310, 28, p.accent],
      [660, 175, 18, p.accent2],
      [790, 305, 22, p.accent],
      [420, 415, 12, p.accent2],
      [610, 405, 16, p.accent],
    ] as const;
    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 2], [2, 6], [6, 4], [1, 3], [5, 6],
    ];
    artworkLayer = `
      <g>
        ${edges
          .map(
            ([a, b]) =>
              `<line x1="${nodes[a][0]}" y1="${nodes[a][1]}" x2="${nodes[b][0]}" y2="${nodes[b][1]}" stroke="${p.accent}" stroke-opacity="0.32" stroke-width="2"/>`,
          )
          .join("")}
        ${nodes
          .map(
            ([x, y, r, c]) =>
              `<circle cx="${x}" cy="${y}" r="${r + 14}" fill="${c}" fill-opacity="0.14"/>
               <circle cx="${x}" cy="${y}" r="${r}" fill="${c}" fill-opacity="0.82"/>
               <circle cx="${x}" cy="${y}" r="${Math.max(4, r * 0.4)}" fill="${p.bg1}" fill-opacity="0.8"/>`,
          )
          .join("")}
      </g>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.bg1}"/>
      <stop offset="52%" stop-color="${p.bg2}"/>
      <stop offset="100%" stop-color="${p.bg3}"/>
    </linearGradient>
    <linearGradient id="cardGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${p.accent2}" stop-opacity="0.06"/>
    </linearGradient>
    <radialGradient id="glowA" cx="72%" cy="34%" r="58%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="${p.isLight ? "0.24" : "0.34"}"/>
      <stop offset="100%" stop-color="${p.accent}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowB" cx="22%" cy="78%" r="52%">
      <stop offset="0%" stop-color="${p.accent2}" stop-opacity="${p.isLight ? "0.18" : "0.28"}"/>
      <stop offset="100%" stop-color="${p.accent2}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="draftGrid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="${p.fg}" stroke-opacity="${gridOpacity}" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="960" height="540" fill="url(#bg)"/>
  <rect width="960" height="540" fill="url(#draftGrid)"/>
  <rect width="960" height="540" fill="url(#glowA)"/>
  <rect width="960" height="540" fill="url(#glowB)"/>
  ${artworkLayer}
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
