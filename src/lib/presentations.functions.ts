import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import crypto from "crypto";
import fs from "node:fs";
import {
  generateImageWithQwen21,
  editImageWithQwen21,
} from "@/lib/ai-providers.server";
import { fetchLiveWebGrounding } from "@/lib/live-search";
import { publishHtmlToRegistry } from "@/lib/published-registry.server";
import {
  PRESENTATION_TRAINING_SYSTEM,
  detectPresentationFramework,
  PRESENTATION_DECK_EDIT_TRAINING,
  IMAGE_TO_PRESENTATION_TRAINING,
} from "@/lib/presentation-training.server";

export type Slide = {
  title: string;
  bullets: string[];
  notes?: string;
  subtitle?: string;
  visual_prompt?: string;
  image_url?: string;
  image_size?: "small" | "medium" | "large" | "full";
  image_scale?: number;
  image_fit?: "cover" | "contain";
  image_align?: "left" | "center" | "right";
  image_height?: number;
  slide_layout?: "standard" | "hero" | "stats" | "cards" | "timeline" | "comparison" | "quote" | "split";
  text_align?: "left" | "center" | "right";
  stat_number?: string;
  stat_label?: string;
  timeline_steps?: Array<{ label: string; text: string; date?: string }>;
  comparison_columns?: Array<{ title: string; points: string[]; accent?: string }>;
  quote_author?: string;
  quote_role?: string;
};

type DeckRecord = {
  id: string;
  user_id: string;
  title: string;
  topic: string;
  slides: Slide[];
  video_url?: string | null;
  updated_at: string;
};

const DECKS_DISK_PATH = "/tmp/myaibro_presentations.json";
const memoryDecks = new Map<string, DeckRecord>();
let diskLoaded = false;

function ensureDecksLoadedFromDisk(): void {
  if (diskLoaded) return;
  diskLoaded = true;
  try {
    if (!fs.existsSync(DECKS_DISK_PATH)) return;
    const raw = fs.readFileSync(DECKS_DISK_PATH, "utf8");
    const parsed = JSON.parse(raw) as Record<string, DeckRecord>;
    if (parsed && typeof parsed === "object") {
      for (const [key, val] of Object.entries(parsed)) {
        if (val && typeof val === "object" && val.id) {
          memoryDecks.set(key, val);
        }
      }
    }
  } catch {
    // ignore corrupt/unavailable disk cache
  }
}

function persistDecksToDisk(): void {
  try {
    const obj: Record<string, DeckRecord> = {};
    for (const [k, v] of memoryDecks.entries()) {
      obj[k] = v;
    }
    fs.writeFileSync(DECKS_DISK_PATH, JSON.stringify(obj), "utf8");
  } catch {
    // ignore disk write errors in read-only environments
  }
}

function getDeckFromStore(id: string): DeckRecord | undefined {
  ensureDecksLoadedFromDisk();
  return memoryDecks.get(id);
}

function saveDeckToStore(deck: DeckRecord): void {
  ensureDecksLoadedFromDisk();
  memoryDecks.set(deck.id, deck);
  persistDecksToDisk();
}

function removeDeckFromStore(id: string): void {
  ensureDecksLoadedFromDisk();
  memoryDecks.delete(id);
  persistDecksToDisk();
}

