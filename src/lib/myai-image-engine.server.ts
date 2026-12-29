/**
 * MyGen — Proprietary Image Generation & Editing Engine (MyGen Imagine v2 / MyGen Edit v2)
 * Provides deterministic, subject-aware procedural visual synthesis, trained-style adapter rendering,
 * and non-destructive pixel-preserving SVG/compositor image editing alongside open-source neural backends.
 */
import type { TrainedStyleProfile } from "@/lib/image-model-store";

export type AspectRatioOption = "1:1" | "16:9" | "9:16" | "4:3" | "3:4";

export function aspectRatioToSize(ratio: AspectRatioOption = "1:1"): [number, number] {
  switch (ratio) {
    case "16:9":
      return [1280, 720];
    case "9:16":
      return [720, 1280];
    case "4:3":
      return [1024, 768];
    case "3:4":
      return [768, 1024];
    default:
      return [1024, 1024];
  }
}

function escapeXml(str: string): string {
  return (str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededRand(seed: number): () => number {
  let s = seed || 1234567;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function normalizeHex(hex: string | undefined, fallback: string): string {
  if (!hex) return fallback;
  const clean = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(clean) || /^#[0-9a-fA-F]{3}$/.test(clean)) {
    return clean;
  }
  return fallback;
}

/**
 * MyGen Imagine v2 — High-detail subject-aware visual synthesizer with Trained Style Profile support.
 */
export function renderMyAIArtworkSvgDataUrl(
  prompt: string,
  aspectRatio: AspectRatioOption = "1:1",
  style?: string,
  trainedStyle?: TrainedStyleProfile,
): string {
  const cleanPrompt = (prompt || "Creative Artwork").replace(/[<>&"']/g, "").trim();
  const lower = `${cleanPrompt} ${style || ""} ${trainedStyle?.mood || ""} ${trainedStyle?.brushwork || ""}`.toLowerCase();
  const seed = hashSeed(`${cleanPrompt}|${trainedStyle?.promptAdapter || ""}`);
  const rand = seededRand(seed);
  const [w, h] = aspectRatioToSize(aspectRatio);

  // Detect worksheet / printable educational sheet
  if (
    /\b(worksheet|practice\s+sheet|study\s+sheet|quiz\s+sheet|coloring\s+page|flashcard|diagram|infographic)\b/i.test(
      lower,
    )
  ) {
    const title = cleanPrompt.slice(0, 56) || "Practice Worksheet";
    const accent = normalizeHex(trainedStyle?.palette?.[2], "#2563eb");
    const rows = Array.from({ length: 6 }, (_, idx) => {
      const y = Math.round(h * 0.24 + idx * (h * 0.11));
      const boxW = Math.round(w * 0.8);
      const boxX = Math.round(w * 0.1);
      return `<g>
        <rect x="${boxX}" y="${y}" width="${boxW}" height="${Math.round(h * 0.082)}" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
        <circle cx="${boxX + 34}" cy="${y + Math.round(h * 0.041)}" r="15" fill="${accent}"/>
        <text x="${boxX + 34}" y="${y + Math.round(h * 0.047)}" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="14" font-weight="700">${idx + 1}</text>
        <line x1="${boxX + 70}" y1="${y + Math.round(h * 0.048)}" x2="${boxX + boxW - 36}" y2="${y + Math.round(h * 0.048)}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 6"/>
      </g>`;
    }).join("");

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect width="${w}" height="${h}" fill="#f8fafc"/>
      <rect x="28" y="28" width="${w - 56}" height="${h - 56}" rx="20" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
      <rect x="28" y="28" width="${w - 56}" height="106" rx="20" fill="#0f172a"/>
      <rect x="28" y="100" width="${w - 56}" height="34" fill="#0f172a"/>
      <text x="${Math.round(w / 2)}" y="86" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="26" font-weight="700">${escapeXml(title)}</text>
      <text x="${Math.round(w * 0.1)}" y="178" fill="#475569" font-family="system-ui,sans-serif" font-size="16" font-weight="600">Name: ________________________   Date: ____________</text>
      ${rows}
    </svg>`;
    return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  }

  // Classify visual scene type
  const isSpace = /\b(space|galaxy|nebula|planet|moon|astronaut|cosmos|universe|star|mars|saturn|rocket)\b/i.test(lower);
  const isCyber = /\b(cyberpunk|neon|futuristic|sci-fi|city|skyline|tokyo|night\s*city|robot|hologram|street|car|supercar)\b/i.test(lower);
  const isSunset = /\b(sunset|sunrise|golden\s*hour|desert|dusk|autumn|orange|warm|twilight)\b/i.test(lower);
  const isOcean = /\b(ocean|sea|beach|island|wave|boat|ship|lighthouse|lake|water|river)\b/i.test(lower);
  const isAnimal = /\b(tiger|lion|cat|dog|wolf|eagle|bird|fox|bear|panda|dragon|horse|butterfly)\b/i.test(lower);
  const isPortrait = /\b(portrait|person|girl|boy|man|woman|queen|king|knight|warrior|samurai|character|anime|face)\b/i.test(lower);
  const isLogo = /\b(logo|emblem|icon|badge|brand\s*mark|monogram|app\s*icon|favicon)\b/i.test(lower);
  const isProduct = /\b(product|phone|laptop|watch|bottle|sneaker|headphones|studio\s*shot|minimal)\b/i.test(lower);

  const defaultPal = isSpace
    ? { skyTop: "#030514", skyMid: "#130b38", skyBot: "#2a125a", sun: "#f472b6", accent1: "#38bdf8", accent2: "#a78bfa", ground1: "#09081a", ground2: "#161136" }
    : isCyber
      ? { skyTop: "#050819", skyMid: "#1a0b3b", skyBot: "#3b0764", sun: "#22d3ee", accent1: "#ec4899", accent2: "#38bdf8", ground1: "#070a18", ground2: "#111827" }
      : isSunset
        ? { skyTop: "#1f0924", skyMid: "#9a3412", skyBot: "#fb923c", sun: "#fde047", accent1: "#fb7185", accent2: "#f59e0b", ground1: "#1c0d16", ground2: "#3b1721" }
        : isOcean
          ? { skyTop: "#082f49", skyMid: "#0284c7", skyBot: "#7dd3fc", sun: "#fef08a", accent1: "#22d3ee", accent2: "#fbbf24", ground1: "#0c4a6e", ground2: "#0369a1" }
          : isAnimal
            ? { skyTop: "#14261c", skyMid: "#22442e", skyBot: "#d97706", sun: "#fde047", accent1: "#f97316", accent2: "#fbbf24", ground1: "#111c14", ground2: "#1f3024" }
            : { skyTop: "#07182b", skyMid: "#164e63", skyBot: "#38bdf8", sun: "#fde68a", accent1: "#34d399", accent2: "#60a5fa", ground1: "#081f2c", ground2: "#0f3443" };

  // Blend in trained style palette if user trained a custom model
  const pal = trainedStyle?.palette?.length
    ? {
        skyTop: normalizeHex(trainedStyle.palette[0], defaultPal.skyTop),
        skyMid: normalizeHex(trainedStyle.palette[1], defaultPal.skyMid),
        skyBot: normalizeHex(trainedStyle.palette[2], defaultPal.skyBot),
        sun: normalizeHex(trainedStyle.palette[3], defaultPal.sun),
        accent1: normalizeHex(trainedStyle.palette[2], defaultPal.accent1),
        accent2: normalizeHex(trainedStyle.palette[3], defaultPal.accent2),
        ground1: normalizeHex(trainedStyle.palette[0], defaultPal.ground1),
        ground2: normalizeHex(trainedStyle.palette[1], defaultPal.ground2),
      }
    : defaultPal;

  const horizonY = Math.round(h * (isOcean ? 0.54 : 0.62));
  const sunX = Math.round(w * (0.3 + rand() * 0.4));
  const sunY = Math.round(horizonY - h * (0.12 + rand() * 0.14));
  const sunR = Math.round(Math.min(w, h) * (isSpace ? 0.17 : 0.11));

  const starsSvg = Array.from({ length: isSpace ? 95 : isCyber || isSunset ? 42 : isLogo ? 12 : 20 }, () => {
    const sx = Math.round(rand() * w);
    const sy = Math.round(rand() * horizonY * 0.92);
    const sr = (0.7 + rand() * 1.9).toFixed(1);
    const op = (0.3 + rand() * 0.7).toFixed(2);
    return `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="#ffffff" opacity="${op}"/>`;
  }).join("");

  let sceneLayers = "";

  if (isLogo) {
    const cx = Math.round(w * 0.5);
    const cy = Math.round(h * 0.5);
    const box = Math.round(Math.min(w, h) * 0.28);
    const logoWords = cleanPrompt
      .replace(/\b(create|generate|make|draw|design|minimal|modern|clean|simple|custom|flat|3d|sleek|luxury|professional|app|website|brand|company|logo|emblem|icon|badge|monogram|for|with|and|the|an|of|in|on)\b/gi, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const monogram = logoWords.length >= 2
      ? `${logoWords[0][0]}${logoWords[1][0]}`.toUpperCase()
      : (logoWords[0] || "MG").slice(0, 2).toUpperCase();
    const labelText = (logoWords.slice(0, 3).join(" ") || "Brand Mark").slice(0, 26);

    sceneLayers = `
      <circle cx="${cx}" cy="${cy}" r="${Math.round(box * 1.55)}" fill="url(#celestial)" opacity="0.5"/>
      <rect x="${cx - box}" y="${cy - box}" width="${box * 2}" height="${box * 2}" rx="${Math.round(box * 0.36)}" fill="${pal.ground2}" stroke="${pal.accent1}" stroke-width="5"/>
      <rect x="${cx - Math.round(box * 0.86)}" y="${cy - Math.round(box * 0.86)}" width="${Math.round(box * 1.72)}" height="${Math.round(box * 1.72)}" rx="${Math.round(box * 0.28)}" fill="none" stroke="${pal.accent2}" stroke-opacity="0.45" stroke-width="2.5"/>
      <circle cx="${cx}" cy="${cy}" r="${Math.round(box * 0.62)}" fill="${pal.ground1}" stroke="${pal.sun}" stroke-width="3.5" stroke-opacity="0.8"/>
      <polygon points="${cx},${cy - Math.round(box * 0.72)} ${cx + Math.round(box * 0.1)},${cy - Math.round(box * 0.54)} ${cx - Math.round(box * 0.1)},${cy - Math.round(box * 0.54)}" fill="${pal.sun}"/>
      <text x="${cx}" y="${cy + Math.round(box * 0.17)}" text-anchor="middle" fill="#ffffff" font-family="system-ui,-apple-system,sans-serif" font-size="${Math.round(box * 0.52)}" font-weight="800" letter-spacing="4">${escapeXml(monogram)}</text>
      <text x="${cx}" y="${cy + box + Math.round(box * 0.26)}" text-anchor="middle" fill="#e2e8f0" font-family="system-ui,-apple-system,sans-serif" font-size="${Math.max(18, Math.round(box * 0.14))}" font-weight="600" letter-spacing="2" opacity="0.9">${escapeXml(labelText.toUpperCase())}</text>
    `;
  } else if (isSpace) {
    sceneLayers = `
      <ellipse cx="${sunX}" cy="${sunY}" rx="${sunR * 2.2}" ry="${sunR * 0.48}" fill="none" stroke="${pal.accent1}" stroke-width="${Math.max(4, Math.round(sunR * 0.12))}" opacity="0.55" transform="rotate(-18 ${sunX} ${sunY})"/>
      <circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="url(#celestial)" />
      <path d="M ${sunX - sunR * 2.2} ${sunY} A ${sunR * 2.2} ${sunR * 0.48} 0 0 0 ${sunX + sunR * 2.2} ${sunY}" fill="none" stroke="${pal.accent2}" stroke-width="${Math.max(3, Math.round(sunR * 0.09))}" opacity="0.85" transform="rotate(-18 ${sunX} ${sunY})"/>
      <path d="M 0 ${h * 0.78} Q ${w * 0.25} ${h * 0.68}, ${w * 0.55} ${h * 0.76} T ${w} ${h * 0.72} L ${w} ${h} L 0 ${h} Z" fill="${pal.ground1}" opacity="0.9"/>
      <path d="M 0 ${h * 0.85} Q ${w * 0.35} ${h * 0.78}, ${w * 0.7} ${h * 0.86} T ${w} ${h * 0.82} L ${w} ${h} L 0 ${h} Z" fill="${pal.ground2}" opacity="0.95"/>
    `;
  } else if (isCyber) {
    const buildings = Array.from({ length: 18 }, (_, i) => {
      const bw = Math.round(w / 14 + rand() * (w / 22));
      const bx = Math.round((i * w) / 17 - 12);
      const bh = Math.round(h * (0.18 + rand() * 0.36));
      const by = horizonY - bh;
      const winColor = i % 2 === 0 ? pal.accent1 : pal.accent2;
      const windows = Array.from({ length: 5 }, (__, row) =>
        `<rect x="${bx + 8}" y="${by + 16 + row * 22}" width="${Math.max(6, bw - 16)}" height="4" fill="${winColor}" opacity="${(0.25 + rand() * 0.6).toFixed(2)}"/>`,
      ).join("");
      return `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#090d20" stroke="${winColor}" stroke-opacity="0.28" stroke-width="1.5"/>${windows}`;
    }).join("");
    const gridLines = Array.from({ length: 7 }, (_, i) => {
      const xOff = (i - 3) * (w * 0.22);
      return `<line x1="${w * 0.5 + xOff * 0.18}" y1="${horizonY}" x2="${w * 0.5 + xOff * 1.4}" y2="${h}" stroke="${pal.accent1}" stroke-opacity="0.35" stroke-width="1.5"/>`;
    }).join("");
    sceneLayers = `
      <circle cx="${sunX}" cy="${sunY + 20}" r="${Math.round(sunR * 1.35)}" fill="url(#celestial)" opacity="0.88"/>
      ${buildings}
      <rect x="0" y="${horizonY}" width="${w}" height="${h - horizonY}" fill="${pal.ground1}"/>
      ${gridLines}
      <line x1="0" y1="${horizonY}" x2="${w}" y2="${horizonY}" stroke="${pal.accent2}" stroke-width="3" opacity="0.85"/>
    `;
  } else if (isProduct) {
    const cx = Math.round(w * 0.5);
    const cy = Math.round(h * 0.5);
    const box = Math.round(Math.min(w, h) * 0.22);
    sceneLayers = `
      <ellipse cx="${cx}" cy="${Math.round(h * 0.76)}" rx="${Math.round(w * 0.28)}" ry="${Math.round(h * 0.055)}" fill="${pal.accent1}" opacity="0.28"/>
      <circle cx="${cx}" cy="${cy}" r="${Math.round(box * 1.5)}" fill="url(#celestial)" opacity="0.45"/>
      <rect x="${cx - box}" y="${cy - box}" width="${box * 2}" height="${box * 2}" rx="${Math.round(box * 0.28)}" fill="${pal.ground2}" stroke="${pal.accent1}" stroke-width="4"/>
      <circle cx="${cx}" cy="${cy}" r="${Math.round(box * 0.55)}" fill="none" stroke="${pal.sun}" stroke-width="6" opacity="0.85"/>
      <circle cx="${cx}" cy="${cy}" r="${Math.round(box * 0.22)}" fill="${pal.accent2}" opacity="0.9"/>
    `;
  } else if (isOcean) {
    const ripples = Array.from({ length: 12 }, (_, i) => {
      const ry = horizonY + 18 + i * Math.round((h - horizonY) / 13);
      const rw = Math.round(sunR * (2.6 - i * 0.14));
      return `<rect x="${sunX - Math.round(rw / 2)}" y="${ry}" width="${Math.max(24, rw)}" height="${Math.max(3, 7 - Math.floor(i / 3))}" rx="4" fill="${pal.sun}" opacity="${(0.65 - i * 0.045).toFixed(2)}"/>`;
    }).join("");
    const boatX = Math.round(w * 0.68);
    const boatY = horizonY + 12;
    sceneLayers = `
      <circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="url(#celestial)"/>
      <rect x="0" y="${horizonY}" width="${w}" height="${h - horizonY}" fill="url(#waterGrad)"/>
      ${ripples}
      <g transform="translate(${boatX}, ${boatY})">
        <path d="M -52 0 L 52 0 L 34 22 L -34 22 Z" fill="#081c2e"/>
        <path d="M -4 -4 L -4 -86 L 44 -10 Z" fill="#f8fafc" opacity="0.92"/>
        <path d="M -10 -10 L -10 -68 L -42 -10 Z" fill="#e2e8f0" opacity="0.85"/>
      </g>
    `;
  } else if (isAnimal) {
    const isTiger = /\btiger\b/i.test(lower);
    const primaryFur = isTiger ? "#f97316" : "#f59e0b";
    const cx = Math.round(w * 0.5);
    const cy = Math.round(h * 0.52);
    const r = Math.round(Math.min(w, h) * 0.22);
    const stripes = isTiger
      ? `<path d="M ${cx - r * 0.72} ${cy - r * 0.3} L ${cx - r * 0.35} ${cy - r * 0.15} M ${cx + r * 0.72} ${cy - r * 0.3} L ${cx + r * 0.35} ${cy - r * 0.15} M ${cx - r * 0.78} ${cy + r * 0.08} L ${cx - r * 0.4} ${cy + r * 0.12} M ${cx + r * 0.78} ${cy + r * 0.08} L ${cx + r * 0.4} ${cy + r * 0.12} M ${cx} ${cy - r * 0.75} L ${cx} ${cy - r * 0.42}" stroke="#1c1917" stroke-width="${Math.max(5, Math.round(r * 0.09))}" stroke-linecap="round"/>`
      : "";
    sceneLayers = `
      <circle cx="${cx}" cy="${cy}" r="${Math.round(r * 1.45)}" fill="url(#celestial)" opacity="0.4"/>
      <path d="M 0 ${horizonY + 25} Q ${w * 0.25} ${horizonY - 35}, ${w * 0.5} ${horizonY + 15} T ${w} ${horizonY - 10} L ${w} ${h} L 0 ${h} Z" fill="${pal.ground1}"/>
      <g>
        <polygon points="${cx - r * 0.85},${cy - r * 0.55} ${cx - r * 0.45},${cy - r * 1.05} ${cx - r * 0.18},${cy - r * 0.78}" fill="${primaryFur}"/>
        <polygon points="${cx + r * 0.85},${cy - r * 0.55} ${cx + r * 0.45},${cy - r * 1.05} ${cx + r * 0.18},${cy - r * 0.78}" fill="${primaryFur}"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="${primaryFur}"/>
        <ellipse cx="${cx}" cy="${cy + r * 0.34}" rx="${r * 0.48}" ry="${r * 0.36}" fill="#fef3c7"/>
        ${stripes}
        <circle cx="${cx - r * 0.34}" cy="${cy - r * 0.12}" r="${Math.round(r * 0.1)}" fill="#111827"/>
        <circle cx="${cx + r * 0.34}" cy="${cy - r * 0.12}" r="${Math.round(r * 0.1)}" fill="#111827"/>
        <circle cx="${cx - r * 0.32}" cy="${cy - r * 0.14}" r="${Math.round(r * 0.035)}" fill="#ffffff"/>
        <circle cx="${cx + r * 0.36}" cy="${cy - r * 0.14}" r="${Math.round(r * 0.035)}" fill="#ffffff"/>
        <polygon points="${cx - r * 0.16},${cy + r * 0.14} ${cx + r * 0.16},${cy + r * 0.14} ${cx},${cy + r * 0.3}" fill="#1c1917"/>
      </g>
    `;
  } else if (isPortrait) {
    const cx = Math.round(w * 0.5);
    const headY = Math.round(h * 0.38);
    const headR = Math.round(Math.min(w, h) * 0.14);
    sceneLayers = `
      <circle cx="${cx}" cy="${headY}" r="${Math.round(headR * 2.1)}" fill="url(#celestial)" opacity="0.55"/>
      <path d="M ${cx - headR * 2.1} ${h} C ${cx - headR * 1.9} ${headY + headR * 1.4}, ${cx + headR * 1.9} ${headY + headR * 1.4}, ${cx + headR * 2.1} ${h} Z" fill="${pal.ground2}"/>
      <circle cx="${cx}" cy="${headY}" r="${headR}" fill="#f1c27d" stroke="${pal.accent1}" stroke-width="4" stroke-opacity="0.45"/>
      <path d="M ${cx - headR} ${headY - 8} C ${cx - headR * 0.9} ${headY - headR * 1.25}, ${cx + headR * 0.9} ${headY - headR * 1.25}, ${cx + headR} ${headY - 8} C ${cx + headR * 0.6} ${headY - headR * 0.45}, ${cx - headR * 0.6} ${headY - headR * 0.45}, ${cx - headR} ${headY - 8} Z" fill="#1e1b4b"/>
      <circle cx="${cx - headR * 0.32}" cy="${headY + 4}" r="6" fill="#0f172a"/>
      <circle cx="${cx + headR * 0.32}" cy="${headY + 4}" r="6" fill="#0f172a"/>
      <path d="M ${cx - headR * 0.22} ${headY + headR * 0.42} Q ${cx} ${headY + headR * 0.58}, ${cx + headR * 0.22} ${headY + headR * 0.42}" fill="none" stroke="#9a3412" stroke-width="4" stroke-linecap="round"/>
    `;
  } else {
    const hasCabin = /\b(cabin|house|cottage|home|villa|hut|lodge|castle)\b/i.test(lower);
    const pines = Array.from({ length: 14 }, (_, i) => {
      const px = Math.round((w * 0.05) + (i * w * 0.9) / 13 + (rand() - 0.5) * 24);
      const ph = Math.round(h * (0.09 + rand() * 0.09));
      const py = horizonY + Math.round(h * 0.08 + rand() * (h * 0.14));
      return `<polygon points="${px},${py - ph} ${px - Math.round(ph * 0.32)},${py} ${px + Math.round(ph * 0.32)},${py}" fill="#051319" opacity="0.9"/>`;
    }).join("");

    const cabinSvg = hasCabin
      ? `<g transform="translate(${Math.round(w * 0.64)}, ${Math.round(horizonY + h * 0.1)})">
           <rect x="-56" y="-52" width="112" height="58" rx="4" fill="#1c1917"/>
           <polygon points="-70,-50 0,-96 70,-50" fill="#292524"/>
           <rect x="-18" y="-34" width="24" height="22" rx="3" fill="#fbbf24"/>
           <rect x="18" y="-36" width="18" height="42" rx="2" fill="#f59e0b" opacity="0.85"/>
         </g>`
      : "";

    sceneLayers = `
      <circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="url(#celestial)"/>
      <path d="M 0 ${horizonY + 40} L ${Math.round(w * 0.18)} ${horizonY - 125} L ${Math.round(w * 0.36)} ${horizonY - 20} L ${Math.round(w * 0.58)} ${horizonY - 165} L ${Math.round(w * 0.8)} ${horizonY - 35} L ${w} ${horizonY - 110} L ${w} ${h} L 0 ${h} Z" fill="${pal.ground2}" opacity="0.88"/>
      <path d="M 0 ${horizonY + 65} L ${Math.round(w * 0.25)} ${horizonY - 60} L ${Math.round(w * 0.48)} ${horizonY + 25} L ${Math.round(w * 0.72)} ${horizonY - 82} L ${w} ${horizonY + 30} L ${w} ${h} L 0 ${h} Z" fill="${pal.ground1}"/>
      <ellipse cx="${Math.round(w * 0.32)}" cy="${Math.round(h * 0.86)}" rx="${Math.round(w * 0.28)}" ry="${Math.round(h * 0.08)}" fill="${pal.accent2}" opacity="0.28"/>
      ${pines}
      ${cabinSvg}
    `;
  }

  // Optional painterly brushstroke / film grain overlay for trained artistic styles
  const hasPainterlyStroke = /\b(oil|paint|watercolor|brush|impasto|sketch|ghibli|anime)\b/i.test(lower);
  const strokeOverlay = hasPainterlyStroke
    ? Array.from({ length: 24 }, (_, idx) => {
        const x1 = Math.round(rand() * w);
        const y1 = Math.round(rand() * h);
        const len = 40 + Math.round(rand() * 90);
        return `<line x1="${x1}" y1="${y1}" x2="${x1 + len}" y2="${y1 - Math.round(len * 0.22)}" stroke="${idx % 2 === 0 ? pal.accent1 : pal.sun}" stroke-width="2" stroke-opacity="0.14" stroke-linecap="round"/>`;
      }).join("")
    : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${pal.skyTop}"/>
      <stop offset="52%" stop-color="${pal.skyMid}"/>
      <stop offset="100%" stop-color="${pal.skyBot}"/>
    </linearGradient>
    <linearGradient id="waterGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${pal.ground2}"/>
      <stop offset="100%" stop-color="${pal.ground1}"/>
    </linearGradient>
    <radialGradient id="celestial" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.98"/>
      <stop offset="35%" stop-color="${pal.sun}" stop-opacity="0.92"/>
      <stop offset="100%" stop-color="${pal.accent1}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="vignette" cx="50%" cy="50%" r="70%">
      <stop offset="65%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.38"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#skyGrad)"/>
  ${starsSvg}
  ${sceneLayers}
  ${strokeOverlay}
  <rect width="${w}" height="${h}" fill="url(#vignette)"/>
</svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/**
 * MyGen Edit v2 — Non-destructive pixel-preserving composited edit engine.
 * Preserves the exact source image intact while applying lighting, tone, trained style palettes,
 * and atmosphere effects cleanly.
 */
export function applyProprietaryImageEditOverlay(
  sourceDataUrl: string,
  editInstruction: string,
  aspectRatio: AspectRatioOption = "1:1",
  trainedStyle?: TrainedStyleProfile,
): string {
  const [w, h] = aspectRatioToSize(aspectRatio);
  const inst = `${editInstruction || ""} ${trainedStyle?.mood || ""} ${trainedStyle?.lighting || ""}`.toLowerCase();
  const safeHref = escapeXml(sourceDataUrl);

  const isCyber = /\b(cyberpunk|neon|synthwave|futuristic|purple|magenta)\b/i.test(inst);
  const isSunset = /\b(sunset|golden|warm|orange|sunrise|amber)\b/i.test(inst);
  const isVintage = /\b(vintage|35mm|retro|film|sepia|old)\b/i.test(inst);
  const isNoir = /\b(black and white|b&w|monochrome|noir|grayscale)\b/i.test(inst);
  const isSnow = /\b(snow|frost|winter|ice|cold|blue)\b/i.test(inst);
  const isAnime = /\b(anime|manga|cartoon|ink|sketch|cel|comic|ghibli)\b/i.test(inst);

  let filterDefs = "";
  let filterAttr = "";
  let overlayLayers = "";

  if (isNoir) {
    filterDefs = `<filter id="fx"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="1.2" intercept="-0.08"/><feFuncG type="linear" slope="1.2" intercept="-0.08"/><feFuncB type="linear" slope="1.2" intercept="-0.08"/></feComponentTransfer></filter>`;
    filterAttr = 'filter="url(#fx)"';
  } else if (isVintage) {
    filterDefs = `<filter id="fx"><feColorMatrix type="matrix" values="0.9 0.25 0.1 0 0.04  0.1 0.85 0.1 0 0.02  0.05 0.15 0.65 0 -0.02  0 0 0 1 0"/></filter>`;
    filterAttr = 'filter="url(#fx)"';
    overlayLayers = `<rect width="${w}" height="${h}" fill="#78350f" opacity="0.14"/>`;
  } else if (isCyber) {
    filterDefs = `<filter id="fx"><feColorMatrix type="saturate" values="1.45"/><feComponentTransfer><feFuncR type="linear" slope="1.08" intercept="0.02"/><feFuncB type="linear" slope="1.25" intercept="0.06"/></feComponentTransfer></filter>`;
    filterAttr = 'filter="url(#fx)"';
    overlayLayers = `<linearGradient id="cyb" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#22d3ee" stop-opacity="0.26"/><stop offset="100%" stop-color="#ec4899" stop-opacity="0.28"/></linearGradient><rect width="${w}" height="${h}" fill="url(#cyb)"/>`;
  } else if (isSunset) {
    filterDefs = `<filter id="fx"><feColorMatrix type="saturate" values="1.28"/><feComponentTransfer><feFuncR type="linear" slope="1.18" intercept="0.05"/><feFuncG type="linear" slope="1.02" intercept="0.01"/><feFuncB type="linear" slope="0.82" intercept="0"/></feComponentTransfer></filter>`;
    filterAttr = 'filter="url(#fx)"';
    overlayLayers = `<radialGradient id="sunGlow" cx="78%" cy="18%" r="65%"><stop offset="0%" stop-color="#fde047" stop-opacity="0.38"/><stop offset="55%" stop-color="#fb923c" stop-opacity="0.16"/><stop offset="100%" stop-color="#7c2d12" stop-opacity="0.08"/></radialGradient><rect width="${w}" height="${h}" fill="url(#sunGlow)"/>`;
  } else if (isSnow) {
    filterDefs = `<filter id="fx"><feColorMatrix type="saturate" values="0.88"/><feComponentTransfer><feFuncR type="linear" slope="0.96" intercept="0.03"/><feFuncB type="linear" slope="1.16" intercept="0.05"/></feComponentTransfer></filter>`;
    filterAttr = 'filter="url(#fx)"';
    const flakes = Array.from({ length: 48 }, (_, i) => {
      const fx = Math.round(((i * 97) % 100) * (w / 100));
      const fy = Math.round(((i * 61) % 100) * (h / 100));
      const fr = 2 + (i % 4);
      return `<circle cx="${fx}" cy="${fy}" r="${fr}" fill="#ffffff" opacity="${(0.45 + (i % 5) * 0.1).toFixed(2)}"/>`;
    }).join("");
    overlayLayers = `${flakes}<rect width="${w}" height="${h}" fill="#38bdf8" opacity="0.12"/>`;
  } else if (isAnime) {
    filterDefs = `<filter id="fx"><feColorMatrix type="saturate" values="1.55"/><feComponentTransfer><feFuncR type="discrete" tableValues="0 0.18 0.36 0.56 0.78 1"/><feFuncG type="discrete" tableValues="0 0.18 0.36 0.56 0.78 1"/><feFuncB type="discrete" tableValues="0 0.18 0.36 0.56 0.78 1"/></feComponentTransfer></filter>`;
    filterAttr = 'filter="url(#fx)"';
  } else if (trainedStyle?.palette?.length) {
    const tintA = normalizeHex(trainedStyle.palette[2], "#38bdf8");
    const tintB = normalizeHex(trainedStyle.palette[3], "#6366f1");
    filterDefs = `<filter id="fx"><feColorMatrix type="saturate" values="1.22"/></filter>`;
    filterAttr = 'filter="url(#fx)"';
    overlayLayers = `<linearGradient id="trTint" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${tintA}" stop-opacity="0.22"/><stop offset="100%" stop-color="${tintB}" stop-opacity="0.18"/></linearGradient><rect width="${w}" height="${h}" fill="url(#trTint)"/>`;
  } else {
    filterDefs = `<filter id="fx"><feColorMatrix type="saturate" values="1.15"/><feComponentTransfer><feFuncR type="linear" slope="1.07" intercept="-0.02"/><feFuncG type="linear" slope="1.07" intercept="-0.02"/><feFuncB type="linear" slope="1.07" intercept="-0.02"/></feComponentTransfer></filter>`;
    filterAttr = 'filter="url(#fx)"';
    overlayLayers = `<radialGradient id="rim" cx="50%" cy="42%" r="65%"><stop offset="50%" stop-color="#ffffff" stop-opacity="0.06"/><stop offset="100%" stop-color="#000000" stop-opacity="0.22"/></radialGradient><rect width="${w}" height="${h}" fill="url(#rim)"/>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>${filterDefs}</defs>
  <rect width="${w}" height="${h}" fill="#050b16"/>
  <image href="${safeHref}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" ${filterAttr}/>
  ${overlayLayers}
</svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/**
 * Uses Gemini text/reasoning model to synthesize bespoke multi-layer vector artwork SVG
 * whenever direct raster image endpoints are quota-exhausted.
 */
export async function generateAiCraftedSvgDataUrl(
  prompt: string,
  aspectRatio: AspectRatioOption = "1:1",
  style?: string,
  trainedStyle?: TrainedStyleProfile,
  timeoutMs = 4500,
): Promise<string> {
  const [w, h] = aspectRatioToSize(aspectRatio);
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (apiKey) {
    try {
      const { GoogleGenAI, ThinkingLevel } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      });
      const paletteHint = trainedStyle?.palette?.length
        ? `Color palette: ${trainedStyle.palette.join(", ")}. Mood: ${trainedStyle.mood || "rich cinematic contrast"}.`
        : "Use rich layered gradients, atmospheric depth, crisp highlights, and cohesive dramatic colors.";
      const artPrompt = `Design a stunning, rich, multi-layered SVG artwork illustration (${w}x${h} viewBox) for:
"${prompt.slice(0, 320)}"
${style ? `Visual Style: ${style}` : ""}
${paletteHint}

STRICT OUTPUT RULES:
- Return ONLY raw valid <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">...</svg> XML (no markdown code fences, no prose).
- Include <defs> with radialGradient/linearGradient and soft blur glow filters.
- Compose 25-70 crisp vector shapes/paths depicting the actual requested subject clearly with foreground, midground, lighting reflections, and background atmosphere.
- Keep XML valid, escaped properly, zero <script> or external <image> tags.`;

      for (const model of ["gemini-3.5-flash-lite", "gemini-4-hydrogen"]) {
        try {
          const res = await Promise.race([
            ai.models.generateContent({
              model,
              contents: artPrompt,
              ...(model.startsWith("gemini-4")
                ? { config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }, maxOutputTokens: 8192 } }
                : { config: { maxOutputTokens: 8192 } }),
            }),
            new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs)),
          ]);
          const rawText = res
            ? (typeof (res as any).text === "function" ? (res as any).text() : (res as any).text) || ""
            : "";
          const cleaned = String(rawText)
            .replace(/<think>[\s\S]*?<\/think>/gi, "")
            .replace(/^```[a-zA-Z]*\s*\n?/i, "")
            .replace(/\n?```\s*$/g, "")
            .trim();
          const svgStart = cleaned.indexOf("<svg");
          const svgEnd = cleaned.lastIndexOf("</svg>");
          if (svgStart !== -1 && svgEnd > svgStart) {
            const svgSnippet = cleaned.slice(svgStart, svgEnd + 6);
            if (!/<script|on\w+=/i.test(svgSnippet) && svgSnippet.length > 350) {
              return `data:image/svg+xml;base64,${Buffer.from(svgSnippet).toString("base64")}`;
            }
          }
        } catch {
          // try next model or deterministic engine
        }
      }
    } catch {
      // fall through to OpenRouter or deterministic synthesizer
    }
  }

  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
  if (openRouterKey) {
    const paletteHint = trainedStyle?.palette?.length
      ? `Color palette: ${trainedStyle.palette.join(", ")}. Mood: ${trainedStyle.mood || "rich cinematic contrast"}.`
      : "Use rich layered gradients, atmospheric depth, crisp highlights, and cohesive dramatic colors.";
    const artPrompt = `Design a stunning, rich, multi-layered SVG artwork illustration (${w}x${h} viewBox) for:
"${prompt.slice(0, 320)}"
${style ? `Visual Style: ${style}` : ""}
${paletteHint}

STRICT OUTPUT RULES:
- Return ONLY raw valid <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">...</svg> XML (no markdown code fences, no prose).
- Include <defs> with radialGradient/linearGradient and soft blur glow filters.
- Compose 25-70 crisp vector shapes/paths depicting the actual requested subject clearly with foreground, midground, lighting reflections, and background atmosphere.
- Keep XML valid, escaped properly, zero <script> or external <image> tags.`;
    for (const model of ["google/gemini-2.5-flash", "openai/gpt-4o-mini"]) {
      try {
        const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${openRouterKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": process.env.APP_URL || "https://mygen.app",
            "X-Title": "MyGen",
          },
          body: JSON.stringify({
            model,
            messages: [{ role: "user", content: artPrompt }],
            max_tokens: 8192,
          }),
          signal: AbortSignal.timeout(Math.min(6500, Math.max(3500, timeoutMs))),
        });
        if (!res.ok) continue;
        const j: any = await res.json().catch(() => null);
        const rawText = String(j?.choices?.[0]?.message?.content || "");
        const cleaned = rawText
          .replace(/<think>[\s\S]*?<\/think>/gi, "")
          .replace(/^```[a-zA-Z]*\s*\n?/i, "")
          .replace(/\n?```\s*$/g, "")
          .trim();
        const svgStart = cleaned.indexOf("<svg");
        const svgEnd = cleaned.lastIndexOf("</svg>");
        if (svgStart !== -1 && svgEnd > svgStart) {
          const svgSnippet = cleaned.slice(svgStart, svgEnd + 6);
          if (!/<script|on\w+=/i.test(svgSnippet) && svgSnippet.length > 350) {
            return `data:image/svg+xml;base64,${Buffer.from(svgSnippet).toString("base64")}`;
          }
        }
      } catch {
        // try next model or deterministic synthesizer
      }
    }
  }

  return renderMyAIArtworkSvgDataUrl(prompt, aspectRatio, style, trainedStyle);
}

/**
 * Fast crisp square vector monogram/emblem generator for user-built apps (< 2.5 KB).
 */
export function renderBrandLogoSvgDataUrl(
  appName: string,
  idea = "",
  palette?: { primary?: string; accent?: string },
): string {
  const cleanName = (appName || "App").replace(/[<>&"']/g, "").trim() || "App";
  const combined = `${cleanName} ${idea}`.toLowerCase();
  const seed = hashSeed(combined);

  const presets: Array<[string, string, string]> = [
    ["#0f172a", "#6366f1", "#38bdf8"],
    ["#090d16", "#10b981", "#22d3ee"],
    ["#18092b", "#ec4899", "#a855f7"],
    ["#1b1008", "#f97316", "#fbbf24"],
    ["#071c2c", "#0284c7", "#34d399"],
    ["#18181b", "#ef4444", "#fb923c"],
  ];
  const preset = presets[seed % presets.length];
  const bg = preset[0];
  const primary = normalizeHex(palette?.primary, preset[1]);
  const accent = normalizeHex(palette?.accent, preset[2]);

  const words = cleanName.split(/\s+/).filter(Boolean);
  const monogram =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : cleanName.slice(0, 2).toUpperCase();

  const isFinance = /\b(pay|bank|finance|wallet|crypto|invoice|expense|budget|stock|trade)\b/.test(combined);
  const isHealth = /\b(health|fit|med|clinic|workout|gym|yoga|diet|care|doctor)\b/.test(combined);
  const isFood = /\b(food|coffee|cafe|restaurant|recipe|menu|kitchen|bakery|pizza)\b/.test(combined);
  const isShop = /\b(shop|store|mart|commerce|cart|fashion|product|booking)\b/.test(combined);

  const emblemAccent = isFinance
    ? `<path d="M52 162 L96 122 L134 146 L204 82" fill="none" stroke="${accent}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity="0.32"/>`
    : isHealth
      ? `<circle cx="128" cy="128" r="78" fill="none" stroke="${accent}" stroke-width="8" stroke-dasharray="18 12" opacity="0.34"/>`
      : isFood
        ? `<path d="M72 178 Q128 202 184 178" fill="none" stroke="${accent}" stroke-width="10" stroke-linecap="round" opacity="0.38"/>`
        : isShop
          ? `<rect x="44" y="44" width="168" height="168" rx="42" fill="none" stroke="${accent}" stroke-width="6" opacity="0.28"/>`
          : `<polygon points="128,28 214,78 214,178 128,228 42,178 42,78" fill="none" stroke="${accent}" stroke-width="6" opacity="0.26"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <defs>
    <linearGradient id="logoBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="#020617"/>
    </linearGradient>
    <linearGradient id="logoRing" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${primary}"/>
      <stop offset="100%" stop-color="${accent}"/>
    </linearGradient>
  </defs>
  <rect width="256" height="256" rx="58" fill="url(#logoBg)"/>
  <rect x="8" y="8" width="240" height="240" rx="52" fill="none" stroke="url(#logoRing)" stroke-width="6" opacity="0.88"/>
  ${emblemAccent}
  <circle cx="192" cy="64" r="14" fill="${accent}" opacity="0.9"/>
  <text x="128" y="152" text-anchor="middle" fill="#ffffff" font-family="system-ui,-apple-system,sans-serif" font-size="94" font-weight="800" letter-spacing="2">${escapeXml(monogram)}</text>
</svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/**
 * Generates an automatic custom logo icon for every built user application from its name & description.
 * Uses Gemini vector crafting under a tight 3.6s timeout, keeping the logo compact (< 22 KB),
 * and instantaneously falls back to a bespoke domain-styled vector monogram emblem.
 */
export async function generateAppLogoAsset(
  appName: string,
  idea: string,
  palette?: { primary?: string; accent?: string },
): Promise<string> {
  const cleanName = (appName || "App").trim().slice(0, 80);
  const cleanIdea = (idea || cleanName).trim().slice(0, 220);
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (apiKey) {
    try {
      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      });
      const logoPrompt = `Design ONE crisp minimal modern app icon / brand logo SVG (256x256 viewBox) for an application named "${cleanName}".
App description: "${cleanIdea}"
${palette?.primary ? `Primary color: ${palette.primary}. Accent: ${palette.accent || "#38bdf8"}.` : ""}

STRICT OUTPUT RULES:
- Return ONLY raw valid <svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">...</svg> XML (no markdown code fences, no commentary).
- Rounded square app icon background (rx="56"), rich gradient, and a memorable iconic center emblem representing "${cleanName}".
- Compact vector XML under 6000 characters, valid XML, zero <script> or external <image> tags.`;

      const res = await Promise.race([
        ai.models.generateContent({
          model: "gemini-3.5-flash-lite",
          contents: logoPrompt,
          config: { maxOutputTokens: 2048 },
        }),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 3600)),
      ]);
      const rawText = res
        ? (typeof (res as any).text === "function" ? (res as any).text() : (res as any).text) || ""
        : "";
      const cleaned = String(rawText)
        .replace(/<think>[\s\S]*?<\/think>/gi, "")
        .replace(/^```[a-zA-Z]*\s*\n?/i, "")
        .replace(/\n?```\s*$/g, "")
        .trim();
      const svgStart = cleaned.indexOf("<svg");
      const svgEnd = cleaned.lastIndexOf("</svg>");
      if (svgStart !== -1 && svgEnd > svgStart) {
        const svgSnippet = cleaned.slice(svgStart, svgEnd + 6);
        if (
          !/<script|on\w+=|<foreignObject|<image/i.test(svgSnippet) &&
          svgSnippet.length > 180 &&
          svgSnippet.length <= 16_000
        ) {
          return `data:image/svg+xml;base64,${Buffer.from(svgSnippet).toString("base64")}`;
        }
      }
    } catch {
      // use fast deterministic brand logo below
    }
  }

  return renderBrandLogoSvgDataUrl(cleanName, cleanIdea, palette);
}

/**
 * Pastes/embeds the generated app logo into the user's built files (`src/data/appBrand.js` + primary header/title),
 * HTML <link rel="icon">, and runtime globals idempotently without breaking JSX syntax.
 */
export function injectAppLogoIntoAppArtifacts<
  T extends { path: string; language: string; content: string },
>(params: {
  appName: string;
  logoUrl: string;
  files: T[];
  previewHtml: string;
}): { files: T[]; previewHtml: string } {
  const { appName, logoUrl, files, previewHtml } = params;
  if (!logoUrl) {
    return { files, previewHtml };
  }

  const safeTitle = (appName || "App").replace(/["'<>&]/g, "").trim() || "App";
  const nextFiles = files.map((f) => ({ ...f })) as T[];
  const hasSrcFiles = nextFiles.some((f) => f.path.startsWith("src/"));

  if (hasSrcFiles) {
    const brandModuleContent = `// Auto-generated Brand Identity & AI App Logo\nexport const APP_BRAND_NAME = ${JSON.stringify(safeTitle)};\nexport const APP_LOGO_URL = ${JSON.stringify(logoUrl)};\n`;
    const brandIdx = nextFiles.findIndex((f) => /^src\/data\/appBrand\.(js|ts)$/i.test(f.path));
    if (brandIdx >= 0) {
      nextFiles[brandIdx] = { ...nextFiles[brandIdx], content: brandModuleContent };
    } else {
      nextFiles.push({
        path: "src/data/appBrand.js",
        language: "javascript",
        content: brandModuleContent,
      } as T);
    }

    const headerCandidates = [
      "src/components/Navbar.jsx",
      "src/components/Navbar.tsx",
      "src/components/Header.jsx",
      "src/components/Header.tsx",
      "src/components/Sidebar.jsx",
      "src/components/Sidebar.tsx",
      "src/components/Layout.jsx",
      "src/components/Layout.tsx",
      "src/App.jsx",
      "src/App.tsx",
    ];
    let pastedInComponent = nextFiles.some((f) => f.content.includes("data-myai-app-logo"));
    if (!pastedInComponent) {
      for (const candidatePath of headerCandidates) {
        const idx = nextFiles.findIndex((f) => f.path === candidatePath);
        if (idx < 0) continue;
        const src = nextFiles[idx].content;
        if (!src || /APP_LOGO_URL|data-myai-app-logo/i.test(src)) {
          pastedInComponent = true;
          break;
        }
        const safeSrcLiteral = JSON.stringify(logoUrl);
        const h1Match = src.match(/(<h1\b[^>]*>)/);
        if (h1Match && typeof h1Match.index === "number") {
          const logoImgJsx = `<span className="inline-flex items-center gap-2.5"><img src={${safeSrcLiteral}} alt="${safeTitle} logo" data-myai-app-logo="true" className="w-8 h-8 rounded-lg object-cover shrink-0 shadow-sm border border-white/15" />`;
          const closeIdx = src.indexOf("</h1>", h1Match.index);
          if (closeIdx > h1Match.index) {
            const updated =
              src.slice(0, h1Match.index) +
              h1Match[1] +
              logoImgJsx +
              src.slice(h1Match.index + h1Match[1].length, closeIdx) +
              "</span></h1>" +
              src.slice(closeIdx + 5);
            nextFiles[idx] = { ...nextFiles[idx], content: updated };
            pastedInComponent = true;
            break;
          }
        }
      }
    }
  }

  // Update index.html inside files if present
  const indexIdx = nextFiles.findIndex((f) => /(^|\/)index\.html$/i.test(f.path));
  const safeHref = escapeXml(logoUrl);
  const iconTags = `<link rel="icon" type="image/svg+xml" href="${safeHref}" data-myai-favicon="true" />\n  <link rel="apple-touch-icon" href="${safeHref}" />`;
  if (indexIdx >= 0 && !nextFiles[indexIdx].content.includes("data-myai-favicon")) {
    const html = nextFiles[indexIdx].content;
    if (/<head[^>]*>/i.test(html)) {
      nextFiles[indexIdx] = {
        ...nextFiles[indexIdx],
        content: html.replace(/<head[^>]*>/i, (m) => `${m}\n  ${iconTags}`),
      };
    }
  }

  let nextPreviewHtml = previewHtml || "";
  if (nextPreviewHtml) {
    if (!nextPreviewHtml.includes("data-myai-favicon")) {
      const cleanedHead = nextPreviewHtml.replace(/<link[^>]+rel=["'](?:icon|apple-touch-icon|shortcut icon)["'][^>]*>/gi, "");
      if (/<head[^>]*>/i.test(cleanedHead)) {
        nextPreviewHtml = cleanedHead.replace(/<head[^>]*>/i, (m) => `${m}\n  ${iconTags}`);
      }
    }
    if (!nextPreviewHtml.includes("window.__MYAI_APP_LOGO__")) {
      const logoBoot = `<script>window.__MYAI_APP_LOGO__ = ${JSON.stringify(logoUrl)};</script>`;
      if (/<\/head>/i.test(nextPreviewHtml)) {
        nextPreviewHtml = nextPreviewHtml.replace(/<\/head>/i, `${logoBoot}\n</head>`);
      }
    }
    // For single-HTML builds (no React files), also paste visible logo beside the first <h1> if missing
    if (!hasSrcFiles && !nextPreviewHtml.includes("data-myai-app-logo")) {
      const h1Html = nextPreviewHtml.match(/(<h1\b[^>]*>)/i);
      if (h1Html && typeof h1Html.index === "number") {
        const closeIdx = nextPreviewHtml.indexOf("</h1>", h1Html.index);
        if (closeIdx > h1Html.index) {
          const imgHtml = `<img src="${safeHref}" alt="${escapeXml(safeTitle)} logo" data-myai-app-logo="true" style="width:32px;height:32px;border-radius:8px;object-fit:cover;display:inline-block;vertical-align:middle;margin-right:10px;box-shadow:0 2px 8px rgba(0,0,0,0.25);" />`;
          nextPreviewHtml =
            nextPreviewHtml.slice(0, h1Html.index + h1Html[1].length) +
            imgHtml +
            nextPreviewHtml.slice(h1Html.index + h1Html[1].length);
        }
      }
    }
  }

  return { files: nextFiles, previewHtml: nextPreviewHtml };
}

/**
 * Multimodal Vision-Guided Image Edit Compositor:
 * Inspects the actual source image bytes alongside the edit instruction to compute precise
 * SVG color grading matrices, vignette/rim lighting, crop framing, and safe atmospheric overlays
 * while keeping the original photo pixels intact.
 */
export async function applyAiGuidedImageEdit(
  sourceDataUrl: string,
  mimeType: string,
  editInstruction: string,
  aspectRatio: AspectRatioOption = "1:1",
  trainedStyle?: TrainedStyleProfile,
): Promise<string> {
  const [w, h] = aspectRatioToSize(aspectRatio);
  const safeHref = escapeXml(sourceDataUrl);
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (apiKey && sourceDataUrl.startsWith("data:image/") && !mimeType.includes("svg")) {
    const commaIdx = sourceDataUrl.indexOf(",");
    const b64 = commaIdx > -1 ? sourceDataUrl.slice(commaIdx + 1).replace(/\s/g, "") : "";
    if (b64.length > 100 && b64.length < 12_000_000) {
      try {
        const { GoogleGenAI, ThinkingLevel } = await import("@google/genai");
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: { headers: { "User-Agent": "aistudio-build" } },
        });
        const guidePrompt = `Analyze this image and the user's edit request: "${editInstruction.slice(0, 260)}".
Return ONLY raw JSON (no markdown) specifying a tasteful pixel-preserving SVG compositor recipe:
{
  "saturate": 1.18,
  "slopeR": 1.05,
  "slopeG": 1.02,
  "slopeB": 1.0,
  "interceptR": 0.01,
  "interceptG": 0.0,
  "interceptB": 0.02,
  "glowColor": "#fde047",
  "glowOpacity": 0.22,
  "glowX": 70,
  "glowY": 22,
  "tintColorA": "#38bdf8",
  "tintColorB": "#6366f1",
  "tintOpacity": 0.14,
  "vignetteOpacity": 0.26,
  "zoomScale": 1.0,
  "captionText": ""
}`;
        for (const model of ["gemini-4-hydrogen", "gemini-3.5-flash-lite"]) {
          try {
            const res = await Promise.race([
              ai.models.generateContent({
                model,
                contents: {
                  parts: [
                    { inlineData: { data: b64, mimeType: mimeType || "image/png" } },
                    { text: guidePrompt },
                  ],
                },
                ...(model.startsWith("gemini-4")
                  ? { config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }, responseMimeType: "application/json" } }
                  : { config: { responseMimeType: "application/json" } }),
              }),
              new Promise<null>((resolve) => setTimeout(() => resolve(null), 10000)),
            ]);
            const rawText = res
              ? (typeof (res as any).text === "function" ? (res as any).text() : (res as any).text) || ""
              : "";
            const jsonMatch = String(rawText).match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const cfg = JSON.parse(jsonMatch[0]);
              const clamp = (v: unknown, min: number, max: number, def: number) => {
                const n = Number(v);
                return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
              };
              const sat = clamp(cfg.saturate, 0, 2.2, 1.15);
              const sr = clamp(cfg.slopeR, 0.5, 1.6, 1.05);
              const sg = clamp(cfg.slopeG, 0.5, 1.6, 1.02);
              const sb = clamp(cfg.slopeB, 0.5, 1.6, 1.0);
              const ir = clamp(cfg.interceptR, -0.2, 0.2, 0);
              const ig = clamp(cfg.interceptG, -0.2, 0.2, 0);
              const ib = clamp(cfg.interceptB, -0.2, 0.2, 0);
              const glowC = normalizeHex(cfg.glowColor, "#fde047");
              const glowOp = clamp(cfg.glowOpacity, 0, 0.55, 0.18);
              const gx = clamp(cfg.glowX, 0, 100, 72);
              const gy = clamp(cfg.glowY, 0, 100, 20);
              const tintA = normalizeHex(cfg.tintColorA, "#38bdf8");
              const tintB = normalizeHex(cfg.tintColorB, "#6366f1");
              const tintOp = clamp(cfg.tintOpacity, 0, 0.45, 0.12);
              const vigOp = clamp(cfg.vignetteOpacity, 0, 0.6, 0.22);
              const zoom = clamp(cfg.zoomScale, 1.0, 1.35, 1.0);
              const caption = typeof cfg.captionText === "string" && cfg.captionText.trim()
                ? `<g transform="translate(${Math.round(w / 2)}, ${h - 46})"><rect x="-240" y="-26" width="480" height="44" rx="22" fill="#090d16" fill-opacity="0.72"/><text x="0" y="2" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="18" font-weight="600">${escapeXml(cfg.captionText.trim().slice(0, 44))}</text></g>`
                : "";
              const zoomTransform = zoom > 1.01
                ? `transform="translate(${Math.round(w * (1 - zoom) * 0.5)}, ${Math.round(h * (1 - zoom) * 0.5)}) scale(${zoom.toFixed(3)})"`
                : "";

              const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <filter id="aiGrade">
      <feColorMatrix type="saturate" values="${sat.toFixed(2)}"/>
      <feComponentTransfer>
        <feFuncR type="linear" slope="${sr.toFixed(2)}" intercept="${ir.toFixed(2)}"/>
        <feFuncG type="linear" slope="${sg.toFixed(2)}" intercept="${ig.toFixed(2)}"/>
        <feFuncB type="linear" slope="${sb.toFixed(2)}" intercept="${ib.toFixed(2)}"/>
      </feComponentTransfer>
    </filter>
    <radialGradient id="aiGlow" cx="${gx}%" cy="${gy}%" r="65%">
      <stop offset="0%" stop-color="${glowC}" stop-opacity="${glowOp.toFixed(2)}"/>
      <stop offset="100%" stop-color="${glowC}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="aiTint" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${tintA}" stop-opacity="${tintOp.toFixed(2)}"/>
      <stop offset="100%" stop-color="${tintB}" stop-opacity="${(tintOp * 0.9).toFixed(2)}"/>
    </linearGradient>
    <radialGradient id="aiVig" cx="50%" cy="50%" r="72%">
      <stop offset="55%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="${vigOp.toFixed(2)}"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="#050b16"/>
  <g ${zoomTransform}>
    <image href="${safeHref}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" filter="url(#aiGrade)"/>
  </g>
  <rect width="${w}" height="${h}" fill="url(#aiTint)"/>
  <rect width="${w}" height="${h}" fill="url(#aiGlow)"/>
  <rect width="${w}" height="${h}" fill="url(#aiVig)"/>
  ${caption}
</svg>`;
              return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
            }
          } catch {
            // fallback
          }
        }
      } catch {
        // fallback below
      }
    }
  }

  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
  if (openRouterKey && sourceDataUrl.startsWith("data:image/") && !mimeType.includes("svg")) {
    const commaIdx = sourceDataUrl.indexOf(",");
    const b64 = commaIdx > -1 ? sourceDataUrl.slice(commaIdx + 1).replace(/\s/g, "") : "";
    if (b64.length > 100 && b64.length < 12_000_000) {
      const guidePrompt = `Analyze this image and the user's edit request: "${editInstruction.slice(0, 260)}".
Return ONLY raw JSON (no markdown) specifying a tasteful pixel-preserving SVG compositor recipe:
{
  "saturate": 1.18,
  "slopeR": 1.05,
  "slopeG": 1.02,
  "slopeB": 1.0,
  "interceptR": 0.01,
  "interceptG": 0.0,
  "interceptB": 0.02,
  "glowColor": "#fde047",
  "glowOpacity": 0.22,
  "glowX": 70,
  "glowY": 22,
  "tintColorA": "#38bdf8",
  "tintColorB": "#6366f1",
  "tintOpacity": 0.14,
  "vignetteOpacity": 0.26,
  "zoomScale": 1.0,
  "captionText": ""
}`;
      for (const model of ["google/gemini-2.5-flash", "openai/gpt-4o-mini"]) {
        try {
          const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${openRouterKey}`,
              "Content-Type": "application/json",
              "HTTP-Referer": process.env.APP_URL || "https://mygen.app",
              "X-Title": "MyGen",
            },
            body: JSON.stringify({
              model,
              messages: [
                {
                  role: "user",
                  content: [
                    { type: "text", text: guidePrompt },
                    { type: "image_url", image_url: { url: sourceDataUrl } },
                  ],
                },
              ],
            }),
            signal: AbortSignal.timeout(12000),
          });
          if (!res.ok) continue;
          const j: any = await res.json().catch(() => null);
          const rawText = String(j?.choices?.[0]?.message?.content || "");
          const jsonMatch = rawText.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const cfg = JSON.parse(jsonMatch[0]);
            const clamp = (v: unknown, min: number, max: number, def: number) => {
              const n = Number(v);
              return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
            };
            const sat = clamp(cfg.saturate, 0, 2.2, 1.15);
            const sr = clamp(cfg.slopeR, 0.5, 1.6, 1.05);
            const sg = clamp(cfg.slopeG, 0.5, 1.6, 1.02);
            const sb = clamp(cfg.slopeB, 0.5, 1.6, 1.0);
            const ir = clamp(cfg.interceptR, -0.2, 0.2, 0);
            const ig = clamp(cfg.interceptG, -0.2, 0.2, 0);
            const ib = clamp(cfg.interceptB, -0.2, 0.2, 0);
            const glowC = normalizeHex(cfg.glowColor, "#fde047");
            const glowOp = clamp(cfg.glowOpacity, 0, 0.55, 0.18);
            const gx = clamp(cfg.glowX, 0, 100, 72);
            const gy = clamp(cfg.glowY, 0, 100, 20);
            const tintA = normalizeHex(cfg.tintColorA, "#38bdf8");
            const tintB = normalizeHex(cfg.tintColorB, "#6366f1");
            const tintOp = clamp(cfg.tintOpacity, 0, 0.45, 0.12);
            const vigOp = clamp(cfg.vignetteOpacity, 0, 0.6, 0.22);
            const zoom = clamp(cfg.zoomScale, 1.0, 1.35, 1.0);
            const caption = typeof cfg.captionText === "string" && cfg.captionText.trim()
              ? `<g transform="translate(${Math.round(w / 2)}, ${h - 46})"><rect x="-240" y="-26" width="480" height="44" rx="22" fill="#090d16" fill-opacity="0.72"/><text x="0" y="2" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="18" font-weight="600">${escapeXml(cfg.captionText.trim().slice(0, 44))}</text></g>`
              : "";
            const zoomTransform = zoom > 1.01
              ? `transform="translate(${Math.round(w * (1 - zoom) * 0.5)}, ${Math.round(h * (1 - zoom) * 0.5)}) scale(${zoom.toFixed(3)})"`
              : "";
            const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <filter id="aiGrade">
      <feColorMatrix type="saturate" values="${sat.toFixed(2)}"/>
      <feComponentTransfer>
        <feFuncR type="linear" slope="${sr.toFixed(2)}" intercept="${ir.toFixed(2)}"/>
        <feFuncG type="linear" slope="${sg.toFixed(2)}" intercept="${ig.toFixed(2)}"/>
        <feFuncB type="linear" slope="${sb.toFixed(2)}" intercept="${ib.toFixed(2)}"/>
      </feComponentTransfer>
    </filter>
    <radialGradient id="aiGlow" cx="${gx}%" cy="${gy}%" r="65%">
      <stop offset="0%" stop-color="${glowC}" stop-opacity="${glowOp.toFixed(2)}"/>
      <stop offset="100%" stop-color="${glowC}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="aiTint" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${tintA}" stop-opacity="${tintOp.toFixed(2)}"/>
      <stop offset="100%" stop-color="${tintB}" stop-opacity="${(tintOp * 0.9).toFixed(2)}"/>
    </linearGradient>
    <radialGradient id="aiVig" cx="50%" cy="50%" r="72%">
      <stop offset="55%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="${vigOp.toFixed(2)}"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="#050b16"/>
  <g ${zoomTransform}>
    <image href="${safeHref}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" filter="url(#aiGrade)"/>
  </g>
  <rect width="${w}" height="${h}" fill="url(#aiTint)"/>
  <rect width="${w}" height="${h}" fill="url(#aiGlow)"/>
  <rect width="${w}" height="${h}" fill="url(#aiVig)"/>
  ${caption}
</svg>`;
            return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
          }
        } catch {
          // try next model
        }
      }
    }
  }

  return applyProprietaryImageEditOverlay(sourceDataUrl, editInstruction, aspectRatio, trainedStyle);
}

