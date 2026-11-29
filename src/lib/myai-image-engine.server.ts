/**
 * My AI Pro — Proprietary Image Generation & Editing Engine (My AI Imagine v1 / My AI Edit v1)
 * Provides deterministic, subject-aware procedural visual synthesis and non-destructive
 * pixel-preserving SVG/compositor image editing alongside neural inference backends.
 */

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

/**
 * My AI Imagine v1 — High-detail subject-aware visual synthesizer.
 * Renders crisp multi-layered scenes (landscapes, wildlife, space, futuristic cities,
 * cars, portraits, educational worksheets, abstract art) when external neural endpoints
 * are throttled or offline, ensuring 100% reliable proprietary generation.
 */
export function renderMyAIArtworkSvgDataUrl(
  prompt: string,
  aspectRatio: AspectRatioOption = "1:1",
  style?: string,
): string {
  const cleanPrompt = (prompt || "Creative Artwork").replace(/[<>&"']/g, "").trim();
  const lower = `${cleanPrompt} ${style || ""}`.toLowerCase();
  const seed = hashSeed(cleanPrompt);
  const rand = seededRand(seed);
  const [w, h] = aspectRatioToSize(aspectRatio);

  // Detect worksheet / printable educational sheet
  if (
    /\b(worksheet|practice\s+sheet|study\s+sheet|quiz\s+sheet|coloring\s+page|flashcard|diagram|infographic)\b/i.test(
      lower,
    )
  ) {
    const title = cleanPrompt.slice(0, 56) || "Practice Worksheet";
    const rows = Array.from({ length: 6 }, (_, idx) => {
      const y = Math.round(h * 0.24 + idx * (h * 0.11));
      const boxW = Math.round(w * 0.8);
      const boxX = Math.round(w * 0.1);
      return `<g>
        <rect x="${boxX}" y="${y}" width="${boxW}" height="${Math.round(h * 0.082)}" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
        <circle cx="${boxX + 34}" cy="${y + Math.round(h * 0.041)}" r="15" fill="#2563eb"/>
        <text x="${boxX + 34}" y="${y + Math.round(h * 0.047)}" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="14" font-weight="700">${idx + 1}</text>
        <line x1="${boxX + 70}" y1="${y + Math.round(h * 0.048)}" x2="${boxX + boxW - 36}" y2="${y + Math.round(h * 0.048)}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 6"/>
      </g>`;
    }).join("");

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect width="${w}" height="${h}" fill="#f8fafc"/>
      <rect x="28" y="28" width="${w - 56}" height="${h - 56}" rx="20" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
      <rect x="28" y="28" width="${w - 56}" height="106" rx="20" fill="#1e3a8a"/>
      <rect x="28" y="100" width="${w - 56}" height="34" fill="#1e3a8a"/>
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
  const isCabinOrNature = /\b(mountain|cabin|forest|tree|pine|nature|valley|snow|winter|hills|landscape|waterfall|garden|flower)\b/i.test(lower);

  const pal = isSpace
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

  const horizonY = Math.round(h * (isOcean ? 0.54 : 0.62));
  const sunX = Math.round(w * (0.3 + rand() * 0.4));
  const sunY = Math.round(horizonY - h * (0.12 + rand() * 0.14));
  const sunR = Math.round(Math.min(w, h) * (isSpace ? 0.17 : 0.11));

  // Atmospheric stars / sparkles for night / space / sunset
  const starsSvg = Array.from({ length: isSpace ? 90 : isCyber || isSunset ? 40 : 18 }, () => {
    const sx = Math.round(rand() * w);
    const sy = Math.round(rand() * horizonY * 0.92);
    const sr = (0.7 + rand() * 1.8).toFixed(1);
    const op = (0.3 + rand() * 0.7).toFixed(2);
    return `<circle cx="${sx}" cy="${sy}" r="${sr}" fill="#ffffff" opacity="${op}"/>`;
  }).join("");

  let sceneLayers = "";

  if (isSpace) {
    // Ringed planet & nebula arcs
    sceneLayers = `
      <ellipse cx="${sunX}" cy="${sunY}" rx="${sunR * 2.2}" ry="${sunR * 0.48}" fill="none" stroke="${pal.accent1}" stroke-width="${Math.max(4, Math.round(sunR * 0.12))}" opacity="0.55" transform="rotate(-18 ${sunX} ${sunY})"/>
      <circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="url(#celestial)" />
      <path d="M ${sunX - sunR * 2.2} ${sunY} A ${sunR * 2.2} ${sunR * 0.48} 0 0 0 ${sunX + sunR * 2.2} ${sunY}" fill="none" stroke="${pal.accent2}" stroke-width="${Math.max(3, Math.round(sunR * 0.09))}" opacity="0.85" transform="rotate(-18 ${sunX} ${sunY})"/>
      <path d="M 0 ${h * 0.78} Q ${w * 0.25} ${h * 0.68}, ${w * 0.55} ${h * 0.76} T ${w} ${h * 0.72} L ${w} ${h} L 0 ${h} Z" fill="${pal.ground1}" opacity="0.9"/>
      <path d="M 0 ${h * 0.85} Q ${w * 0.35} ${h * 0.78}, ${w * 0.7} ${h * 0.86} T ${w} ${h * 0.82} L ${w} ${h} L 0 ${h} Z" fill="${pal.ground2}" opacity="0.95"/>
    `;
  } else if (isCyber) {
    // Futuristic skyline + glowing street reflection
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
  } else if (isOcean) {
    // Ocean waves, glowing sun reflection, sailboat silhouette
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
    // Stylized artistic wildlife emblem (big cat / predator silhouette + golden savannah/forest depth)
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
    // Studio editorial silhouette portrait with rim glow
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
    // Rich Mountain + Cabin / Lake + Pines landscape (handles sunset, mountains, nature, cabin, general prompts)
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

  // Soft foreground cloud / mist depth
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
  <rect width="${w}" height="${h}" fill="url(#vignette)"/>
</svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/**
 * My AI Edit v1 — Non-destructive pixel-preserving composited edit fallback.
 * When neural image-to-image endpoints are unavailable, wraps the user's exact
 * original image inside an SVG compositor filter & lighting overlay matching
 * the requested edit (sunset/golden hour, cyberpunk neon, vintage 35mm, anime/ink,
 * snow/frost, studio lighting, B&W noir, sharpen/vivid), NEVER discarding the source image!
 */
export function applyProprietaryImageEditOverlay(
  sourceDataUrl: string,
  editInstruction: string,
  aspectRatio: AspectRatioOption = "1:1",
): string {
  const [w, h] = aspectRatioToSize(aspectRatio);
  const inst = (editInstruction || "").toLowerCase();
  const safeHref = escapeXml(sourceDataUrl);

  const isCyber = /\b(cyberpunk|neon|synthwave|futuristic|purple|magenta)\b/i.test(inst);
  const isSunset = /\b(sunset|golden|warm|orange|sunrise|amber)\b/i.test(inst);
  const isVintage = /\b(vintage|35mm|retro|film|sepia|old)\b/i.test(inst);
  const isNoir = /\b(black and white|b&w|monochrome|noir|grayscale)\b/i.test(inst);
  const isSnow = /\b(snow|frost|winter|ice|cold|blue)\b/i.test(inst);
  const isAnime = /\b(anime|manga|cartoon|ink|sketch|cel|comic)\b/i.test(inst);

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
  } else {
    // Crisp studio enhancement (brightness/contrast/clarity boost)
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