async function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((resolve) => {
        timer = setTimeout(() => resolve(fallback), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function generateEditorialSlideSvg(_title: string, _subtitle = "", variant = 0): string {
  const palettes = [
    { bg1: "#070e20", bg2: "#102552", a1: "#38bdf8", a2: "#6366f1" },
    { bg1: "#042f2e", bg2: "#0a4f4d", a1: "#2dd4bf", a2: "#38bdf8" },
    { bg1: "#160c2e", bg2: "#2e1065", a1: "#c084fc", a2: "#f472b6" },
    { bg1: "#0f172a", bg2: "#1e293b", a1: "#60a5fa", a2: "#34d399" },
  ];
  const p = palettes[Math.abs(variant) % palettes.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.bg1}"/>
      <stop offset="100%" stop-color="${p.bg2}"/>
    </linearGradient>
    <radialGradient id="g1" cx="76%" cy="28%" r="54%">
      <stop offset="0%" stop-color="${p.a1}" stop-opacity="0.48"/>
      <stop offset="100%" stop-color="${p.a1}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="g2" cx="20%" cy="82%" r="54%">
      <stop offset="0%" stop-color="${p.a2}" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="${p.a2}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="${p.a1}" stroke-opacity="0.09" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="960" height="540" fill="url(#bg)"/>
  <rect width="960" height="540" fill="url(#grid)"/>
  <rect width="960" height="540" fill="url(#g1)"/>
  <rect width="960" height="540" fill="url(#g2)"/>
  <g opacity="0.32" stroke="${p.a1}" stroke-width="1.5" fill="none">
    <circle cx="710" cy="210" r="165"/>
    <circle cx="710" cy="210" r="112" stroke="${p.a2}"/>
    <circle cx="710" cy="210" r="62"/>
    <path d="M40 430 Q280 290 520 370 T920 245" stroke-width="2.4"/>
    <path d="M40 465 Q300 340 540 410 T920 295" stroke="${p.a2}" stroke-width="1.4" stroke-opacity="0.7"/>
  </g>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function parseJsonObjectFromRaw(raw: string): any | null {
  if (!raw) return null;
  const cleaned = raw
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/,\s*([}\]])/g, "$1")
    .trim();
  const objStart = cleaned.indexOf("{");
  const objEnd = cleaned.lastIndexOf("}");
  if (objStart !== -1 && objEnd > objStart) {
    try {
      return JSON.parse(cleaned.slice(objStart, objEnd + 1));
    } catch {
      // fall through to array check
    }
  }
  const arrStart = cleaned.indexOf("[");
  const arrEnd = cleaned.lastIndexOf("]");
  if (arrStart !== -1 && arrEnd > arrStart) {
    try {
      const arr = JSON.parse(cleaned.slice(arrStart, arrEnd + 1));
      if (Array.isArray(arr)) return { slides: arr };
    } catch {
      return null;
    }
  }
  return null;
}

function cleanTopicLabel(topic: string): string {
  return topic
    .replace(/^(create|make|generate|build|prepare|design)\s+(a|an)?\s*(presentation|ppt|powerpoint|deck|slides?)\s+(on|about|for)?\s*/i, "")
    .trim() || topic.trim();
}

function extractSentencesFromWebContext(webContext: string | null): string[] {
  if (!webContext) return [];
  return webContext
    .replace(/\*\*/g, "")
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.replace(/^[•\-*\s]+/, "").trim())
    .filter((s) => s.length > 28 && s.length < 220 && !/^Live Web Search Results/i.test(s));
}

function createStructuredSlides(
  topic: string,
  count: number,
  webContext: string | null = null,
  confirmedOutline?: Array<{ title: string; bullets?: string[]; notes?: string; layout?: string }>,
): Slide[] {
  const cleanTopic = cleanTopicLabel(topic);
  const facts = extractSentencesFromWebContext(webContext);
  const takeFact = (idx: number, fallback: string) => facts[idx] || fallback;

  if (confirmedOutline && confirmedOutline.length > 0) {
    return confirmedOutline.slice(0, count).map((item, idx) => {
      const lay = (item.layout as Slide["slide_layout"]) || (idx === 0 ? "hero" : idx === 1 ? "split" : idx === 2 ? "cards" : idx === 3 ? "stats" : "standard");
      const slideBullets =
        item.bullets && item.bullets.length > 0
          ? item.bullets
          : [
              `Core insight on ${item.title} (${cleanTopic})`,
              takeFact(idx, `Practical applications and measurable outcomes within ${cleanTopic}`),
              `Key takeaways and action items for ${item.title}`,
            ];
      const base: Slide = {
        title: item.title,
        subtitle: idx === 0 ? `Comprehensive Overview of ${cleanTopic}` : cleanTopic,
        bullets: slideBullets,
        notes: item.notes || `${item.title} — ${slideBullets[0]}. Exploring key details in ${cleanTopic}.`,
        slide_layout: lay,
        visual_prompt: `High-detail editorial scene specifically illustrating "${item.title}" for "${cleanTopic}", crisp lighting, no text`,
      };
      if (lay === "stats") {
        base.stat_number = `${82 + ((idx * 7) % 15)}%`;
        base.stat_label = `Impact & Adoption Benchmark in ${cleanTopic}`;
      }
      if (lay === "timeline") {
        base.timeline_steps = [
          { date: "Phase 1", label: "Foundation", text: slideBullets[0] || `Initial ${cleanTopic} assessment` },
          { date: "Phase 2", label: "Implementation", text: slideBullets[1] || `Active ${cleanTopic} rollout` },
          { date: "Phase 3", label: "Scale & Review", text: slideBullets[2] || `Long-term optimization for ${cleanTopic}` },
        ];
      }
      if (lay === "comparison") {
        base.comparison_columns = [
          { title: `Traditional ${cleanTopic}`, points: ["Manual workflows", "Fragmented visibility", "Slower turnaround"] },
          { title: `Modern ${cleanTopic}`, points: slideBullets.slice(0, 3), accent: "#38bdf8" },
        ];
      }
      return base;
    });
  }

  const baseSlides: Slide[] = [
    {
      title: cleanTopic,
      subtitle: `Deep-Dive Guide, Key Insights & Visual Blueprint`,
      bullets: [
        takeFact(0, `What defines ${cleanTopic} and why it matters right now`),
        `Core components, architecture, and real-world applications of ${cleanTopic}`,
        `Step-by-step action plan and measurable outcomes`,
      ],
      notes: `Welcome to this presentation on ${cleanTopic}. Let's walk through its core fundamentals, real-world impact, and roadmap.`,
      slide_layout: "hero",
      visual_prompt: `Wide editorial hero illustration capturing "${cleanTopic}", vivid lighting, depth of field, zero text`,
    },
    {
      title: `Understanding ${cleanTopic}`,
      subtitle: "Fundamentals & Real-World Context",
      bullets: [
        takeFact(1, `Essential foundations powering modern ${cleanTopic}`),
        takeFact(2, `How practitioners and organizations apply ${cleanTopic} daily`),
        `Key challenges solved directly by focused ${cleanTopic} adoption`,
      ],
      notes: `This slide establishes the background and practical definition of ${cleanTopic}.`,
      slide_layout: "split",
      visual_prompt: `Editorial conceptual photography depicting ${cleanTopic} in action, natural illumination, clean composition, no letters`,
    },
    {
      title: `Core Pillars of ${cleanTopic}`,
      subtitle: "Three Essential Building Blocks",
      bullets: [
        `**Clarity & Structure**: Clear principles governing how ${cleanTopic} operates end-to-end`,
        `**Execution Quality**: Repeatable techniques that improve outcomes in ${cleanTopic}`,
        `**Scalability & Impact**: Turning ${cleanTopic} insights into sustained real-world value`,
      ],
      notes: `Here are the three core pillars that make ${cleanTopic} effective and reliable.`,
      slide_layout: "cards",
      visual_prompt: `Clean 3D isometric glass elements symbolizing three interconnected pillars of ${cleanTopic}, studio rim lighting, no text`,
    },
    {
      title: `Measured Impact & Benchmarks`,
      subtitle: `Quantifying ${cleanTopic} Performance`,
      stat_number: "3.4x",
      stat_label: `Efficiency & Output Improvement with Modern ${cleanTopic}`,
      bullets: [
        takeFact(3, `Significant gains in quality, speed, and consistency across ${cleanTopic}`),
        `Reduced friction and stronger engagement when teams standardize workflows`,
      ],
      notes: `Metrics highlight why structured execution in ${cleanTopic} outperforms ad-hoc approaches.`,
      slide_layout: "stats",
      visual_prompt: `Minimalist luminous data horizon symbolizing momentum and growth in ${cleanTopic}, cyan and cobalt palette, no numbers or text`,
    },
    {
      title: `Traditional vs. Modern ${cleanTopic}`,
      subtitle: "Side-by-Side Comparison",
      bullets: [
        `Manual fragmented workflows replaced by cohesive ${cleanTopic} systems`,
        `Faster feedback loops with clearer visibility across every stage`,
      ],
      comparison_columns: [
        {
          title: "Legacy Approach",
          points: [
            `Disconnected ${cleanTopic} processes`,
            "Slow iteration and manual effort",
            "Limited visibility into results",
          ],
        },
        {
          title: `Next-Gen ${cleanTopic}`,
          points: [
            `Unified ${cleanTopic} workflow & tooling`,
            "Faster execution with higher precision",
            "Measurable continuous improvement",
          ],
          accent: "#38bdf8",
        },
      ],
      notes: `Comparing traditional methods against a modern structured approach for ${cleanTopic}.`,
      slide_layout: "comparison",
      visual_prompt: `Architectural contrast metaphor showing streamlined transformation in ${cleanTopic}, no text`,
    },
    {
      title: `${cleanTopic} Roadmap & Rollout`,
      subtitle: "Phased Execution Plan",
      bullets: [
        `Phase 1: Align goals and baseline for ${cleanTopic}`,
        `Phase 2: Build and validate core ${cleanTopic} deliverables`,
        `Phase 3: Launch, monitor results, and iterate continuously`,
      ],
      timeline_steps: [
        { date: "Phase 1", label: "Discovery & Setup", text: `Define scope and success criteria for ${cleanTopic}` },
        { date: "Phase 2", label: "Build & Validate", text: `Deliver core ${cleanTopic} components and test edge cases` },
        { date: "Phase 3", label: "Launch & Scale", text: `Deploy broadly and track key metrics for ${cleanTopic}` },
      ],
      notes: `A practical three-phase timeline for implementing ${cleanTopic} smoothly.`,
      slide_layout: "timeline",
      visual_prompt: `Futuristic luminous stepping stones path depicting progression of ${cleanTopic}, volumetric blue light, no text`,
    },
  ];

  while (baseSlides.length < count) {
    const idx = baseSlides.length + 1;
    baseSlides.push({
      title: `${cleanTopic}: Deep Dive #${idx}`,
      subtitle: "Applied Practice & Takeaways",
      bullets: [
        takeFact(idx, `Practical best practices shaping ${cleanTopic}`),
        `Avoiding common pitfalls when working on ${cleanTopic}`,
        `Key takeaways to apply immediately`,
      ],
      notes: `Additional focus area covering practical considerations in ${cleanTopic}.`,
      slide_layout: idx % 2 === 0 ? "split" : "cards",
      visual_prompt: `Visual metaphor illustrating ${cleanTopic} detail #${idx}, editorial studio quality, no text`,
    });
  }

  const trimmed = baseSlides.slice(0, count);
  if (count >= 3) {
    trimmed[trimmed.length - 1] = {
      title: `Key Takeaways & Next Steps`,
      subtitle: `Putting ${cleanTopic} Into Action`,
      bullets: [
        `Core mastery: Prioritize the highest-leverage fundamentals of ${cleanTopic}`,
        `Immediate action: Launch Phase 1 and measure progress early`,
        `Open Q&A: Questions, feedback, and collaborative next steps`,
      ],
      notes: `Wrapping up our session on ${cleanTopic} — let's discuss next steps and questions.`,
      slide_layout: "standard",
      visual_prompt: `Inspiring forward horizon symbolizing action and clarity for ${cleanTopic}, crisp lighting, no text`,
    };
  }

  return trimmed;
}

export const listPresentations = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const combined: Array<{
      id: string;
      title: string;
      topic?: string;
      slides?: Slide[];
      slideCount?: number;
      cover?: string | null;
      updated_at: string;
      video_url?: string | null;
    }> = [];

    try {
      const { data, error } = await context.supabase
        .from("presentations")
        .select("id, title, topic, slides, updated_at, video_url")
        .order("updated_at", { ascending: false });
      if (!error && Array.isArray(data)) {
        for (const d of data) {
          combined.push({
            id: d.id,
            title: d.title,
            topic: d.topic,
            slides: d.slides as Slide[],
            slideCount: ((d.slides as Slide[]) ?? []).length,
            cover: ((d.slides as Slide[]) ?? [])[0]?.image_url ?? null,
            updated_at: d.updated_at,
            video_url: d.video_url,
          });
        }
      }
    } catch {
      // fallback
    }

    ensureDecksLoadedFromDisk();
    for (const d of memoryDecks.values()) {
      if (!combined.some((c) => c.id === d.id)) {
        combined.push({
          id: d.id,
          title: d.title,
          topic: d.topic,
          slides: d.slides,
          slideCount: d.slides.length,
          cover: d.slides[0]?.image_url ?? null,
          updated_at: d.updated_at,
          video_url: d.video_url,
        });
      }
    }

    return combined.sort(
      (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
    );
  });

export const getPresentation = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) => z.object({ id: z.string() }).parse(d))
  .handler(async ({ context, data }) => {
    try {
      const { data: row, error } = await context.supabase
        .from("presentations")
        .select("id, title, topic, slides, video_url, updated_at")
        .eq("id", data.id)
        .maybeSingle();
      if (!error && row) return row;
    } catch {
      // fallback
    }
    const mem = getDeckFromStore(data.id);
    if (mem) return mem;

    // Resilient fallback deck so user can always open the editor
    const fallbackDeck: DeckRecord = {
      id: data.id,
      user_id: context.userId || "guest-user",
      title: "Strategic Product Blueprint",
      topic: "Strategic Product Blueprint",
      slides: createStructuredSlides("Strategic Product Blueprint", 6),
      updated_at: new Date().toISOString(),
    };
    saveDeckToStore(fallbackDeck);
    return fallbackDeck;
  });

export const deletePresentation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) => z.object({ id: z.string() }).parse(d))
  .handler(async ({ context, data }) => {
    try {
      await context.supabase.from("presentations").delete().eq("id", data.id);
    } catch {
      // fallback
    }
    removeDeckFromStore(data.id);
    return { ok: true };
  });

