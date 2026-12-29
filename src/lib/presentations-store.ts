import { getActiveUserSession } from "@/lib/user-session";

export interface PresentationCollaborator {
  email: string;
  role: "view" | "edit";
  sharedAt: string;
}

export interface PresentationDeckItem {
  id: string;
  title: string;
  topic?: string;
  ownerEmail?: string;
  ownerId?: string;
  sharedWith: PresentationCollaborator[];
  isSharedWithMe?: boolean;
  userRole?: "owner" | "edit" | "view";
  slides: {
    title: string;
    subtitle?: string;
    bullets: string[];
    notes?: string;
    visual_prompt?: string;
    image_url?: string;
    video_url?: string;
    video_prompt?: string;
    imageLayout?: "side" | "banner" | "card";
    image_size?: "small" | "medium" | "large" | "full";
    image_scale?: number;
    image_fit?: "cover" | "contain";
    image_align?: "left" | "center" | "right";
    image_height?: number;
    slide_layout?: "standard" | "hero" | "stats" | "cards" | "timeline" | "comparison" | "quote" | "split";
    stat_number?: string;
    stat_label?: string;
    timeline_steps?: Array<{ label: string; text: string; date?: string }>;
    comparison_columns?: Array<{ title: string; points: string[]; accent?: string }>;
    quote_author?: string;
    quote_role?: string;
  }[];
  slideCount?: number;
  cover?: string | null;
  updated_at: string;
  video_url?: string | null;
  templateId?: string;
  themeId?: string;
  customBgColor?: string;
  customTextColor?: string;
  customAccentColor?: string;
}

export interface PresentationAssetItem {
  id: string;
  url: string;
  name?: string;
  source?: string;
  createdAt: string;
}

export const SAVED_DECKS_STORAGE_KEY = "myaipro_saved_presentations";
export const ASSETS_STORAGE_KEY = "myaipro_presentation_assets";
export const FORWARD_IMAGE_STORAGE_KEY = "myaipro_pending_forwarded_image";