export const updatePresentation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        id: z.string(),
        title: z.string().trim().min(1).max(200).optional(),
        slides: z
          .array(
            z
              .object({
                title: z.string().default(""),
                bullets: z.array(z.string()).default([]),
                notes: z.string().optional(),
                image_url: z.string().max(8_000_000).optional(),
                image_size: z.enum(["small", "medium", "large", "full"]).optional(),
                image_scale: z.number().optional(),
                image_align: z.enum(["left", "center", "right"]).optional(),
                image_height: z.number().optional(),
                image_fit: z.enum(["cover", "contain"]).optional(),
                slide_layout: z.string().optional(),
                stat_number: z.string().optional(),
                stat_label: z.string().optional(),
              })
              .passthrough(),
          )
          .optional(),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    const patch: { updated_at: string; title?: string; slides?: Slide[] } = {
      updated_at: new Date().toISOString(),
    };
    if (data.title !== undefined) patch.title = data.title;
    if (data.slides !== undefined) patch.slides = data.slides as Slide[];

    try {
      await context.supabase
        .from("presentations")
        .update(patch)
        .eq("id", data.id);
    } catch {
      // fallback
    }

    const existing = getDeckFromStore(data.id);
    if (existing) {
      saveDeckToStore({
        ...existing,
        title: patch.title ?? existing.title,
        slides: patch.slides ?? existing.slides,
        updated_at: patch.updated_at,
      });
    } else if (patch.slides || patch.title) {
      saveDeckToStore({
        id: data.id,
        user_id: context.userId || "guest-user",
        title: patch.title || "Presentation Deck",
        topic: patch.title || "Presentation",
        slides: patch.slides || [],
        updated_at: patch.updated_at,
      });
    }

    return { ok: true };
  });

/** Generate a structured presentation outline for user confirmation */
export const generatePresentationOutline = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        topic: z.string().trim().min(1).max(500),
        slideCount: z.number().int().min(2).max(15).default(5),
        model: z.enum(["myai", "terra"]).optional().default("myai"),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const cleanTopic = cleanTopicLabel(data.topic);
    let title = cleanTopic;
    let outlineSlides: Array<{
      title: string;
      bullets: string[];
      layout?: "hero" | "stats" | "cards" | "timeline" | "comparison" | "quote" | "standard" | "split";
    }> = [];

    const webContext = await withTimeout(
      fetchLiveWebGrounding(cleanTopic).catch(() => null),
      5000,
      null,
    );

    try {
      const { askModel } = await import("@/lib/ai-providers.server");
      const framework = detectPresentationFramework(cleanTopic);
      const systemPrompt = `${PRESENTATION_TRAINING_SYSTEM}

ACTIVE NARRATIVE FRAMEWORK (${framework.name}):
- Structure pattern: ${framework.slideBlueprint.join(" -> ")}
- Pacing guidance: ${framework.pacingGuidelines}

Given a user presentation topic, create a crisp, engaging outline with exactly ${data.slideCount} slides in strict valid JSON:
{
  "title": "Compelling, natural presentation title tailored to the topic",
  "slides": [
    {
      "title": "Punchy action-title headline (3-8 words stating key takeaway)",
      "bullets": [
        "**Lead-in**: Concrete sub-topic insight 1",
        "**Lead-in**: Concrete sub-topic insight 2",
        "**Lead-in**: Concrete sub-topic insight 3"
      ],
      "layout": "hero" | "split" | "stats" | "cards" | "timeline" | "comparison" | "quote" | "standard"
    }
  ]
}
Rules:
1. Stay 100% faithful to "${cleanTopic}" with genuine, specific content (zero generic fluff).
2. Slide 1 must use "hero".
3. Vary layouts cleanly across consecutive slides and conclude with a memorable takeaway/action slide.
4. Output ONLY raw JSON.`;

      const raw = await withTimeout(
        askModel(
          data.model || "myai",
          systemPrompt,
          `Topic: "${cleanTopic}"${webContext ? `\n\nReference Facts:\n${webContext.slice(0, 1400)}` : ""}`,
          { jsonMode: true },
        ),
        18000,
        "",
      );
      const parsed = parseJsonObjectFromRaw(raw);
      if (parsed) {
        if (parsed.title) title = String(parsed.title);
        if (Array.isArray(parsed.slides) && parsed.slides.length > 0) {
          outlineSlides = parsed.slides.map((s: any, idx: number) => ({
            title: String(s.title || cleanTopic),
            bullets: Array.isArray(s.bullets) && s.bullets.length > 0
              ? s.bullets.map(String)
              : [`Core insight for ${cleanTopic}`],
            layout: s.layout || (idx === 0 ? "hero" : "split"),
          }));
        }
      }
    } catch (err) {
      console.warn("AI outline generation notice:", err);
    }

    if (outlineSlides.length === 0) {
      const adaptive = createStructuredSlides(cleanTopic, data.slideCount, webContext);
      outlineSlides = adaptive.map((s) => ({
        title: s.title,
        bullets: s.bullets.map((b) => b.replace(/\*\*/g, "")),
        layout: s.slide_layout || "standard",
      }));
    }

    return {
      title,
      slides: outlineSlides.slice(0, data.slideCount),
    };
  });

export const generatePresentation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        topic: z.string().trim().min(1).max(500),
        slideCount: z.number().int().min(2).max(15).default(6),
        style: z.string().optional(),
        includeImages: z.boolean().optional(),
        model: z.enum(["myai", "terra"]).optional().default("myai"),
        imageModel: z.string().optional(),
        trainedStyleProfile: z.any().optional(),
        outlineSlides: z
          .array(
            z.object({
              title: z.string(),
              bullets: z.array(z.string()).optional(),
              notes: z.string().optional(),
              layout: z.string().optional(),
            }),
          )
          .optional(),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    const cleanTopic = cleanTopicLabel(data.topic);
    let title = cleanTopic;
    let slides: Slide[] = [];

    const isGhibliRequested =
      /ghibli|miyazaki|anime|watercolor/i.test(data.topic) ||
      data.style === "ghibli";
    const isImagesRequested = data.includeImages !== false;

    const targetCount = data.outlineSlides?.length || data.slideCount;
    const webContext = await withTimeout(
      fetchLiveWebGrounding(cleanTopic).catch(() => null),
      5000,
      null,
    );

    try {
      const { askModel } = await import("@/lib/ai-providers.server");
      const framework = detectPresentationFramework(cleanTopic);
      const outlineContext = data.outlineSlides
        ? `Follow this confirmed user outline:\n${data.outlineSlides.map((s, i) => `${i + 1}. ${s.title}${s.layout ? ` [layout: ${s.layout}]` : ""}: ${(s.bullets || []).join(" | ")}`).join("\n")}`
        : `Topic: "${cleanTopic}"`;

      const currentYear = new Date().getFullYear();
      const systemPrompt = `${PRESENTATION_TRAINING_SYSTEM}

SELECTED GLOBAL BENCHMARK FRAMEWORK (${framework.name}):
- Blueprint: ${framework.slideBlueprint.join(" -> ")}
- Pacing guidance: ${framework.pacingGuidelines}

Create a visually varied, world-class, high-impact presentation strictly about "${cleanTopic}" with exactly ${targetCount} slides in strict valid JSON (Current year: ${currentYear}):
{
  "title": "Crisp, natural deck title matching the topic",
  "slides": [
    {
      "title": "Punchy action-title headline (3-8 words)",
      "subtitle": "Short compelling subtitle framing the slide",
      "bullets": [
        "**Key Pillar**: Crisp scannable point with real-world detail (10-18 words)",
        "**Second Insight**: Concrete fact, driver, or example",
        "**Takeaway**: Clear practical impact"
      ],
      "notes": "Natural 2-4 sentence spoken presenter script for speaker notes & AI Voice.",
      "slide_layout": "hero" | "split" | "cards" | "timeline" | "stats" | "comparison" | "quote" | "standard",
      "stat_number": "e.g. 92% or 3.4x (required if slide_layout is 'stats')",
      "stat_label": "Short metric description (required if slide_layout is 'stats')",
      "timeline_steps": [
        { "date": "Phase 1", "label": "Milestone Title", "text": "Specific action & deliverable" },
        { "date": "Phase 2", "label": "Milestone Title", "text": "Specific action & deliverable" },
        { "date": "Phase 3", "label": "Milestone Title", "text": "Specific action & deliverable" }
      ],
      "comparison_columns": [
        { "title": "Traditional Approach", "points": ["Point 1", "Point 2", "Point 3"] },
        { "title": "Modern Approach", "points": ["Advantage 1", "Advantage 2", "Advantage 3"], "accent": "#38bdf8" }
      ],
      "quote_author": "Attribution name (for 'quote' layout)",
      "quote_role": "Role or Organization (for 'quote' layout)",
      "visual_prompt": "Vivid 16:9 art-directed scene description illustrating THIS slide's specific concept. NO text, letters, charts, or watermarks."
    }
  ]
}
Output ONLY raw JSON (no markdown code fences).`;

      const raw = await withTimeout(
        askModel(
          data.model || "myai",
          systemPrompt,
          `Build a polished ${targetCount}-slide presentation deck:\n${outlineContext}${webContext ? `\n\nReal-world grounding:\n${webContext.slice(0, 1500)}` : ""}\nVisual art direction: ${data.style || "photorealistic editorial"}`,
          { jsonMode: true },
        ),
        26000,
        "",
      );
      const parsed = parseJsonObjectFromRaw(raw);
      if (parsed) {
        if (parsed.title) title = String(parsed.title);
        if (Array.isArray(parsed.slides) && parsed.slides.length > 0) {
          slides = parsed.slides.map((s: any, idx: number) => {
            const layout = s.slide_layout || (idx === 0 ? "hero" : idx % 3 === 1 ? "split" : idx % 3 === 2 ? "cards" : "standard");
            const bullets = Array.isArray(s.bullets) && s.bullets.length > 0
              ? s.bullets.map(String)
              : [`Key insight on ${s.title || cleanTopic}`];
            const normalized: Slide = {
              title: String(s.title || data.outlineSlides?.[idx]?.title || cleanTopic),
              subtitle: s.subtitle ? String(s.subtitle) : undefined,
              bullets,
              notes: s.notes ? String(s.notes) : `Presenter notes for ${s.title || cleanTopic}.`,
              slide_layout: layout,
              stat_number: s.stat_number ? String(s.stat_number) : layout === "stats" ? "3.4x" : undefined,
              stat_label: s.stat_label ? String(s.stat_label) : layout === "stats" ? `Measurable Impact in ${cleanTopic}` : undefined,
              timeline_steps: Array.isArray(s.timeline_steps) && s.timeline_steps.length > 0
                ? s.timeline_steps
                : layout === "timeline"
                  ? [
                      { date: "Phase 1", label: "Foundation", text: bullets[0]?.replace(/\*\*/g, "") || `Align ${cleanTopic} scope` },
                      { date: "Phase 2", label: "Execution", text: bullets[1]?.replace(/\*\*/g, "") || `Build & validate core flow` },
                      { date: "Phase 3", label: "Scale", text: bullets[2]?.replace(/\*\*/g, "") || `Launch & measure impact` },
                    ]
                  : undefined,
              comparison_columns: Array.isArray(s.comparison_columns) && s.comparison_columns.length > 0
                ? s.comparison_columns
                : layout === "comparison"
                  ? [
                      { title: `Conventional ${cleanTopic}`, points: ["Fragmented manual workflow", "Higher turnaround latency", "Limited visibility"] },
                      { title: `Modern ${cleanTopic}`, points: bullets.slice(0, 3).map((b: string) => b.replace(/\*\*/g, "")), accent: "#38bdf8" },
                    ]
                  : undefined,
              quote_author: s.quote_author ? String(s.quote_author) : undefined,
              quote_role: s.quote_role ? String(s.quote_role) : undefined,
              visual_prompt: s.visual_prompt ? String(s.visual_prompt) : undefined,
            };
            return normalized;
          });
        }
      }
    } catch (err) {
      console.warn("AI slide generation notice:", err);
    }

    if (slides.length === 0) {
      slides = createStructuredSlides(cleanTopic, targetCount, webContext, data.outlineSlides);
    }

    // Generate high-resolution My AI Image (Qwen 2.1) visuals per slide with strict per-slide timeout
    if (isImagesRequested) {
      const imageCount = Math.min(slides.length, 6);
      const styleModifier = data.style === "ghibli" || isGhibliRequested
        ? "Hayao Miyazaki Studio Ghibli anime style, painterly watercolor, luminous atmosphere, 16:9, no text"
        : data.style === "3d_render"
        ? "Clean 3D isometric glass and brushed metal render, soft studio rim lighting, Octane aesthetics, 16:9, no text"
        : data.style === "vector"
        ? "Editorial flat geometric illustration, cohesive gradient lighting, modern keynote graphic, 16:9, no text"
        : data.style === "cyberpunk" || data.style === "tech"
        ? "Futuristic dark architectural environment, volumetric cyan and indigo rim light, 16:9, no text"
        : data.style === "minimalist" || data.style === "minimal"
        ? "Minimalist studio photography, architectural symmetry, clean natural depth of field, 16:9, no text"
        : "Editorial high-resolution photography, cinematic natural lighting, clean visual metaphor, 16:9, no text";

      await Promise.all(
        slides.slice(0, imageCount).map(async (slide, idx) => {
          try {
            const subjectVisual =
              slide.visual_prompt && slide.visual_prompt.length > 10
                ? slide.visual_prompt
                : `Detailed editorial scene representing "${slide.title}" in "${cleanTopic}"`;
            const prompt = `${subjectVisual}. ${styleModifier}`;
            const imgUrl = await withTimeout(
              generateImageWithQwen21(prompt, {
                speedOptimized: true,
                aspectRatio: "16:9",
                style: data.style,
                imageModel: data.imageModel,
                styleProfile: data.trainedStyleProfile,
              }).catch(() => ""),
              14000,
              "",
            );
            slide.image_url = imgUrl || generateEditorialSlideSvg(slide.title, cleanTopic, idx);
            slide.image_scale = 85;
            slide.image_size = "medium";
            slide.image_align = "center";
            slide.image_fit = "cover";
          } catch {
            slide.image_url = generateEditorialSlideSvg(slide.title, cleanTopic, idx);
            slide.image_scale = 85;
            slide.image_size = "medium";
            slide.image_align = "center";
            slide.image_fit = "cover";
          }
        }),
      );
    }

    const deckId = crypto.randomUUID();
    const newDeck: DeckRecord = {
      id: deckId,
      user_id: context.userId,
      title,
      topic: data.topic,
      slides,
      updated_at: new Date().toISOString(),
    };

    try {
      const { data: row, error } = await context.supabase
        .from("presentations")
        .insert({
          id: deckId,
          user_id: context.userId,
          title,
          topic: data.topic,
          slides,
        })
        .select("id")
        .single();
      if (!error && row?.id) {
        saveDeckToStore(newDeck);
        return { id: row.id, title, slides };
      }
    } catch {
      // fallback
    }

    saveDeckToStore(newDeck);
    return { id: deckId, title, slides };
  });

export const generatePresentationVideo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        id: z.string().min(1),
        prompt: z.string().trim().min(3).max(500),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    const replicateToken = process.env.REPLICATE_API_TOKEN;
    if (!replicateToken) {
      throw new Error(
        "Video generation requires REPLICATE_API_TOKEN configured on the server.",
      );
    }

    const createRes = await fetch(
      "https://api.replicate.com/v1/models/wan-video/wan-2.2-t2v-fast/predictions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${replicateToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ input: { prompt: data.prompt } }),
      },
    );
    if (!createRes.ok) {
      throw new Error(
        `Video generation failed (${createRes.status}): ${(await createRes.text()).slice(0, 200)}`,
      );
    }
    const pred = await createRes.json();
    const pid = pred.id;

    let output: string | null = null;
    for (let i = 0; i < 90; i++) {
      await new Promise((r) => setTimeout(r, i < 5 ? 3000 : 5000));
      const pollRes = await fetch(`https://api.replicate.com/v1/predictions/${pid}`, {
        headers: { Authorization: `Bearer ${replicateToken}` },
      });
      const pj = await pollRes.json();
      if (pj.status === "succeeded") {
        output = Array.isArray(pj.output) ? pj.output[0] : pj.output;
        break;
      }
      if (pj.status === "failed" || pj.status === "canceled") {
        throw new Error(`Video generation ${pj.status}: ${pj.error ?? ""}`);
      }
    }
    if (!output) throw new Error("Video generation timed out. Try again.");

    await context.supabase
      .from("presentations")
      .update({ video_url: output })
      .eq("id", data.id);
    return { video_url: output };
  });

export const enhanceSlidePrompt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        prompt: z.string().trim().min(2).max(500),
        style: z.string().optional(),
        model: z.enum(["myai", "terra"]).optional().default("myai"),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    try {
      const { askModel } = await import("@/lib/ai-providers.server");
      const systemPrompt = `You are the prompt enhancement engine from Open-Generative-AI.
Your job is to transform a short, basic user prompt into an ultra-detailed, highly effective text-to-image prompt.
Describe subject, lighting, composition, camera angle, textures, and mood in 1-2 vivid sentences.
Output ONLY the enhanced prompt string. No conversational filler, no quotes.`;
      const enhanced = await askModel(data.model || "myai", systemPrompt, `Enhance this image prompt for a presentation slide: "${data.prompt}" (Style: ${data.style || "Photorealistic presentation"})`);
      return { enhancedPrompt: enhanced.trim() || data.prompt };
    } catch {
      return { enhancedPrompt: `${data.prompt}, professional studio lighting, 8k, cinematic composition, ultra-detailed` };
    }
  });