export function loadAllPresentationAssets(): PresentationAssetItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ASSETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePresentationAsset(asset: { url: string; name?: string; source?: string } | string): PresentationAssetItem {
  const url = typeof asset === "string" ? asset : asset.url;
  const name = typeof asset === "string" ? "Uploaded Image" : (asset.name || "Uploaded Image");
  const source = typeof asset === "string" ? "upload" : (asset.source || "upload");
  if (!url) {
    return {
      id: "asset-empty",
      url: "",
      name: "Empty",
      source: "upload",
      createdAt: new Date().toISOString(),
    };
  }
  const list = loadAllPresentationAssets();
  const existing = list.find((a) => a.url === url);
  if (existing) return existing;

  const newItem: PresentationAssetItem = {
    id: `asset-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    url,
    name,
    source,
    createdAt: new Date().toISOString(),
  };

  const updated = [newItem, ...list];
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(ASSETS_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("myaipro_presentation_assets_updated", { detail: updated }));
    } catch {
      // ignore
    }
  }
  return newItem;
}

export function setPendingForwardedImage(url: string, source?: string): void {
  if (typeof window === "undefined") return;
  try {
    const payload = JSON.stringify({ url, source: source || "forward", timestamp: Date.now() });
    localStorage.setItem(FORWARD_IMAGE_STORAGE_KEY, payload);
    window.dispatchEvent(new CustomEvent("myaipro_forwarded_image_ready", { detail: { url, source } }));
  } catch {
    // ignore
  }
}

export function getPendingForwardedImage(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(FORWARD_IMAGE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.url || null;
  } catch {
    return null;
  }
}

export function clearPendingForwardedImage(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(FORWARD_IMAGE_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function getCurrentUserEmail(): string {
  const session = getActiveUserSession();
  if (session?.email) return session.email.toLowerCase();
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("myaipro_user_email");
    if (stored) return stored.toLowerCase();
    const guestId = localStorage.getItem("myaipro_guest_id") || "user";
    return `${guestId}@myaipro.com`;
  }
  return "user@myaipro.com";
}

export function loadAllPresentations(): PresentationDeckItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SAVED_DECKS_STORAGE_KEY);
    if (!raw) return getSampleDecks();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : getSampleDecks();
  } catch {
    return getSampleDecks();
  }
}

export function saveAllPresentations(list: PresentationDeckItem[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SAVED_DECKS_STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent("myaipro_presentations_updated", { detail: list }));
  } catch {
    // ignore
  }
}

export function generateEditorialSlideSvg(title: string, palette: "sapphire" | "emerald" | "indigo" = "sapphire"): string {
  const safe = (title || "Presentation").replace(/[<>&"']/g, "").slice(0, 44);
  const colors =
    palette === "emerald"
      ? { bg1: "#042f2e", bg2: "#064e3b", a1: "#10b981", a2: "#38bdf8" }
      : palette === "indigo"
        ? { bg1: "#090d26", bg2: "#1e1b4b", a1: "#818cf8", a2: "#f472b6" }
        : { bg1: "#070e20", bg2: "#0f224a", a1: "#38bdf8", a2: "#6366f1" };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${colors.bg1}"/>
      <stop offset="100%" stop-color="${colors.bg2}"/>
    </linearGradient>
    <radialGradient id="r1" cx="78%" cy="24%" r="55%">
      <stop offset="0%" stop-color="${colors.a1}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${colors.a1}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="r2" cx="20%" cy="82%" r="50%">
      <stop offset="0%" stop-color="${colors.a2}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${colors.a2}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="960" height="540" fill="url(#g)"/>
  <rect width="960" height="540" fill="url(#r1)"/>
  <rect width="960" height="540" fill="url(#r2)"/>
  <g opacity="0.22" stroke="${colors.a1}" stroke-width="1.2" fill="none">
    <circle cx="720" cy="180" r="140"/>
    <circle cx="720" cy="180" r="95" stroke="${colors.a2}"/>
    <circle cx="720" cy="180" r="52"/>
    <path d="M60 410 Q280 300 480 370 T900 280" stroke-width="2"/>
  </g>
  <rect x="64" y="388" width="96" height="5" rx="2.5" fill="${colors.a1}"/>
  <text x="64" y="438" fill="#ffffff" font-family="system-ui,-apple-system,sans-serif" font-size="28" font-weight="700" opacity="0.92">${safe}</text>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function sharePresentationWithEmail(
  deckId: string,
  email: string,
  role: "view" | "edit" = "view",
): PresentationDeckItem | null {
  const decks = loadAllPresentations();
  const index = decks.findIndex((d) => d.id === deckId);
  if (index === -1) return null;

  const targetDeck = { ...decks[index] };
  const cleanEmail = email.trim().toLowerCase();

  const existingShared = targetDeck.sharedWith ? [...targetDeck.sharedWith] : [];
  const colIndex = existingShared.findIndex((c) => c.email.toLowerCase() === cleanEmail);

  if (colIndex >= 0) {
    existingShared[colIndex] = { ...existingShared[colIndex], role, sharedAt: new Date().toISOString() };
  } else {
    existingShared.push({
      email: cleanEmail,
      role,
      sharedAt: new Date().toISOString(),
    });
  }

  targetDeck.sharedWith = existingShared;
  targetDeck.updated_at = new Date().toISOString();
  decks[index] = targetDeck;
  saveAllPresentations(decks);
  return targetDeck;
}

export function removeCollaboratorFromPresentation(
  deckId: string,
  email: string,
): PresentationDeckItem | null {
  const decks = loadAllPresentations();
  const index = decks.findIndex((d) => d.id === deckId);
  if (index === -1) return null;

  const targetDeck = { ...decks[index] };
  const cleanEmail = email.trim().toLowerCase();
  targetDeck.sharedWith = (targetDeck.sharedWith || []).filter(
    (c) => c.email.toLowerCase() !== cleanEmail,
  );
  targetDeck.updated_at = new Date().toISOString();
  decks[index] = targetDeck;
  saveAllPresentations(decks);
  return targetDeck;
}

function getSampleDecks(): PresentationDeckItem[] {
  const currentEmail = getCurrentUserEmail();
  const year = new Date().getFullYear();
  const aiCover = generateEditorialSlideSvg(`AI Strategy & Roadmap ${year}`, "sapphire");
  const pitchCover = generateEditorialSlideSvg("Investor Pitch Deck", "indigo");
  return [
    {
      id: "deck-ai-strategy-2026",
      title: `AI Strategy & Roadmap ${year}`,
      topic: "Artificial Intelligence Enterprise Transformation",
      ownerEmail: currentEmail,
      sharedWith: [],
      slideCount: 5,
      cover: aiCover,
      updated_at: new Date(Date.now() - 3600000).toISOString(),
      slides: [
        {
          title: `AI Strategy & Enterprise Roadmap ${year}`,
          bullets: [
            "Autonomous Agents & Real-Time Intelligence",
            "Accelerating Workflow Automation & Efficiency",
            "Data Governance, Security, and Scalability",
          ],
          notes: "Welcome everyone to our AI strategic briefing.",
          image_url: aiCover,
        },
        {
          title: "Executive Architecture & Key Drivers",
          bullets: [
            "Modular intelligence routing for analysis, vision, and code",
            "Multi-tenant data isolation and edge delivery",
            "Real-time search grounding & persistent project memory",
          ],
          notes: "Focusing on architectural resilience and system speed.",
        },
      ],
    },
    {
      id: "deck-shared-pitch-deck",
      title: "Shared Investor Pitch Deck",
      topic: "Series A Funding Round & Market Expansion",
      ownerEmail: "partner@collaborator.com",
      sharedWith: [
        { email: currentEmail, role: "edit", sharedAt: new Date(Date.now() - 7200000).toISOString() },
      ],
      isSharedWithMe: true,
      userRole: "edit",
      slideCount: 4,
      cover: pitchCover,
      updated_at: new Date(Date.now() - 7200000).toISOString(),
      slides: [
        {
          title: "Series A Investor Deck — Growth & Vision",
          bullets: [
            "Exponential 340% YoY ARR expansion",
            "Leading competitive moat with proprietary AI workflows",
            "Clear pathway to $10M ARR in next 18 months",
          ],
          notes: "Shared by partner for collaborative review and slide edits.",
          image_url: pitchCover,
        },
      ],
    },
  ];
}