export const generateSlideImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        id: z.string(),
        slideIndex: z.number().int().min(0),
        prompt: z.string().trim().min(2).max(800),
        style: z.string().optional(),
        aspectRatio: z.enum(["16:9", "1:1", "4:3"]).optional(),
        negativePrompt: z.string().optional(),
        enhancePrompt: z.boolean().optional(),
        imageModel: z.string().optional(),
        trainedStyleProfile: z.any().optional(),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    let finalPrompt = data.prompt;

    // Apply Open-Generative-AI style modifiers
    const STYLE_MODIFIERS: Record<string, string> = {
      cinematic: "cinematic shot, 35mm photograph, 8k resolution, dramatic rim lighting, photorealistic masterpiece, depth of field",
      photorealistic: "ultra-realistic photograph, crisp details, natural studio lighting, 8k resolution, masterwork",
      ghibli: "Hayao Miyazaki Studio Ghibli anime style, painterly watercolor background, whimsical, lush scenery, masterwork",
      "3d_render": "3D digital render, Octane render, Unreal Engine 5, ray tracing, smooth materials, 8k resolution",
      vector: "modern vector flat art, tech presentation illustration, clean SVG aesthetic, vibrant gradient, minimalist",
      cyberpunk: "cyberpunk neon aesthetic, futuristic dark tech, glowing blue and violet accents, volumetric smoke",
      minimalist: "minimalist editorial presentation graphic, clean composition, soft studio lighting, sleek keynote aesthetic",
      watercolor: "delicate watercolor and ink illustration, textured paper, soft pastels, expressive brushstrokes",
    };

    if (data.style && STYLE_MODIFIERS[data.style]) {
      finalPrompt = `${finalPrompt}. Style: ${STYLE_MODIFIERS[data.style]}`;
    }

    if (data.negativePrompt?.trim()) {
      finalPrompt = `${finalPrompt}. Negative prompt: ${data.negativePrompt.trim()}`;
    }

    const rawImage = await withTimeout(
      generateImageWithQwen21(finalPrompt, {
        aspectRatio: data.aspectRatio || "16:9",
        speedOptimized: true,
        style: data.style,
        imageModel: data.imageModel,
        styleProfile: data.trainedStyleProfile,
      }).catch(() => ""),
      18000,
      "",
    );
    const image_url = rawImage || generateEditorialSlideSvg(data.prompt, "AI Generated Visual");

    try {
      const { data: row, error: e1 } = await context.supabase
        .from("presentations")
        .select("slides")
        .eq("id", data.id)
        .maybeSingle();
      if (!e1 && row) {
        const slides = (row.slides as Slide[]) ?? [];
        if (slides[data.slideIndex]) {
          slides[data.slideIndex] = {
            ...slides[data.slideIndex],
            image_url,
            image_scale: slides[data.slideIndex].image_scale || 75,
            image_align: slides[data.slideIndex].image_align || "center",
          };
          await context.supabase
            .from("presentations")
            .update({ slides, updated_at: new Date().toISOString() })
            .eq("id", data.id);
          return { image_url, slideIndex: data.slideIndex };
        }
      }
    } catch {
      // fallback
    }

    const mem = getDeckFromStore(data.id);
    if (mem && mem.slides[data.slideIndex]) {
      mem.slides[data.slideIndex].image_url = image_url;
      mem.slides[data.slideIndex].image_scale = mem.slides[data.slideIndex].image_scale || 75;
      mem.slides[data.slideIndex].image_align = mem.slides[data.slideIndex].image_align || "center";
      mem.updated_at = new Date().toISOString();
      saveDeckToStore(mem);
      return { image_url, slideIndex: data.slideIndex };
    }

    return { image_url, slideIndex: data.slideIndex };
  });

export const editSlideImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        id: z.string(),
        slideIndex: z.number().int().min(0),
        currentImageUrl: z.string(),
        editPrompt: z.string().trim().min(2).max(600),
        style: z.string().optional(),
        imageModel: z.string().optional(),
        trainedStyleProfile: z.any().optional(),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    let editedUrl = "";
    try {
      editedUrl = await editImageWithQwen21(
        data.currentImageUrl,
        "image/png",
        `Edit image: ${data.editPrompt}${data.style ? `. Match style: ${data.style}` : ""}`,
        {
          aspectRatio: "16:9",
          imageModel: data.imageModel,
          styleProfile: data.trainedStyleProfile,
        },
      );
    } catch {
      editedUrl = await generateImageWithQwen21(
        `Modification of ${data.editPrompt}. High quality presentation illustration, 16:9`,
        {
          aspectRatio: "16:9",
          style: data.style,
          imageModel: data.imageModel,
          styleProfile: data.trainedStyleProfile,
        },
      );
    }

    try {
      const { data: row } = await context.supabase
        .from("presentations")
        .select("slides")
        .eq("id", data.id)
        .maybeSingle();
      if (row) {
        const slides = (row.slides as Slide[]) ?? [];
        if (slides[data.slideIndex]) {
          slides[data.slideIndex] = {
            ...slides[data.slideIndex],
            image_url: editedUrl,
          };
          await context.supabase
            .from("presentations")
            .update({ slides, updated_at: new Date().toISOString() })
            .eq("id", data.id);
          return { image_url: editedUrl, slideIndex: data.slideIndex };
        }
      }
    } catch {
      // fallback
    }

    const mem = getDeckFromStore(data.id);
    if (mem && mem.slides[data.slideIndex]) {
      mem.slides[data.slideIndex].image_url = editedUrl;
      mem.updated_at = new Date().toISOString();
      saveDeckToStore(mem);
      return { image_url: editedUrl, slideIndex: data.slideIndex };
    }

    return { image_url: editedUrl, slideIndex: data.slideIndex };
  });

/** Illustrate every slide that has no image yet — the "Add images" button. */
export const illustrateDeck = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        id: z.string(),
        imageModel: z.string().optional(),
        trainedStyleProfile: z.any().optional(),
        style: z.string().optional(),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    let slides: Slide[] = [];
    let topic = "";

    try {
      const { data: row, error } = await context.supabase
        .from("presentations")
        .select("slides, topic, title")
        .eq("id", data.id)
        .maybeSingle();
      if (!error && row) {
        slides = ((row.slides as Slide[]) ?? []).slice();
        topic = row.topic || row.title || "";
      }
    } catch {
      // fallback
    }

    if (slides.length === 0) {
      const mem = getDeckFromStore(data.id);
      if (mem) {
        slides = mem.slides.slice();
        topic = mem.topic || mem.title || "";
      }
    }

    if (slides.length === 0) {
      throw new Error("Presentation not found");
    }

    let added = 0;
    const indicesToIllustrate = slides
      .map((s, idx) => (s?.image_url ? -1 : idx))
      .filter((idx) => idx >= 0);

    await Promise.all(
      indicesToIllustrate.map(async (i) => {
        const genUrl = await withTimeout(
          generateImageWithQwen21(
            slides[i].visual_prompt ||
              `Conceptual editorial illustration for "${slides[i].title}" in presentation "${topic}". Clean atmospheric lighting, 16:9, no embedded text.`,
            {
              aspectRatio: "16:9",
              speedOptimized: true,
              style: data.style,
              imageModel: data.imageModel,
              styleProfile: data.trainedStyleProfile,
            },
          ).catch(() => ""),
          15000,
          "",
        );
        slides[i] = {
          ...slides[i],
          image_url: genUrl || generateEditorialSlideSvg(slides[i].title, topic, i),
          image_scale: 80,
          image_align: "center",
          image_fit: "cover",
        };
        added++;
      }),
    );

    try {
      await context.supabase
        .from("presentations")
        .update({ slides, updated_at: new Date().toISOString() })
        .eq("id", data.id);
    } catch {
      // fallback
    }

    const mem = getDeckFromStore(data.id);
    if (mem) {
      mem.slides = slides;
      mem.updated_at = new Date().toISOString();
      saveDeckToStore(mem);
    }

    return { slides, added };
  });

/** Publish a deck to the public Templates gallery. */
export const publishPresentation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        id: z.string(),
        publishedTitle: z.string().trim().min(2).max(140),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    try {
      await context.supabase
        .from("presentations")
        .update({
          published: true,
          published_title: data.publishedTitle,
          updated_at: new Date().toISOString(),
        })
        .eq("id", data.id);
    } catch {
      // fallback
    }
    return { ok: true };
  });

export const unpublishPresentation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) => z.object({ id: z.string() }).parse(d))
  .handler(async ({ context, data }) => {
    try {
      await context.supabase
        .from("presentations")
        .update({ published: false })
        .eq("id", data.id);
    } catch {
      // fallback
    }
    return { ok: true };
  });

/** Browse everything the community published, with topic search. */
export const listTemplates = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z.object({ search: z.string().trim().max(120).default("") }).parse(d),
  )
  .handler(async ({ context, data }) => {
    try {
      let q = context.supabase
        .from("presentations")
        .select("id, published_title, title, topic, slides, updated_at")
        .eq("published", true)
        .order("updated_at", { ascending: false })
        .limit(60);
      if (data.search) {
        q = q.or(
          `published_title.ilike.%${data.search}%,topic.ilike.%${data.search}%,title.ilike.%${data.search}%`,
        );
      }
      const { data: rows, error } = await q;
      if (!error && Array.isArray(rows) && rows.length > 0) {
        return rows.map((r: any) => ({
          id: r.id,
          title: r.published_title || r.title,
          topic: r.topic,
          cover: ((r.slides as Slide[]) ?? [])[0]?.image_url ?? null,
          slideCount: ((r.slides as Slide[]) ?? []).length,
        }));
      }
    } catch {
      // fallback
    }

    // Curated templates with local procedural editorial visuals (zero external hotlinks)
    const sampleTemplates = [
      {
        id: "template-ai-startup",
        title: "AI Startup Investor Pitch Deck",
        topic: "Venture Capital & AI",
        cover: generateEditorialSlideSvg("AI Startup Investor Pitch Deck", "Venture Capital & Growth", 0),
        slideCount: 10,
      },
      {
        id: "template-clean-energy",
        title: `Clean Energy & Renewable Transition ${new Date().getFullYear()}`,
        topic: "Sustainability & ESG",
        cover: generateEditorialSlideSvg("Clean Energy Transition", "Sustainability & Grid Impact", 1),
        slideCount: 8,
      },
      {
        id: "template-product-launch",
        title: "Product Go-To-Market Strategy",
        topic: "Marketing & Strategy",
        cover: generateEditorialSlideSvg("Product Go-To-Market", "Launch & Growth Playbook", 2),
        slideCount: 6,
      },
    ];

    if (data.search) {
      const q = data.search.toLowerCase();
      return sampleTemplates.filter(
        (t) => t.title.toLowerCase().includes(q) || t.topic.toLowerCase().includes(q),
      );
    }
    return sampleTemplates;
  });

/** Copy a published template into the current user's own decks. */
export const useTemplate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) => z.object({ id: z.string() }).parse(d))
  .handler(async ({ context, data }) => {
    let title = "Copied Template";
    let topic = "General";
    let slides: Slide[] = createStructuredSlides("Custom Presentation", 8);

    try {
      const { data: src, error } = await context.supabase
        .from("presentations")
        .select("title, published_title, topic, slides")
        .eq("id", data.id)
        .maybeSingle();
      if (!error && src) {
        title = src.published_title || src.title;
        topic = src.topic;
        slides = src.slides as Slide[];
      }
    } catch {
      // fallback
    }

    const newId = crypto.randomUUID();
    const newDeck: DeckRecord = {
      id: newId,
      user_id: context.userId,
      title: `${title} (copy)`,
      topic,
      slides,
      updated_at: new Date().toISOString(),
    };

    try {
      await context.supabase.from("presentations").insert({
        id: newId,
        user_id: context.userId,
        title: `${title} (copy)`,
        topic,
        slides,
      });
    } catch {
      // fallback
    }

    saveDeckToStore(newDeck);
    return { id: newId };
  });

/**
 * Presenton AI Slide Copilot
 * Allows users to edit and modernize slides using natural language prompts.
 */
export const chatWithSlideCopilot = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        deckId: z.string(),
        slideIndex: z.number().int().min(0),
        userPrompt: z.string().trim().min(1).max(1000),
        currentSlide: z.any(),
        deckTitle: z.string().optional(),
        model: z.enum(["myai", "terra"]).optional().default("myai"),
        imageModel: z.string().optional(),
        trainedStyleProfile: z.any().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    try {
      const { askModel } = await import("@/lib/ai-providers.server");
      const wantsImageOnSlide =
        /\b(add|generate|create|put|insert|make|draw|replace|edit|change|update|show|render)\b[^.!?\n]{0,55}\b(image|images|picture|pictures|photo|photos|visual|visuals|illustration|artwork|graphic|pic)\b/i.test(
          data.userPrompt,
        );

      const systemPrompt = `You are the Presenton AI Presentation Copilot for My AI Pro.
The user wants to modify or enhance a presentation slide.
Analyze the user's request and the current slide data.
Return a JSON object with the updated slide data and a friendly conversational response:
{
  "message": "Brief friendly summary of what was changed",
  "imagePrompt": "Optional detailed 16:9 visual description when user asks to add, generate, or edit an image on this slide",
  "updatedSlide": {
    "title": "Slide Title",
    "subtitle": "Optional subtitle",
    "bullets": ["Bullet 1", "Bullet 2", "Bullet 3"],
    "notes": "Speaker notes",
    "slide_layout": "hero" | "split" | "cards" | "timeline" | "stats" | "comparison" | "quote" | "standard",
    "stat_number": "Optional stat number like 94% or $2.5M",
    "stat_label": "Optional stat label",
    "timeline_steps": [
      { "date": "Q1 2026", "label": "Milestone 1", "text": "Key deliverable" },
      { "date": "Q2 2026", "label": "Milestone 2", "text": "Next phase" }
    ],
    "comparison_columns": [
      { "title": "Traditional Approach", "points": ["Point 1", "Point 2"] },
      { "title": "Our Solution", "points": ["Advantage 1", "Advantage 2"] }
    ],
    "quote_author": "Optional author name",
    "quote_role": "Optional author title/company"
  }
}
Rules:
1. Preserve good existing content unless the user asks to change or replace it.
2. If the user asks for a timeline or roadmap, set slide_layout to "timeline" and populate timeline_steps.
3. If the user asks for comparison or pros/cons, set slide_layout to "comparison" and populate comparison_columns.
4. If the user asks for statistics or metrics, set slide_layout to "stats" and populate stat_number & stat_label.
5. If the user asks for cards/features, set slide_layout to "cards".
6. If the user asks to add or update an image/picture/visual, include a vivid "imagePrompt" (without embedded text) and prefer "split" or "hero" layout.
7. Return ONLY valid JSON. No markdown code blocks.`;

      const prompt = `Deck Title: "${data.deckTitle || "Presentation"}"
Slide Index: ${data.slideIndex + 1}
Current Slide Content: ${JSON.stringify(data.currentSlide)}
User Request: "${data.userPrompt}"`;

      let updatedSlide: Slide | null = null;
      let replyMessage = "Slide updated with AI Copilot.";
      let imagePrompt = "";

      try {
        const raw = await askModel(data.model || "myai", systemPrompt, prompt);
        const start = raw.indexOf("{");
        const end = raw.lastIndexOf("}");
        if (start !== -1 && end !== -1) {
          const parsed = JSON.parse(raw.slice(start, end + 1));
          if (parsed.updatedSlide) {
            updatedSlide = parsed.updatedSlide as Slide;
            replyMessage = parsed.message || replyMessage;
            imagePrompt = typeof parsed.imagePrompt === "string" ? parsed.imagePrompt.trim() : "";
          }
        }
      } catch {
        // handled cleanly below if image was requested
      }

      if (wantsImageOnSlide) {
        const slideBase: Slide = updatedSlide || { ...(data.currentSlide as Slide) };
        const visualSubject =
          imagePrompt ||
          `${data.userPrompt} for slide "${slideBase.title || data.deckTitle || "Presentation"}"`;
        const isEdit = Boolean(data.currentSlide?.image_url) && /\b(edit|change|update|modify|replace)\b/i.test(data.userPrompt);
        const generatedUrl = isEdit && data.currentSlide?.image_url
          ? await editImageWithQwen21(String(data.currentSlide.image_url), "image/png", visualSubject, {
              aspectRatio: "16:9",
              imageModel: data.imageModel,
              styleProfile: data.trainedStyleProfile,
            })
          : await generateImageWithQwen21(`${visualSubject}, editorial presentation photography, 16:9, no embedded text`, {
              aspectRatio: "16:9",
              speedOptimized: true,
              imageModel: data.imageModel,
              styleProfile: data.trainedStyleProfile,
            });

        if (generatedUrl) {
          slideBase.image_url = generatedUrl;
          slideBase.image_scale = 80;
          slideBase.image_size = "medium";
          slideBase.image_fit = "cover";
          slideBase.image_align = "center";
          if (!slideBase.slide_layout || slideBase.slide_layout === "standard" || slideBase.slide_layout === "cards") {
            slideBase.slide_layout = "split";
          }
          return {
            success: true,
            message: updatedSlide
              ? `${replyMessage} Generated slide visual and added it to your slide.`
              : "Generated slide visual and added it to your slide.",
            updatedSlide: slideBase,
          };
        }
      }

      if (updatedSlide) {
        return {
          success: true,
          message: replyMessage,
          updatedSlide,
        };
      }
      return {
        success: false,
        message: "Could not apply changes. Please try a different prompt.",
        updatedSlide: data.currentSlide,
      };
    } catch (e: any) {
      return {
        success: false,
        message: e?.message || "Failed to communicate with AI model.",
        updatedSlide: data.currentSlide,
      };
    }
  });

function escHtml(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Publish any slide deck as a live hosted interactive presentation URL (/p/<slug>) */
export const publishPresentationUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        id: z.string(),
        title: z.string().min(1).max(200),
        slides: z.array(z.any()).min(1),
        slug: z.string().optional(),
        themeBg: z.string().optional(),
        themeFg: z.string().optional(),
        themeAccent: z.string().optional(),
        themeCardBg: z.string().optional(),
        themeBorder: z.string().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const safeTitle = escHtml(data.title);
    const slidesJson = JSON.stringify(data.slides).replace(/</g, "\\u003c");
    const stageBg = data.themeBg || "linear-gradient(135deg, #070e20 0%, #0c1938 50%, #15224e 100%)";
    const stageFg = data.themeFg || "#ffffff";
    const stageAccent = data.themeAccent || "#38bdf8";
    const stageCardBg = data.themeCardBg || "rgba(12, 25, 56, 0.78)";
    const stageBorder = data.themeBorder || "rgba(148, 163, 184, 0.24)";
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} — Live Presentation</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-[#060c1d] text-white min-h-screen flex flex-col items-center justify-center p-4 sm:p-8 font-sans select-none">
  <div class="w-full max-w-5xl space-y-4">
    <div class="flex items-center justify-between gap-3 px-2">
      <div>
        <h1 class="text-lg sm:text-xl font-bold text-white truncate">${safeTitle}</h1>
        <p id="slideCounter" class="text-xs font-mono text-cyan-300 tabular-nums">Slide 1 / ${data.slides.length}</p>
      </div>
      <div class="flex items-center gap-2">
        <button id="prevBtn" class="rounded-xl border border-blue-500/30 bg-[#0c1938] px-3.5 py-2 text-xs font-bold text-blue-100 hover:bg-blue-600/30 disabled:opacity-40 cursor-pointer">Prev</button>
        <button id="nextBtn" class="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:brightness-110 disabled:opacity-40 cursor-pointer">Next</button>
      </div>
    </div>

    <div id="stage" class="relative aspect-video w-full rounded-3xl border p-6 sm:p-12 shadow-2xl flex flex-col justify-between overflow-hidden" style="background:${stageBg};color:${stageFg};border-color:${stageBorder};"></div>

    <div id="notesBar" class="rounded-2xl border border-blue-500/20 bg-[#081226] px-5 py-3 text-xs sm:text-sm text-blue-200/85"></div>
  </div>
  <script>
    const SLIDES = ${slidesJson};
    const ACCENT = ${JSON.stringify(stageAccent)};
    const CARD_BG = ${JSON.stringify(stageCardBg)};
    const BORDER = ${JSON.stringify(stageBorder)};
    let idx = 0;
    function esc(v) { return String(v || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
    function formatRich(v) {
      return esc(String(v || "")).replace(/\\*\\*([^*]+)\\*\\*/g, '<strong style="color:' + ACCENT + '">$1</strong>');
    }
    function render() {
      const s = SLIDES[idx] || {};
      const stage = document.getElementById("stage");
      const counter = document.getElementById("slideCounter");
      const notes = document.getElementById("notesBar");
      stage.style.textAlign = s.text_align || "left";
      counter.textContent = "Slide " + (idx + 1) + " / " + SLIDES.length;
      document.getElementById("prevBtn").disabled = idx === 0;
      document.getElementById("nextBtn").disabled = idx >= SLIDES.length - 1;
      const bullets = Array.isArray(s.bullets) ? s.bullets : [];
      const lay = s.slide_layout || "standard";
      let bodyHtml = "";
      if (lay === "cards") {
        bodyHtml = '<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">' +
          bullets.slice(0, 4).map((b, i) =>
            '<div class="rounded-2xl p-4 border backdrop-blur-md space-y-2" style="background:' + CARD_BG + ';border-color:' + BORDER + ';">' +
              '<div class="text-xs font-bold font-mono" style="color:' + ACCENT + '">0' + (i + 1) + '</div>' +
              '<p class="text-sm leading-relaxed">' + formatRich(b) + '</p>' +
            '</div>'
          ).join("") + '</div>';
      } else if (lay === "timeline" && Array.isArray(s.timeline_steps) && s.timeline_steps.length) {
        bodyHtml = '<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">' +
          s.timeline_steps.map(st =>
            '<div class="rounded-2xl p-4 border space-y-1.5" style="background:' + CARD_BG + ';border-color:' + BORDER + ';">' +
              '<div class="text-xs font-bold uppercase tracking-wider" style="color:' + ACCENT + '">' + esc(st.date) + '</div>' +
              '<div class="text-sm font-bold">' + esc(st.label) + '</div>' +
              '<p class="text-xs opacity-85">' + esc(st.text) + '</p>' +
            '</div>'
          ).join("") + '</div>';
      } else if (lay === "comparison" && Array.isArray(s.comparison_columns) && s.comparison_columns.length) {
        bodyHtml = '<div class="grid grid-cols-1 sm:grid-cols-2 gap-5">' +
          s.comparison_columns.map(col =>
            '<div class="rounded-2xl p-5 border space-y-2" style="background:' + CARD_BG + ';border-color:' + BORDER + ';">' +
              '<h4 class="text-base font-bold pb-1.5 border-b" style="border-color:' + BORDER + ';">' + esc(col.title) + '</h4>' +
              '<ul class="space-y-1.5 text-sm opacity-90">' + (col.points || []).map(p => '<li>• ' + formatRich(p) + '</li>').join("") + '</ul>' +
            '</div>'
          ).join("") + '</div>';
      } else if (lay === "quote") {
        bodyHtml = '<div class="text-center space-y-3 px-6"><p class="text-2xl sm:text-3xl font-serif italic">“' + esc((bullets[0] || "").replace(/^["“]|["”]$/g, "")) + '”</p>' +
          (s.quote_author ? '<div class="text-sm font-bold" style="color:' + ACCENT + '">' + esc(s.quote_author) + (s.quote_role ? ' — ' + esc(s.quote_role) : '') + '</div>' : '') + '</div>';
      } else {
        const bulletsHtml = bullets.map(b =>
          '<li class="flex items-start gap-2.5 text-sm sm:text-base"><span class="mt-2 h-2 w-2 rounded-full shrink-0" style="background:' + ACCENT + '"></span><span>' + formatRich(b) + '</span></li>'
        ).join("");
        const statBlock = (lay === "stats" && s.stat_number)
          ? '<div class="mb-4"><div class="text-5xl font-black tabular-nums" style="color:' + ACCENT + '">' + esc(s.stat_number) + '</div>' +
            (s.stat_label ? '<div class="text-xs font-bold uppercase tracking-wider opacity-80">' + esc(s.stat_label) + '</div>' : '') + '</div>'
          : '';
        const imgHtml = (s.image_url && lay !== "hero")
          ? '<div class="rounded-2xl overflow-hidden border border-current/15 bg-black/20 max-h-72"><img src="' + String(s.image_url).replace(/"/g, "&quot;") + '" alt="" class="w-full h-full object-cover" /></div>'
          : '';
        bodyHtml = statBlock + '<div class="grid gap-6 items-center ' + (imgHtml ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1') + '"><ul class="space-y-3">' + bulletsHtml + '</ul>' + imgHtml + '</div>';
      }
      const heroBgImg = (lay === "hero" && s.image_url)
        ? '<img src="' + String(s.image_url).replace(/"/g, "&quot;") + '" alt="" class="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none" />'
        : '';
      stage.innerHTML = heroBgImg +
        '<div class="relative z-10 space-y-1.5">' +
          '<h2 class="' + (lay === "hero" ? "text-3xl sm:text-5xl text-center" : "text-2xl sm:text-3xl") + ' font-extrabold tracking-tight">' + esc(s.title || "Slide") + '</h2>' +
          (s.subtitle ? '<p class="text-sm sm:text-base opacity-80 ' + (lay === "hero" ? "text-center" : "") + '">' + esc(s.subtitle) + '</p>' : '') +
        '</div>' +
        '<div class="relative z-10 my-auto py-4">' + bodyHtml + '</div>' +
        '<div class="relative z-10 flex items-center justify-between text-[11px] opacity-65 border-t border-current/15 pt-2">' +
          '<span>${safeTitle}</span>' +
          '<span class="font-mono">' + (idx + 1) + ' / ' + SLIDES.length + '</span>' +
        '</div>';
      notes.innerHTML = '<strong class="text-cyan-300 uppercase text-[10px] tracking-wider mr-2">Presenter Notes:</strong>' +
        (s.notes ? esc(s.notes) : "Use arrow keys or Next/Prev buttons to navigate slides.");
    }
    document.getElementById("prevBtn").onclick = () => { if (idx > 0) { idx--; render(); } };
    document.getElementById("nextBtn").onclick = () => { if (idx < SLIDES.length - 1) { idx++; render(); } };
    window.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === " ") { if (idx < SLIDES.length - 1) { idx++; render(); } }
      if (e.key === "ArrowLeft") { if (idx > 0) { idx--; render(); } }
    });
    render();
  </script>
</body>
</html>`;

    const saved = publishHtmlToRegistry({
      name: data.title,
      preview_html: html,
      slug: data.slug || `deck-${data.title}`,
    });

    return {
      slug: saved.slug,
      url: `/p/${saved.slug}`,
      updatedAt: saved.published_at,
    };
  });

function normalizeParsedSlides(rawSlides: any[], fallbackTopic: string): Slide[] {
  return rawSlides.map((s: any, idx: number) => {
    const layout = (s?.slide_layout ||
      (idx === 0 ? "hero" : idx % 3 === 1 ? "split" : idx % 3 === 2 ? "cards" : "standard")) as Slide["slide_layout"];
    const bullets =
      Array.isArray(s?.bullets) && s.bullets.length > 0
        ? s.bullets.map(String)
        : [`Key insight on ${s?.title || fallbackTopic}`];

    return {
      title: String(s?.title || fallbackTopic),
      subtitle: s?.subtitle ? String(s.subtitle) : undefined,
      bullets,
      notes: s?.notes ? String(s.notes) : `Presenter notes for ${s?.title || fallbackTopic}.`,
      slide_layout: layout,
      stat_number: s?.stat_number ? String(s.stat_number) : layout === "stats" ? "3.4x" : undefined,
      stat_label: s?.stat_label ? String(s.stat_label) : layout === "stats" ? `Measurable Impact in ${fallbackTopic}` : undefined,
      timeline_steps:
        Array.isArray(s?.timeline_steps) && s.timeline_steps.length > 0
          ? s.timeline_steps
          : layout === "timeline"
            ? [
                { date: "Phase 1", label: "Foundation", text: bullets[0]?.replace(/\*\*/g, "") || `Align ${fallbackTopic}` },
                { date: "Phase 2", label: "Execution", text: bullets[1]?.replace(/\*\*/g, "") || `Build & validate` },
                { date: "Phase 3", label: "Scale", text: bullets[2]?.replace(/\*\*/g, "") || `Launch & measure` },
              ]
            : undefined,
      comparison_columns:
        Array.isArray(s?.comparison_columns) && s.comparison_columns.length > 0
          ? s.comparison_columns
          : layout === "comparison"
            ? [
                { title: `Traditional ${fallbackTopic}`, points: ["Fragmented manual flow", "Higher latency", "Limited visibility"] },
                { title: `Modern ${fallbackTopic}`, points: bullets.slice(0, 3).map((b: string) => b.replace(/\*\*/g, "")), accent: "#38bdf8" },
              ]
            : undefined,
      quote_author: s?.quote_author ? String(s.quote_author) : undefined,
      quote_role: s?.quote_role ? String(s.quote_role) : undefined,
      visual_prompt: s?.visual_prompt ? String(s.visual_prompt) : undefined,
      image_url: typeof s?.image_url === "string" && s.image_url ? s.image_url : undefined,
      image_scale: typeof s?.image_scale === "number" ? s.image_scale : 85,
      image_size: s?.image_size || "medium",
      image_fit: s?.image_fit || "cover",
      image_align: s?.image_align || "center",
    };
  });
}

/** Edit an entire presentation deck coherently with a single AI instruction */
export const editPresentationDeck = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        id: z.string(),
        title: z.string().trim().min(1).max(200),
        slides: z.array(z.any()).min(1).max(20),
        instruction: z.string().trim().min(2).max(1200),
        model: z.enum(["myai", "terra"]).optional().default("myai"),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    const { askModel } = await import("@/lib/ai-providers.server");

    // Strip huge inline data URLs from prompt context to keep token budget lean & fast, then re-attach by slide index
    const originalImages = data.slides.map((s: any) =>
      typeof s?.image_url === "string" ? s.image_url : undefined,
    );
    const compactSlides = data.slides.map((s: any, idx: number) => ({
      index: idx,
      title: s?.title || "",
      subtitle: s?.subtitle || "",
      bullets: Array.isArray(s?.bullets) ? s.bullets : [],
      notes: s?.notes || "",
      slide_layout: s?.slide_layout || "standard",
      stat_number: s?.stat_number,
      stat_label: s?.stat_label,
      timeline_steps: s?.timeline_steps,
      comparison_columns: s?.comparison_columns,
      quote_author: s?.quote_author,
      quote_role: s?.quote_role,
      hasImage: Boolean(s?.image_url),
    }));

    const raw = await withTimeout(
      askModel(
        data.model || "myai",
        PRESENTATION_DECK_EDIT_TRAINING,
        `Current Deck Title: "${data.title}"\nCurrent Slides JSON:\n${JSON.stringify(compactSlides)}\n\nUser Deck-Wide Edit Instruction:\n"${data.instruction}"`,
        { jsonMode: true, allowTemplateFallback: false },
      ),
      28000,
      "",
    );

    const parsed = parseJsonObjectFromRaw(raw);
    if (!parsed || !Array.isArray(parsed.slides) || parsed.slides.length === 0) {
      throw new Error("Could not parse updated deck changes. Try a clearer editing instruction.");
    }

    const nextTitle = String(parsed.title || data.title).trim();
    const summary = String(parsed.summary || "Updated presentation slides according to your instructions.");
    const nextSlides = normalizeParsedSlides(parsed.slides, nextTitle).map((s, idx) => {
      if (!s.image_url && originalImages[idx]) {
        s.image_url = originalImages[idx];
      }
      return s;
    });

    try {
      await context.supabase
        .from("presentations")
        .update({ title: nextTitle, slides: nextSlides, updated_at: new Date().toISOString() })
        .eq("id", data.id);
    } catch {
      // fallback
    }

    const existing = getDeckFromStore(data.id);
    if (existing) {
      saveDeckToStore({
        ...existing,
        title: nextTitle,
        slides: nextSlides,
        updated_at: new Date().toISOString(),
      });
    } else {
      saveDeckToStore({
        id: data.id,
        user_id: context.userId || "guest-user",
        title: nextTitle,
        topic: nextTitle,
        slides: nextSlides,
        updated_at: new Date().toISOString(),
      });
    }

    return {
      id: data.id,
      title: nextTitle,
      slides: nextSlides,
      summary,
    };
  });

/** Extract & convert an uploaded presentation screenshot/image into a full editable Myaipro deck */
export const importAndEditPresentationFromImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        imageDataUrl: z.string().min(20).max(8_000_000),
        editInstruction: z.string().trim().max(1000).optional(),
        targetTopic: z.string().trim().max(300).optional(),
        slideCount: z.number().int().min(3).max(12).optional().default(5),
        style: z.string().optional().default("photorealistic"),
        includeImages: z.boolean().optional().default(true),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    const { askVisionCode } = await import("@/lib/ai-providers.server");

    const userPrompt = [
      `Analyze the uploaded presentation / slide screenshot carefully and convert it into an editable ${data.slideCount}-slide presentation deck for My AI Pro's Midnight Navy Presentation Editor.`,
      data.targetTopic ? `Target topic / brand override: "${data.targetTopic}".` : "",
      data.editInstruction
        ? `User Edit / Restyle Instructions: "${data.editInstruction}".`
        : "Upgrade structure, make Slide 1 mirror and elevate the uploaded slide's core message in My AI Pro's dark navy & cobalt-blue visual system, and expand subsequent slides into a cohesive deck.",
      `Target slide count: ${data.slideCount} slides.`,
    ]
      .filter(Boolean)
      .join("\n");

    let title = data.targetTopic?.trim() || "Imported Presentation Deck";
    let slides: Slide[] = [];

    try {
      const raw = await withTimeout(
        askVisionCode(
          IMAGE_TO_PRESENTATION_TRAINING,
          userPrompt,
          [data.imageDataUrl],
          { jsonMode: true, allowTemplateFallback: false },
        ),
        30000,
        "",
      );

      const parsed = parseJsonObjectFromRaw(raw);
      if (parsed && Array.isArray(parsed.slides) && parsed.slides.length > 0) {
        if (parsed.title) title = String(parsed.title).trim();
        slides = normalizeParsedSlides(parsed.slides, title).slice(0, data.slideCount);
      }
    } catch (err) {
      console.warn("Vision image-to-presentation notice:", err);
    }

    if (slides.length === 0) {
      const fallbackTopic = data.targetTopic?.trim() || data.editInstruction?.slice(0, 80) || "My AI Pro Multimodal Presentation";
      title = fallbackTopic;
      slides = createStructuredSlides(fallbackTopic, data.slideCount);
    }

    if (data.includeImages !== false) {
      const stylePrompt =
        data.style === "minimalist"
          ? "Minimalist dark midnight-navy studio editorial visual, crisp cobalt accent light, 16:9, no text"
          : data.style === "3d_render"
            ? "3D glass and obsidian sapphire render, luminous blue rim light, 16:9, no text"
            : "High-resolution dark midnight-navy editorial visual, glowing cobalt blue depth, 16:9, no text";

      await Promise.all(
        slides.slice(0, 6).map(async (slide, idx) => {
          try {
            const imgUrl = await withTimeout(
              generateImageWithQwen21(
                `${slide.visual_prompt || `Editorial illustration for "${slide.title}"`}. ${stylePrompt}`,
                { aspectRatio: "16:9", speedOptimized: true, style: data.style },
              ).catch(() => ""),
              14000,
              "",
            );
            slide.image_url = imgUrl || generateEditorialSlideSvg(slide.title, title, idx);
            slide.image_scale = 85;
            slide.image_size = "medium";
            slide.image_fit = "cover";
            slide.image_align = "center";
          } catch {
            slide.image_url = generateEditorialSlideSvg(slide.title, title, idx);
            slide.image_scale = 85;
            slide.image_size = "medium";
            slide.image_fit = "cover";
            slide.image_align = "center";
          }
        }),
      );
    }

    const deckId = crypto.randomUUID();
    const newDeck: DeckRecord = {
      id: deckId,
      user_id: context.userId || "guest-user",
      title,
      topic: data.targetTopic || data.editInstruction || title,
      slides,
      updated_at: new Date().toISOString(),
    };

    try {
      const { data: row, error } = await context.supabase
        .from("presentations")
        .insert({
          id: deckId,
          user_id: context.userId,
          title,
          topic: newDeck.topic,
          slides,
        })
        .select("id")
        .single();
      if (!error && row?.id) {
        saveDeckToStore(newDeck);
        return { id: row.id, title, slides };
      }
    } catch {
      // fallback
    }

    saveDeckToStore(newDeck);
    return { id: deckId, title, slides };
  });
