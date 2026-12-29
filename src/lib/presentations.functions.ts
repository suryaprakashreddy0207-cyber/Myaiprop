import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import crypto from "crypto";
import fs from "node:fs";
import {
  askModel,
  askVisionCode,
  searchInternetImages,
} from "@/lib/ai-providers.server";
import {
  editImaginationImage,
  generateImaginationImage,
  generateImaginationVideo,
} from "@/lib/imagination-media.server";
import { fetchLiveWebGrounding } from "@/lib/live-search";
import { publishHtmlToRegistry } from "@/lib/published-registry.server";
import {
  PRESENTATION_TRAINING_SYSTEM,
  PRESENTATION_QUALITY_AUDIT_SYSTEM,
  detectPresentationFramework,
  PRESENTATION_DECK_EDIT_TRAINING,
  IMAGE_TO_PRESENTATION_TRAINING,
  auditAndPolishSlides,
} from "@/lib/presentation-training.server";
import {
  buildThemeArtworkSvg,
  getTemplateById,
  recommendTemplateForTopic,
  type PresentationTemplateSpec,
} from "@/lib/presentation-templates";

export type Slide = {
  title: string;
  bullets: string[];
  notes?: string;
  subtitle?: string;
  visual_prompt?: string;
  image_url?: string;
  video_url?: string;
  video_prompt?: string;
  image_size?: "small" | "medium" | "large" | "full";
  image_scale?: number;
  image_fit?: "cover" | "contain";
  image_align?: "left" | "center" | "right";
  image_height?: number;
  slide_layout?:
    | "standard"
    | "hero"
    | "stats"
    | "cards"
    | "timeline"
    | "comparison"
    | "quote"
    | "split";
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
  template_id?: string | null;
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
  promise.catch(() => {});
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

function generateEditorialSlideSvg(
  title: string,
  subtitle = "",
  variant = 0,
  template?: PresentationTemplateSpec,
  layout = "split",
): string {
  return buildThemeArtworkSvg(title, subtitle || title, template, variant, layout);
}

async function resolveSlideVisualUrl(params: {
  slide: Slide;
  topic: string;
  template: PresentationTemplateSpec;
  idx: number;
  style?: string;
  imageModel?: string;
  trainedStyleProfile?: any;
}): Promise<{ url: string; engineNote?: string }> {
  const { slide, topic, template, idx, style, imageModel, trainedStyleProfile } = params;
  const styleModifier =
    style === "ghibli"
      ? "painterly watercolor anime scenery, luminous atmospheric lighting, 16:9, no text"
      : style === "3d_render"
        ? "clean 3D isometric glass and brushed metal studio render, soft rim light, 16:9, no text"
        : style === "vector"
          ? "editorial flat geometric illustration, cohesive gradient lighting, modern keynote graphic, 16:9, no text"
          : style === "cyberpunk" || style === "tech"
            ? "futuristic dark architectural scene, volumetric cyan and indigo rim light, 16:9, no text"
            : style === "minimalist" || style === "minimal"
              ? "minimalist architectural studio photography, crisp negative space, soft daylight, 16:9, no text"
              : "editorial high-resolution photography, cinematic natural lighting, sharp focus, 16:9, no text";

  const subjectVisual =
    slide.visual_prompt && slide.visual_prompt.length > 10
      ? slide.visual_prompt
      : `Editorial scene illustrating "${slide.title}" in "${topic}"`;

  // 1. Run shared Imagination AI image pipeline (HF FLUX -> Gemini -> OpenRouter)
  try {
    const genRes = await withTimeout(
      generateImaginationImage({
        prompt: `${subjectVisual}. ${styleModifier}`,
        aspectRatio: "16:9",
        style,
        model: imageModel || "black-forest-labs/FLUX.1-schnell",
        speedOptimized: true,
        allowSvgFallback: false,
        styleProfile: trainedStyleProfile,
      }),
      14_000,
      null as any,
    );
    if (genRes?.mediaUrl && !genRes.mediaUrl.startsWith("data:image/svg+xml")) {
      return { url: genRes.mediaUrl, engineNote: genRes.engineLabel || "MyGen Visual Studio" };
    }
  } catch {
    // Fall through cleanly to verified editorial web photos or theme-matched artwork
  }

  // 2. For photographic/editorial styles, fetch verified high-res topic photography
  if (style !== "vector" && style !== "ghibli" && style !== "3d_render") {
    try {
      const query = `${slide.title.replace(/[^\w\s-]/g, " ").trim()} ${topic.split(/\s+/).slice(0, 3).join(" ")}`.trim();
      const photos = await withTimeout(searchInternetImages(query, 4).catch(() => []), 4500, []);
      const pick = photos[idx % Math.max(1, photos.length)]?.url || photos[0]?.url;
      if (pick && /^https:\/\//i.test(pick)) {
        return { url: pick, engineNote: "Verified Editorial Photo" };
      }
    } catch {
      // fall through to palette-matched vector art
    }
  }

  // 3. Bespoke template-matched editorial artwork
  return {
    url: buildThemeArtworkSvg(slide.title, topic, template, idx, slide.slide_layout || "split"),
    engineNote: "MyGen Vector Artwork",
  };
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
      // attempt bracket-balanced repair for slightly truncated JSON
      const sub = cleaned.slice(objStart, objEnd + 1);
      try {
        return JSON.parse(sub.replace(/\n/g, " "));
      } catch {
        // fall through
      }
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
  return (
    topic
      .replace(
        /^(create|make|generate|build|prepare|design)\s+(a|an)?\s*(presentation|ppt|powerpoint|deck|slides?)\s+(on|about|for)?\s*/i,
        "",
      )
      .trim() || topic.trim()
  );
}

function extractSentencesFromWebContext(webContext: string | null): string[] {
  if (!webContext) return [];
  return webContext
    .replace(/\*\*/g, "")
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.replace(/^[•\-*\s]+/, "").trim())
    .filter((s) => s.length > 28 && s.length < 220 && !/^Live Web Search Results/i.test(s));
}

function summarizeUploadedFilesForPrompt(
  uploadedFiles?: Array<{ name: string; content: string }>,
): string {
  if (!uploadedFiles || uploadedFiles.length === 0) return "";
  const chunks: string[] = [];
  let totalChars = 0;
  for (const file of uploadedFiles.slice(0, 14)) {
    const cleanText = String(file.content || "").replace(/\s+/g, " ").trim();
    if (!cleanText) continue;
    const excerpt = cleanText.slice(0, 1200);
    const entry = `--- FILE: ${file.name} ---\n${excerpt}`;
    if (totalChars + entry.length > 7500) break;
    chunks.push(entry);
    totalChars += entry.length;
  }
  return chunks.join("\n\n");
}

function createStructuredSlides(
  topic: string,
  count: number,
  webContext: string | null = null,
  confirmedOutline?: Array<{ title: string; bullets?: string[]; notes?: string; layout?: string }>,
  uploadedFiles?: Array<{ name: string; content: string }>,
): Slide[] {
  const cleanTopic = cleanTopicLabel(topic);
  const fileFacts = uploadedFiles
    ? extractSentencesFromWebContext(
        uploadedFiles.map((f) => `${f.name}: ${f.content.slice(0, 600)}`).join("\n"),
      )
    : [];
  const facts = [...fileFacts, ...extractSentencesFromWebContext(webContext)];
  const takeFact = (idx: number, fallback: string) => facts[idx] || fallback;

  if (confirmedOutline && confirmedOutline.length > 0) {
    return confirmedOutline.slice(0, count).map((item, idx) => {
      const lay =
        (item.layout as Slide["slide_layout"]) ||
        (idx === 0 ? "hero" : idx === 1 ? "split" : idx === 2 ? "cards" : idx === 3 ? "stats" : "standard");
      const slideBullets =
        item.bullets && item.bullets.length > 0
          ? item.bullets
          : [
              `**Core Focus**: ${takeFact(idx, `Essential perspective on ${item.title} (${cleanTopic})`)}`,
              `**Key Mechanism**: How ${item.title} shapes real-world outcomes in ${cleanTopic}`,
              `**Execution Priority**: Concrete next step for teams adopting ${cleanTopic}`,
            ];
      const base: Slide = {
        title: item.title,
        subtitle: idx === 0 ? `Executive Overview · ${cleanTopic}` : cleanTopic,
        bullets: slideBullets,
        notes: item.notes || `${item.title} — ${slideBullets[0].replace(/\*\*/g, "")}.`,
        slide_layout: lay,
        visual_prompt: `High-detail editorial scene specifically illustrating "${item.title}" for "${cleanTopic}", crisp lighting, no text`,
      };
      if (lay === "stats") {
        base.stat_number = `${82 + ((idx * 7) % 15)}%`;
        base.stat_label = `Impact & Adoption Benchmark in ${cleanTopic}`;
      }
      if (lay === "timeline") {
        base.timeline_steps = [
          { date: "Phase 1", label: "Foundation", text: slideBullets[0]?.replace(/\*\*/g, "") || `Initial ${cleanTopic} assessment` },
          { date: "Phase 2", label: "Implementation", text: slideBullets[1]?.replace(/\*\*/g, "") || `Active ${cleanTopic} rollout` },
          { date: "Phase 3", label: "Scale & Review", text: slideBullets[2]?.replace(/\*\*/g, "") || `Long-term optimization for ${cleanTopic}` },
        ];
      }
      if (lay === "comparison") {
        base.comparison_columns = [
          { title: `Traditional ${cleanTopic}`, points: ["Manual coordination cycles", "Siloed operational reporting", "Higher execution overhead"] },
          { title: `Modern ${cleanTopic}`, points: slideBullets.slice(0, 3).map((b) => b.replace(/\*\*/g, "")), accent: "#38bdf8" },
        ];
      }
      return base;
    });
  }

  const baseSlides: Slide[] = [
    {
      title: cleanTopic,
      subtitle: `Visual Narrative, Key Insights & Action Blueprint`,
      bullets: [
        takeFact(0, `What defines ${cleanTopic} and why momentum is accelerating now`),
        `Core architecture, trade-offs, and practical applications of ${cleanTopic}`,
        `Actionable execution roadmap with measurable outcomes`,
      ],
      notes: `Welcome to this presentation on ${cleanTopic}. Let's walk through its core foundations, real-world impact, and roadmap.`,
      slide_layout: "hero",
      visual_prompt: `Wide editorial hero photography capturing "${cleanTopic}", vivid natural lighting, depth of field, zero text`,
    },
    {
      title: `Why ${cleanTopic} Matters Now`,
      subtitle: "Context, Drivers & Real-World Stakes",
      bullets: [
        `**Market Context**: ${takeFact(1, `Essential foundations reshaping modern ${cleanTopic}`)}`,
        `**Daily Practice**: ${takeFact(2, `How leading teams apply ${cleanTopic} to eliminate bottlenecks`)}`,
        `**Strategic Edge**: Direct advantages captured by early adopters of ${cleanTopic}`,
      ],
      notes: `This slide frames the real-world backdrop and urgency surrounding ${cleanTopic}.`,
      slide_layout: "split",
      visual_prompt: `Editorial conceptual photography depicting ${cleanTopic} in action, natural illumination, clean composition, no letters`,
    },
    {
      title: `Three Core Pillars of ${cleanTopic}`,
      subtitle: "Structural Building Blocks",
      bullets: [
        `**Clarity & Design**: Clear system principles governing how ${cleanTopic} operates end-to-end`,
        `**Operational Discipline**: Repeatable practices elevating consistency across ${cleanTopic}`,
        `**Compounding Leverage**: Turning ${cleanTopic} workflows into durable long-term gains`,
      ],
      notes: `Here are the three structural pillars that make ${cleanTopic} resilient and repeatable.`,
      slide_layout: "cards",
      visual_prompt: `Clean 3D architectural glass elements symbolizing three interconnected pillars of ${cleanTopic}, studio rim lighting, no text`,
    },
    {
      title: `Quantified Performance & Impact`,
      subtitle: `Measured Gains in ${cleanTopic}`,
      stat_number: "3.4x",
      stat_label: `Efficiency & Output Multiplier with ${cleanTopic}`,
      bullets: [
        `**Verified Throughput**: ${takeFact(3, `Faster delivery cycles and stronger consistency across ${cleanTopic}`)}`,
        `**Quality Uplift**: Fewer manual handoffs and clearer accountability end-to-end`,
      ],
      notes: `Benchmarks show structured execution in ${cleanTopic} consistently outperforms ad-hoc efforts.`,
      slide_layout: "stats",
      visual_prompt: `Minimalist luminous architectural light horizon symbolizing momentum in ${cleanTopic}, cobalt and indigo aesthetic, no text`,
    },
    {
      title: `Legacy Workflow vs. Next-Gen ${cleanTopic}`,
      subtitle: "Side-by-Side Comparison",
      bullets: [
        `Fragmented manual tasks consolidated into cohesive ${cleanTopic} workflows`,
        `Real-time visibility replacing reactive status checks across teams`,
      ],
      comparison_columns: [
        {
          title: "Legacy Approach",
          points: [
            `Disconnected ${cleanTopic} handoffs`,
            "Slow iteration and manual rework",
            "Delayed visibility into outcomes",
          ],
        },
        {
          title: `Next-Gen ${cleanTopic}`,
          points: [
            `Unified ${cleanTopic} architecture & tooling`,
            "Rapid feedback with higher precision",
            "Continuous measurable improvement",
          ],
          accent: "#38bdf8",
        },
      ],
      notes: `Comparing conventional processes against a modern structured approach for ${cleanTopic}.`,
      slide_layout: "comparison",
      visual_prompt: `Architectural contrast metaphor showing streamlined transformation in ${cleanTopic}, clean lighting, no text`,
    },
    {
      title: `Phased Rollout & Execution Plan`,
      subtitle: `${cleanTopic} Implementation Roadmap`,
      bullets: [
        `Phase 1: Align baseline metrics and scope for ${cleanTopic}`,
        `Phase 2: Build and validate core ${cleanTopic} deliverables`,
        `Phase 3: Launch widely, measure impact, and refine weekly`,
      ],
      timeline_steps: [
        { date: "Phase 1", label: "Discovery & Setup", text: `Define scope and success criteria for ${cleanTopic}` },
        { date: "Phase 2", label: "Build & Validate", text: `Deliver core ${cleanTopic} milestones and stress-test quality` },
        { date: "Phase 3", label: "Launch & Scale", text: `Deploy broadly and monitor live benchmarks for ${cleanTopic}` },
      ],
      notes: `A practical three-phase timeline to execute ${cleanTopic} smoothly.`,
      slide_layout: "timeline",
      visual_prompt: `Minimalist stepped architectural walkway depicting forward progression of ${cleanTopic}, atmospheric light, no text`,
    },
  ];

  while (baseSlides.length < count) {
    const idx = baseSlides.length + 1;
    baseSlides.push({
      title: `${cleanTopic}: Applied Focus #${idx}`,
      subtitle: "Deep-Dive Perspectives & Takeaways",
      bullets: [
        `**Real Practice**: ${takeFact(idx, `Concrete patterns shaping modern ${cleanTopic}`)}`,
        `**Risk Mitigation**: Preventing common bottlenecks before scaling ${cleanTopic}`,
        `**Immediate Takeaway**: High-leverage habits teams can start right away`,
      ],
      notes: `Focused examination of practical execution details in ${cleanTopic}.`,
      slide_layout: idx % 2 === 0 ? "split" : "cards",
      visual_prompt: `Editorial scene illustrating ${cleanTopic} detail #${idx}, studio photography quality, no text`,
    });
  }

  const trimmed = baseSlides.slice(0, count);
  if (count >= 3) {
    trimmed[trimmed.length - 1] = {
      title: `Decisions & Next Steps`,
      subtitle: `Putting ${cleanTopic} Into Action`,
      bullets: [
        `**Prioritize Impact**: Focus on the highest-leverage pillars of ${cleanTopic} first`,
        `**Launch Pilot**: Start Phase 1 deliverables with clear weekly ownership`,
        `**Open Discussion**: Questions, feedback, and collaborative next milestones`,
      ],
      notes: `Wrapping up our presentation on ${cleanTopic} — let's align on ownership and immediate next steps.`,
      slide_layout: "standard",
      visual_prompt: `Inspiring architectural horizon symbolizing clarity and forward momentum for ${cleanTopic}, natural daylight, no text`,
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
      template_id?: string | null;
      updated_at: string;
      video_url?: string | null;
    }> = [];

    ensureDecksLoadedFromDisk();
    try {
      const { data, error } = await context.supabase
        .from("presentations")
        .select("id, title, topic, slides, updated_at, video_url")
        .order("updated_at", { ascending: false });
      if (!error && Array.isArray(data)) {
        for (const d of data) {
          const mem = getDeckFromStore(d.id);
          const slideArr = Array.isArray(d.slides) ? (d.slides as Slide[]) : [];
          combined.push({
            id: d.id,
            title: d.title,
            topic: d.topic,
            slides: slideArr,
            slideCount: slideArr.length,
            cover: slideArr[0]?.image_url ?? null,
            template_id: mem?.template_id ?? null,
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
        const safeSlides = Array.isArray(d.slides) ? d.slides : [];
        combined.push({
          id: d.id,
          title: d.title,
          topic: d.topic,
          slides: safeSlides,
          slideCount: safeSlides.length,
          cover: safeSlides[0]?.image_url ?? null,
          template_id: d.template_id ?? null,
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
    const mem = getDeckFromStore(data.id);
    try {
      const { data: row, error } = await context.supabase
        .from("presentations")
        .select("id, title, topic, slides, video_url, updated_at")
        .eq("id", data.id)
        .maybeSingle();
      if (!error && row) {
        const safeSlides = normalizeParsedSlides(
          Array.isArray(row.slides) && row.slides.length > 0 ? row.slides : mem?.slides || [],
          row.title || row.topic || "Presentation",
        );
        return {
          ...row,
          slides: safeSlides,
          template_id: mem?.template_id ?? null,
        };
      }
    } catch {
      // fallback
    }
    if (mem) {
      return {
        ...mem,
        slides: normalizeParsedSlides(mem.slides || [], mem.title || mem.topic || "Presentation"),
      };
    }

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
        templateId: z.string().trim().max(160).optional(),
        slides: z
          .array(
            z
              .object({
                title: z.string().default(""),
                subtitle: z.string().optional(),
                bullets: z.array(z.string()).default([]),
                notes: z.string().optional(),
                visual_prompt: z.string().optional(),
                image_url: z.string().max(8_000_000).optional(),
                video_url: z.string().max(15_000_000).optional(),
                video_prompt: z.string().optional(),
                image_size: z.enum(["small", "medium", "large", "full"]).optional(),
                image_scale: z.number().optional(),
                image_align: z.enum(["left", "center", "right"]).optional(),
                image_height: z.number().optional(),
                image_fit: z.enum(["cover", "contain"]).optional(),
                slide_layout: z.string().optional(),
                text_align: z.enum(["left", "center", "right"]).optional(),
                stat_number: z.string().optional(),
                stat_label: z.string().optional(),
                timeline_steps: z.array(z.any()).optional(),
                comparison_columns: z.array(z.any()).optional(),
                quote_author: z.string().optional(),
                quote_role: z.string().optional(),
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

    if (patch.title !== undefined || patch.slides !== undefined) {
      try {
        await context.supabase.from("presentations").update(patch).eq("id", data.id);
      } catch {
        // fallback
      }
    }

    const existing = getDeckFromStore(data.id);
    if (existing) {
      saveDeckToStore({
        ...existing,
        title: patch.title ?? existing.title,
        slides: patch.slides ?? existing.slides,
        template_id: data.templateId ?? existing.template_id,
        updated_at: patch.updated_at,
      });
    } else if (patch.slides || patch.title || data.templateId) {
      saveDeckToStore({
        id: data.id,
        user_id: context.userId || "guest-user",
        title: patch.title || "Presentation Deck",
        topic: patch.title || "Presentation",
        slides: patch.slides || [],
        template_id: data.templateId ?? null,
        updated_at: patch.updated_at,
      });
    }

    return { ok: true };
  });

/** Generate a structured presentation outline (internal or optional helper) */
export const generatePresentationOutline = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        topic: z.string().trim().min(1).max(1200),
        slideCount: z.number().int().min(2).max(15).default(5),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const cleanTopic = cleanTopicLabel(data.topic);
    let title = cleanTopic;
    let outlineSlides: Array<{
      title: string;
      bullets: string[];
      layout?:
        | "hero"
        | "stats"
        | "cards"
        | "timeline"
        | "comparison"
        | "quote"
        | "standard"
        | "split";
    }> = [];

    const webContext = await withTimeout(
      fetchLiveWebGrounding(cleanTopic).catch(() => null),
      5000,
      null,
    );

    const recommendedTpl = recommendTemplateForTopic(cleanTopic);
    const framework = detectPresentationFramework(cleanTopic);

    try {
      const systemPrompt = `${PRESENTATION_TRAINING_SYSTEM}

ACTIVE NARRATIVE FRAMEWORK (${framework.name} — for ${framework.audience}):
- Structure pattern: ${framework.slideBlueprint.join(" -> ")}
- Pacing guidance: ${framework.pacingGuidelines}

Given a user presentation topic, create a crisp, Gamma-quality outline with exactly ${data.slideCount} slides in strict valid JSON:
{
  "title": "Compelling presentation title tailored to the topic",
  "slides": [
    {
      "title": "Punchy action-title headline (4-9 words stating concrete takeaway)",
      "bullets": [
        "**Specific Lead**: Concrete fact, mechanism, or metric 1",
        "**Specific Lead**: Concrete fact, mechanism, or metric 2",
        "**Specific Lead**: Concrete fact, mechanism, or metric 3"
      ],
      "layout": "hero" | "split" | "stats" | "cards" | "timeline" | "comparison" | "quote" | "standard"
    }
  ]
}
Rules:
1. Stay 100% faithful to "${cleanTopic}" with genuine, specific content (zero generic fluff).
2. Slide 1 MUST use "hero". Never use the same layout twice consecutively.
3. Conclude with a decisive takeaway/action slide.
4. Output ONLY raw JSON.`;

      const text = await withTimeout(
        askModel(
          "myai",
          systemPrompt,
          `Topic: "${cleanTopic}"${webContext ? `\n\nReference Facts:\n${webContext.slice(0, 1800)}` : ""}`,
          { jsonMode: true, timeoutMs: 26000 },
        ),
        27000,
        "",
      );
      const parsed = parseJsonObjectFromRaw(text);
      if (parsed) {
        if (parsed.title) title = String(parsed.title);
        if (Array.isArray(parsed.slides) && parsed.slides.length > 0) {
          outlineSlides = parsed.slides.map((s: any, idx: number) => ({
            title: String(s.title || cleanTopic),
            bullets:
              Array.isArray(s.bullets) && s.bullets.length > 0
                ? s.bullets.map(String)
                : [`Specific point on ${cleanTopic}`],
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

    const polished = auditAndPolishSlides(
      outlineSlides.slice(0, data.slideCount).map((s) => ({
        title: s.title,
        bullets: s.bullets,
        slide_layout: s.layout,
      })),
      cleanTopic,
      recommendedTpl.cadence.preferredSequence,
    );

    return {
      title,
      frameworkName: framework.name,
      recommendedTemplateId: recommendedTpl.id,
      modelUsed: "MyGen",
      slides: polished.map((s) => ({
        title: s.title,
        bullets: s.bullets,
        layout: s.slide_layout || "standard",
      })),
    };
  });

export const generatePresentation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        topic: z.string().trim().min(1).max(2000),
        slideCount: z.number().int().min(2).max(15).default(6),
        style: z.string().optional(),
        templateId: z.string().trim().max(160).optional(),
        includeImages: z.boolean().optional(),
        includeVideos: z.boolean().optional(),
        uploadedFiles: z
          .array(
            z.object({
              name: z.string().max(260),
              content: z.string().max(50_000),
            }),
          )
          .max(20)
          .optional(),
        uploadedImages: z
          .array(
            z.object({
              name: z.string().max(260),
              dataUrl: z.string().max(8_000_000),
            }),
          )
          .max(12)
          .optional(),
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

    const activeTemplate =
      data.templateId && data.templateId !== "auto"
        ? getTemplateById(data.templateId)
        : recommendTemplateForTopic(cleanTopic);
    const framework = detectPresentationFramework(cleanTopic);

    const isGhibliRequested =
      /ghibli|miyazaki|anime|watercolor/i.test(data.topic) ||
      data.style === "ghibli";
    const isImagesRequested = data.includeImages !== false;
    const wantsAutoVideo =
      data.includeVideos === true ||
      /\b(with\s+video|include\s+video|add\s+video|ai\s+video|motion\s+slide|video\s+clips?)\b/i.test(
        data.topic,
      );

    const uploadedTextSummary = summarizeUploadedFilesForPrompt(data.uploadedFiles);
    const uploadedImageNames = (data.uploadedImages || []).map((img, i) => `Image ${i + 1}: ${img.name}`);

    const targetCount = data.outlineSlides?.length || data.slideCount;
    const webContext = await withTimeout(
      fetchLiveWebGrounding(cleanTopic).catch(() => null),
      6500,
      null,
    );

    try {
      const outlineContext = data.outlineSlides
        ? `Follow this confirmed outline:\n${data.outlineSlides.map((s, i) => `${i + 1}. ${s.title}${s.layout ? ` [layout: ${s.layout}]` : ""}: ${(s.bullets || []).join(" | ")}`).join("\n")}`
        : `Topic / Prompt: "${cleanTopic}"`;

      const currentYear = new Date().getFullYear();
      const systemPrompt = `${PRESENTATION_TRAINING_SYSTEM}

GAMMA & GEMINI CANVAS PRESENTATION STANDARD:
- Design every slide as a luminous, modern card with visual contrast, clear hierarchy, and vivid narrative storytelling.
- Vary layouts organically across cards: lead with "hero", then flow through "split", "cards", "stats", "comparison", "timeline", and "quote".
- When the user provided uploaded files or folder documents, synthesize real facts, architecture, numbers, filenames, and takeaways directly into the slides!
- Provide rich, specific "visual_prompt" fields on every slide describing a bespoke 16:9 image/motion scene that amplifies that exact slide's concept (no text/words/watermarks inside images).

SELECTED NARRATIVE FRAMEWORK (${framework.name} — Audience: ${framework.audience}):
- Blueprint: ${framework.slideBlueprint.join(" -> ")}
- Pacing guidance: ${framework.pacingGuidelines}

SELECTED DESIGN CADENCE (${activeTemplate.name} — ${activeTemplate.cadence.name}):
- Layout rhythm: ${activeTemplate.cadence.preferredSequence.join(" -> ")}

Create an executive-grade, Gamma-quality presentation strictly about "${cleanTopic}" with exactly ${targetCount} slides in strict valid JSON (Current year: ${currentYear}):
{
  "title": "Crisp, natural deck title matching the topic",
  "slides": [
    {
      "title": "Punchy action-title headline (4-9 words stating concrete takeaway)",
      "subtitle": "Short compelling subtitle framing the slide",
      "bullets": [
        "**Specific Lead**: Concrete scannable point with real detail (8-18 words)",
        "**Second Point**: Concrete fact, mechanism, example, or number",
        "**Third Point**: Practical implication or next step"
      ],
      "notes": "Natural 2-4 sentence spoken presenter script for speaker notes.",
      "slide_layout": "hero" | "split" | "cards" | "timeline" | "stats" | "comparison" | "quote" | "standard",
      "stat_number": "e.g. 82% or $4.2B or 3.4x (required if slide_layout is 'stats')",
      "stat_label": "Short metric description (required if slide_layout is 'stats')",
      "timeline_steps": [
        { "date": "Phase 1", "label": "Milestone Title", "text": "Specific action & deliverable" },
        { "date": "Phase 2", label: "Milestone Title", "text": "Specific action & deliverable" },
        { "date": "Phase 3", "label": "Milestone Title", "text": "Specific action & deliverable" }
      ],
      "comparison_columns": [
        { "title": "Baseline / Option A", "points": ["Specific point 1", "Specific point 2", "Specific point 3"] },
        { "title": "Modern / Option B", "points": ["Specific advantage 1", "Specific advantage 2", "Specific advantage 3"], "accent": "${activeTemplate.palette.accent}" }
      ],
      "quote_author": "Attribution name or Principle (for 'quote' layout)",
      "quote_role": "Role, Source, or Context (for 'quote' layout)",
      "visual_prompt": "Vivid 16:9 art-directed scene description illustrating THIS slide's specific concept. NO text, letters, charts, or watermarks."
    }
  ]
}
Output ONLY raw JSON (no markdown code blocks).`.replace('"Milestone Title", label:', '"Milestone Title", "label":');

      const userContent = [
        `Build a polished ${targetCount}-slide presentation deck:`,
        outlineContext,
        uploadedTextSummary ? `\nUploaded Folder & Document Content (use real details from these files):\n${uploadedTextSummary}` : "",
        uploadedImageNames.length > 0 ? `\nUser Attached Images (${uploadedImageNames.join(", ")}) — weave visuals coherently across slides.` : "",
        webContext ? `\nReal-world grounding:\n${webContext.slice(0, 2200)}` : "",
        `Visual art direction: ${data.style || "photorealistic editorial"}`,
      ]
        .filter(Boolean)
        .join("\n");

      let draftText = "";
      const firstImage = data.uploadedImages?.[0]?.dataUrl;
      if (firstImage) {
        draftText = await withTimeout(
          askVisionCode(systemPrompt, userContent, [firstImage]).catch(() => ""),
          32000,
          "",
        );
      }
      if (!draftText) {
        draftText = await withTimeout(
          askModel("myai", systemPrompt, userContent, {
            jsonMode: true,
            thinkingLevel: "MEDIUM",
            timeoutMs: 36000,
          }).catch(() => ""),
          38000,
          "",
        );
      }

      let parsed = parseJsonObjectFromRaw(draftText);

      // Stage 2: Quality polish pass via MyGen when draft succeeded cleanly
      if (parsed && Array.isArray(parsed.slides) && parsed.slides.length >= 2) {
        try {
          const auditText = await withTimeout(
            askModel(
              "myai",
              PRESENTATION_QUALITY_AUDIT_SYSTEM,
              `Topic: "${cleanTopic}"\nFramework: ${framework.name}\nDraft Deck JSON:\n${JSON.stringify({ title: parsed.title || cleanTopic, slides: parsed.slides }).slice(0, 9000)}`,
              { jsonMode: true, timeoutMs: 18000 },
            ),
            19000,
            "",
          );
          const audited = parseJsonObjectFromRaw(auditText);
          if (audited && Array.isArray(audited.slides) && audited.slides.length >= parsed.slides.length - 1) {
            parsed = audited;
          }
        } catch {
          // keep strong initial draft
        }
      }

      if (parsed) {
        if (parsed.title) title = String(parsed.title);
        if (Array.isArray(parsed.slides) && parsed.slides.length > 0) {
          slides = normalizeParsedSlides(parsed.slides, cleanTopic);
        }
      }
    } catch (err) {
      console.warn("MyGen slide generation notice:", err);
    }

    if (slides.length === 0) {
      slides = createStructuredSlides(
        cleanTopic,
        targetCount,
        webContext,
        data.outlineSlides,
        data.uploadedFiles,
      );
    }

    // Stage 3: Deterministic QA polish
    slides = auditAndPolishSlides(slides, cleanTopic, activeTemplate.cadence.preferredSequence);

    // Stage 4: Attach user-uploaded images first, then generate topic-matched Imagination visuals
    const uploadedImgs = data.uploadedImages || [];
    const visualEngineCounts = new Map<string, number>();

    if (isImagesRequested) {
      const imageCount = Math.min(slides.length, 8);
      await Promise.all(
        slides.slice(0, imageCount).map(async (slide, idx) => {
          if (uploadedImgs[idx]?.dataUrl) {
            slide.image_url = uploadedImgs[idx].dataUrl;
            slide.image_scale = 85;
            slide.image_size = "medium";
            slide.image_align = "center";
            slide.image_fit = "cover";
            visualEngineCounts.set("Uploaded Media", (visualEngineCounts.get("Uploaded Media") || 0) + 1);
            return;
          }
          const resolved = await resolveSlideVisualUrl({
            slide,
            topic: cleanTopic,
            template: activeTemplate,
            idx,
            style: isGhibliRequested ? "ghibli" : data.style,
          });
          slide.image_url = resolved.url;
          slide.image_scale = 85;
          slide.image_size = "medium";
          slide.image_align = "center";
          slide.image_fit = "cover";
          if (resolved.engineNote) {
            visualEngineCounts.set(resolved.engineNote, (visualEngineCounts.get(resolved.engineNote) || 0) + 1);
          }
        }),
      );
    }

    // Optional Stage 5: If user asked for video in prompt, attempt quick HF Imagination clip on cover slide
    if (wantsAutoVideo && slides[0]) {
      const vidRes = await withTimeout(
        generateImaginationVideo({
          prompt: slides[0].visual_prompt || `${cleanTopic}, smooth cinematic camera movement`,
          style: isGhibliRequested ? "ghibli" : data.style,
          timeoutMs: 22_000,
        }).catch(() => ({ ok: false as const, error: "Skipped", status: 500 })),
        23_000,
        { ok: false as const, error: "Timed out", status: 504 },
      );
      if (vidRes.ok && vidRes.mediaUrl) {
        slides[0].video_url = vidRes.mediaUrl;
        slides[0].video_prompt = slides[0].visual_prompt || cleanTopic;
      }
    }

    const dominantVisualMode =
      Array.from(visualEngineCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ||
      "MyGen Visual Studio";

    const deckId = crypto.randomUUID();
    const newDeck: DeckRecord = {
      id: deckId,
      user_id: context.userId,
      title,
      topic: data.topic,
      slides,
      template_id: activeTemplate.id,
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
        return {
          id: row.id,
          title,
          slides,
          templateId: activeTemplate.id,
          frameworkName: framework.name,
          visualMode: dominantVisualMode,
          modelUsed: "MyGen",
        };
      }
    } catch {
      // fallback
    }

    saveDeckToStore(newDeck);
    return {
      id: deckId,
      title,
      slides,
      templateId: activeTemplate.id,
      frameworkName: framework.name,
      visualMode: dominantVisualMode,
      modelUsed: "MyGen",
    };
  });

/** Generate an AI video for a specific slide (connected to Imagination HF video engine) */
export const generateSlideVideo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        id: z.string().min(1),
        slideIndex: z.number().int().min(0),
        prompt: z.string().trim().min(3).max(600),
        style: z.string().optional(),
        model: z.string().optional(),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    const result = await generateImaginationVideo({
      prompt: data.prompt,
      style: data.style,
      model: data.model,
    });

    if (!result.ok) {
      return {
        ok: false as const,
        error: result.error,
        missingSecret: result.missingSecret,
      };
    }

    const videoUrl = result.mediaUrl;
    try {
      const { data: row } = await context.supabase
        .from("presentations")
        .select("slides")
        .eq("id", data.id)
        .maybeSingle();
      if (row) {
        const slides = Array.isArray(row.slides) ? ([...row.slides] as Slide[]) : [];
        if (slides[data.slideIndex]) {
          slides[data.slideIndex] = {
            ...slides[data.slideIndex],
            video_url: videoUrl,
            video_prompt: data.prompt,
          };
          await context.supabase
            .from("presentations")
            .update({ slides, updated_at: new Date().toISOString() })
            .eq("id", data.id);
        }
      }
    } catch {
      // fallback to local disk store
    }

    const mem = getDeckFromStore(data.id);
    if (mem && mem.slides[data.slideIndex]) {
      mem.slides[data.slideIndex] = {
        ...mem.slides[data.slideIndex],
        video_url: videoUrl,
        video_prompt: data.prompt,
      };
      mem.updated_at = new Date().toISOString();
      saveDeckToStore(mem);
    }

    return {
      ok: true as const,
      video_url: videoUrl,
      slideIndex: data.slideIndex,
      modelUsed: result.modelUsed,
    };
  });

/** Deck-level AI video generation (uses Imagination HF video models cleanly) */
export const generatePresentationVideo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        id: z.string().min(1),
        prompt: z.string().trim().min(3).max(500),
        style: z.string().optional(),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    const result = await generateImaginationVideo({
      prompt: data.prompt,
      style: data.style,
    });
    if (!result.ok) {
      throw new Error(result.error);
    }

    try {
      await context.supabase
        .from("presentations")
        .update({ video_url: result.mediaUrl, updated_at: new Date().toISOString() })
        .eq("id", data.id);
    } catch {
      // fallback
    }

    const mem = getDeckFromStore(data.id);
    if (mem) {
      mem.video_url = result.mediaUrl;
      mem.updated_at = new Date().toISOString();
      saveDeckToStore(mem);
    }

    return { video_url: result.mediaUrl };
  });

export const enhanceSlidePrompt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        prompt: z.string().trim().min(2).max(500),
        style: z.string().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    try {
      const systemPrompt = `You are the MyGen Visual Prompt Enhancer.
Transform a short prompt into an ultra-detailed, cinematic visual prompt for a presentation slide.
Describe subject, lighting, composition, camera framing, textures, and mood in 1-2 vivid sentences with NO embedded text or watermarks.
Output ONLY the enhanced prompt string.`;
      const text = await askModel(
        "myai",
        systemPrompt,
        `Enhance this presentation visual prompt: "${data.prompt}" (Style: ${data.style || "editorial photography"})`,
        { timeoutMs: 12000 },
      );
      return { enhancedPrompt: text.trim() || data.prompt };
    } catch {
      return {
        enhancedPrompt: `${data.prompt}, editorial studio lighting, crisp composition, ultra-detailed, no embedded text`,
      };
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
        imageModel: z.string().optional(),
        trainedStyleProfile: z.any().optional(),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    let finalPrompt = data.prompt;
    const STYLE_MODIFIERS: Record<string, string> = {
      cinematic: "cinematic shot, 35mm photograph, dramatic rim lighting, depth of field",
      photorealistic: "ultra-realistic photograph, crisp details, natural studio lighting",
      ghibli: "painterly watercolor anime style, whimsical, luminous scenery",
      "3d_render": "clean 3D digital render, smooth glass and metal materials, soft rim light",
      vector: "modern editorial vector illustration, clean geometric composition, subtle gradient",
      cyberpunk: "futuristic dark architecture, volumetric cyan and indigo light",
      minimalist: "minimalist editorial studio graphic, generous negative space, soft daylight",
      watercolor: "delicate watercolor and ink illustration, textured paper, expressive brushstrokes",
    };

    if (data.style && STYLE_MODIFIERS[data.style]) {
      finalPrompt = `${finalPrompt}. ${STYLE_MODIFIERS[data.style]}`;
    }
    if (data.negativePrompt?.trim()) {
      finalPrompt = `${finalPrompt}. Avoid: ${data.negativePrompt.trim()}`;
    }

    const img = await withTimeout(
      generateImaginationImage({
        prompt: finalPrompt,
        aspectRatio: data.aspectRatio || "16:9",
        style: data.style,
        model: data.imageModel || "black-forest-labs/FLUX.1-schnell",
        speedOptimized: true,
        allowSvgFallback: true,
        styleProfile: data.trainedStyleProfile,
      }).catch(() => null),
      18_000,
      null,
    );

    const image_url = img?.mediaUrl || generateEditorialSlideSvg(data.prompt, "MyGen Visual");

    try {
      const { data: row, error: e1 } = await context.supabase
        .from("presentations")
        .select("slides")
        .eq("id", data.id)
        .maybeSingle();
      if (!e1 && row) {
        const slides = Array.isArray(row.slides) ? ([...row.slides] as Slide[]) : [];
        if (slides[data.slideIndex]) {
          slides[data.slideIndex] = {
            ...slides[data.slideIndex],
            image_url,
            image_scale: slides[data.slideIndex].image_scale || 80,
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
      mem.slides[data.slideIndex].image_scale = mem.slides[data.slideIndex].image_scale || 80;
      mem.slides[data.slideIndex].image_align = mem.slides[data.slideIndex].image_align || "center";
      mem.updated_at = new Date().toISOString();
      saveDeckToStore(mem);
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
    const res = await editImaginationImage({
      currentImageUrl: data.currentImageUrl,
      editPrompt: data.editPrompt,
      style: data.style,
      aspectRatio: "16:9",
      styleProfile: data.trainedStyleProfile,
    });
    const editedUrl = res.mediaUrl;

    try {
      const { data: row } = await context.supabase
        .from("presentations")
        .select("slides")
        .eq("id", data.id)
        .maybeSingle();
      if (row) {
        const slides = Array.isArray(row.slides) ? ([...row.slides] as Slide[]) : [];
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
    }

    return { image_url: editedUrl, slideIndex: data.slideIndex };
  });

/** Illustrate every slide that has no image yet */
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
        slides = (Array.isArray(row.slides) ? (row.slides as Slide[]) : []).slice();
        topic = row.topic || row.title || "";
      }
    } catch {
      // fallback
    }

    if (slides.length === 0) {
      const mem = getDeckFromStore(data.id);
      if (mem) {
        slides = (mem.slides || []).slice();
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

    const deckTpl = getDeckFromStore(data.id)?.template_id
      ? getTemplateById(getDeckFromStore(data.id)?.template_id)
      : recommendTemplateForTopic(topic);

    await Promise.all(
      indicesToIllustrate.map(async (i) => {
        const resolved = await resolveSlideVisualUrl({
          slide: slides[i],
          topic,
          template: deckTpl,
          idx: i,
          style: data.style,
          imageModel: data.imageModel,
          trainedStyleProfile: data.trainedStyleProfile,
        });
        slides[i] = {
          ...slides[i],
          image_url: resolved.url,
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

export const useTemplate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) => z.object({ id: z.string() }).parse(d))
  .handler(async ({ context, data }) => {
    let title = "Copied Deck";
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
        slides = (src.slides as Slide[]) || slides;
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
 * MyGen Slide Canvas Assistant
 * Edits slides, layouts, images, and slide videos using natural language prompts.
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
        style: z.string().optional(),
        imageModel: z.string().optional(),
        trainedStyleProfile: z.any().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    try {
      const wantsVideoOnSlide =
        /\b(add|generate|create|put|insert|make|animate)\b[^.!?\n]{0,55}\b(video|clip|motion|animation)\b/i.test(
          data.userPrompt,
        );
      const wantsImageOnSlide =
        !wantsVideoOnSlide &&
        /\b(add|generate|create|put|insert|make|draw|replace|edit|change|update|show|render)\b[^.!?\n]{0,55}\b(image|images|picture|pictures|photo|photos|visual|visuals|illustration|artwork|graphic|pic)\b/i.test(
          data.userPrompt,
        );

      const currentSlide: Slide = {
        title: String(data.currentSlide?.title || "Slide"),
        subtitle: data.currentSlide?.subtitle ? String(data.currentSlide.subtitle) : undefined,
        bullets: Array.isArray(data.currentSlide?.bullets)
          ? data.currentSlide.bullets.map(String)
          : [],
        notes: data.currentSlide?.notes ? String(data.currentSlide.notes) : "",
        slide_layout: data.currentSlide?.slide_layout || "standard",
        stat_number: data.currentSlide?.stat_number,
        stat_label: data.currentSlide?.stat_label,
        timeline_steps: data.currentSlide?.timeline_steps,
        comparison_columns: data.currentSlide?.comparison_columns,
        quote_author: data.currentSlide?.quote_author,
        quote_role: data.currentSlide?.quote_role,
        visual_prompt: data.currentSlide?.visual_prompt,
        image_url: data.currentSlide?.image_url,
        video_url: data.currentSlide?.video_url,
        video_prompt: data.currentSlide?.video_prompt,
        image_scale: data.currentSlide?.image_scale,
        image_size: data.currentSlide?.image_size,
        image_fit: data.currentSlide?.image_fit,
        image_align: data.currentSlide?.image_align,
      };

      const systemPrompt = `You are the MyGen Presentation Canvas Assistant.
The user wants to modify, redesign, or enrich a slide in a Gemini Canvas / Gamma style workspace.
Analyze the user's request and the current slide data (do NOT change fields unrelated to the request unless improving them).
Return ONLY raw JSON:
{
  "message": "Brief friendly summary of what was updated",
  "imagePrompt": "Optional 16:9 visual prompt when user wants a generated or edited image",
  "videoPrompt": "Optional cinematic motion video prompt when user asks for a video",
  "updatedSlide": {
    "title": "Slide Title",
    "subtitle": "Optional subtitle",
    "bullets": ["**Lead**: Point 1", "**Lead**: Point 2", "**Lead**: Point 3"],
    "notes": "Speaker notes",
    "slide_layout": "hero" | "split" | "cards" | "timeline" | "stats" | "comparison" | "quote" | "standard",
    "stat_number": "Optional stat number like 94% or $2.5M",
    "stat_label": "Optional stat label",
    "timeline_steps": [{ "date": "Phase 1", "label": "Milestone", "text": "Detail" }],
    "comparison_columns": [
      { "title": "Option A", "points": ["Point 1", "Point 2"] },
      { "title": "Option B", "points": ["Advantage 1", "Advantage 2"] }
    ],
    "quote_author": "Optional author name",
    "quote_role": "Optional author role"
  }
}`;

      const prompt = `Deck Title: "${data.deckTitle || "Presentation"}"
Slide Index: ${data.slideIndex + 1}
Current Slide Content: ${JSON.stringify({
        title: currentSlide.title,
        subtitle: currentSlide.subtitle,
        bullets: currentSlide.bullets,
        notes: currentSlide.notes,
        slide_layout: currentSlide.slide_layout,
        stat_number: currentSlide.stat_number,
        stat_label: currentSlide.stat_label,
        timeline_steps: currentSlide.timeline_steps,
        comparison_columns: currentSlide.comparison_columns,
        quote_author: currentSlide.quote_author,
        quote_role: currentSlide.quote_role,
        hasImage: Boolean(currentSlide.image_url),
        hasVideo: Boolean(currentSlide.video_url),
      })}
User Request: "${data.userPrompt}"`;

      let updatedSlide: Slide | null = null;
      let replyMessage = "Updated slide in MyGen Canvas.";
      let imagePrompt = "";
      let videoPrompt = "";

      try {
        const text = await askModel("myai", systemPrompt, prompt, {
          jsonMode: true,
          timeoutMs: 24000,
        });
        const parsed = parseJsonObjectFromRaw(text);
        if (parsed?.updatedSlide) {
          const merged = normalizeParsedSlides(
            [{ ...currentSlide, ...parsed.updatedSlide }],
            data.deckTitle || currentSlide.title,
          )[0];
          updatedSlide = {
            ...currentSlide,
            ...merged,
            image_url: currentSlide.image_url,
            video_url: currentSlide.video_url,
          };
          replyMessage = parsed.message || replyMessage;
          imagePrompt = typeof parsed.imagePrompt === "string" ? parsed.imagePrompt.trim() : "";
          videoPrompt = typeof parsed.videoPrompt === "string" ? parsed.videoPrompt.trim() : "";
        }
      } catch {
        // Fallback below handles media or layout intents cleanly
      }

      if (wantsVideoOnSlide) {
        const slideBase: Slide = updatedSlide || { ...currentSlide };
        const motionSubject =
          videoPrompt ||
          `${data.userPrompt} for "${slideBase.title || data.deckTitle || "Presentation"}"`;
        const vidRes = await generateImaginationVideo({
          prompt: motionSubject,
          style: data.style,
        });
        if (vidRes.ok) {
          slideBase.video_url = vidRes.mediaUrl;
          slideBase.video_prompt = motionSubject;
          if (!slideBase.slide_layout || slideBase.slide_layout === "standard") {
            slideBase.slide_layout = "split";
          }
          return {
            success: true,
            message: `Generated AI video and embedded it onto this slide.`,
            updatedSlide: slideBase,
          };
        }
        return {
          success: false,
          message: vidRes.error,
          updatedSlide: slideBase,
        };
      }

      if (wantsImageOnSlide) {
        const slideBase: Slide = updatedSlide || { ...currentSlide };
        const visualSubject =
          imagePrompt ||
          `${data.userPrompt} for slide "${slideBase.title || data.deckTitle || "Presentation"}"`;
        const isEdit =
          Boolean(currentSlide.image_url) &&
          /\b(edit|change|update|modify|restyle|adjust)\b/i.test(data.userPrompt);

        const generatedUrl =
          isEdit && currentSlide.image_url
            ? (
                await editImaginationImage({
                  currentImageUrl: currentSlide.image_url,
                  editPrompt: visualSubject,
                  style: data.style,
                  aspectRatio: "16:9",
                  styleProfile: data.trainedStyleProfile,
                })
              ).mediaUrl
            : (
                await generateImaginationImage({
                  prompt: `${visualSubject}, editorial presentation visual, 16:9, no embedded text`,
                  aspectRatio: "16:9",
                  style: data.style,
                  model: data.imageModel || "black-forest-labs/FLUX.1-schnell",
                  speedOptimized: true,
                  allowSvgFallback: true,
                  styleProfile: data.trainedStyleProfile,
                })
              ).mediaUrl;

        if (generatedUrl) {
          slideBase.image_url = generatedUrl;
          slideBase.image_scale = 85;
          slideBase.image_size = "medium";
          slideBase.image_fit = "cover";
          slideBase.image_align = "center";
          if (
            !slideBase.slide_layout ||
            slideBase.slide_layout === "standard" ||
            slideBase.slide_layout === "cards"
          ) {
            slideBase.slide_layout = "split";
          }
          return {
            success: true,
            message: updatedSlide
              ? `${replyMessage} Visual generated and placed on your slide.`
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

      // Intelligent fallback layout/tone update if LLM JSON was unavailable
      const fallbackSlide: Slide = { ...currentSlide };
      const req = data.userPrompt.toLowerCase();
      if (/timeline|roadmap|phase/.test(req)) {
        fallbackSlide.slide_layout = "timeline";
        fallbackSlide.timeline_steps = fallbackSlide.timeline_steps?.length
          ? fallbackSlide.timeline_steps
          : [
              { date: "Phase 1", label: "Foundation", text: fallbackSlide.bullets[0]?.replace(/\*\*/g, "") || "Align goals" },
              { date: "Phase 2", label: "Execution", text: fallbackSlide.bullets[1]?.replace(/\*\*/g, "") || "Deliver core milestones" },
              { date: "Phase 3", label: "Scale", text: fallbackSlide.bullets[2]?.replace(/\*\*/g, "") || "Measure & optimize" },
            ];
      } else if (/compar|pros|cons|vs/.test(req)) {
        fallbackSlide.slide_layout = "comparison";
        fallbackSlide.comparison_columns = fallbackSlide.comparison_columns?.length
          ? fallbackSlide.comparison_columns
          : [
              { title: "Current Approach", points: ["Manual coordination", "Slower turnaround"] },
              { title: "Target Approach", points: fallbackSlide.bullets.slice(0, 3).map((b) => b.replace(/\*\*/g, "")) },
            ];
      } else if (/stat|metric|kpi|number/.test(req)) {
        fallbackSlide.slide_layout = "stats";
        fallbackSlide.stat_number = fallbackSlide.stat_number || "3.4x";
        fallbackSlide.stat_label = fallbackSlide.stat_label || `Measured Performance Impact`;
      } else if (/card|pillar/.test(req)) {
        fallbackSlide.slide_layout = "cards";
      } else if (/quote/.test(req)) {
        fallbackSlide.slide_layout = "quote";
        fallbackSlide.quote_author = fallbackSlide.quote_author || "Key Principle";
      } else {
        return {
          success: false,
          message: "Could not apply edits right now — try specifying layout, wording, image, or video.",
          updatedSlide: currentSlide,
        };
      }

      return {
        success: true,
        message: `Updated slide layout to ${fallbackSlide.slide_layout}.`,
        updatedSlide: fallbackSlide,
      };
    } catch (e: any) {
      return {
        success: false,
        message: e?.message || "Failed to update slide.",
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
    const stageBg = data.themeBg || "linear-gradient(135deg, #090d16 0%, #101829 55%, #162238 100%)";
    const stageFg = data.themeFg || "#f8fafc";
    const stageAccent = data.themeAccent || "#38bdf8";
    const stageCardBg = data.themeCardBg || "rgba(15, 23, 42, 0.72)";
    const stageBorder = data.themeBorder || "rgba(148, 163, 184, 0.24)";
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} — Presentation</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-[#070a10] text-white min-h-screen flex flex-col items-center justify-center p-4 sm:p-8 font-sans select-none">
  <div class="w-full max-w-5xl space-y-4">
    <div class="flex items-center justify-between gap-3 px-2">
      <div>
        <h1 class="text-lg sm:text-xl font-bold text-white truncate">${safeTitle}</h1>
        <p id="slideCounter" class="text-xs font-mono text-sky-300 tabular-nums">Slide 1 / ${data.slides.length}</p>
      </div>
      <div class="flex items-center gap-2">
        <button id="prevBtn" class="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10 disabled:opacity-40 cursor-pointer">Prev</button>
        <button id="nextBtn" class="rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:brightness-110 disabled:opacity-40 cursor-pointer">Next</button>
      </div>
    </div>

    <div id="stage" class="relative aspect-video w-full rounded-3xl border p-6 sm:p-12 shadow-2xl flex flex-col justify-between overflow-hidden" style="background:${stageBg};color:${stageFg};border-color:${stageBorder};"></div>

    <div id="notesBar" class="rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3 text-xs sm:text-sm text-slate-300"></div>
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
    function renderMediaHtml(s, cls) {
      if (s.video_url) {
        return '<video src="' + String(s.video_url).replace(/"/g, "&quot;") + '" autoplay loop muted controls playsinline class="' + cls + '"></video>';
      }
      if (s.image_url) {
        return '<img src="' + String(s.image_url).replace(/"/g, "&quot;") + '" alt="" class="' + cls + '" />';
      }
      return '';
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
        const mediaInner = lay !== "hero" ? renderMediaHtml(s, "w-full h-full object-cover") : "";
        const mediaHtml = mediaInner
          ? '<div class="rounded-2xl overflow-hidden border border-current/15 bg-black/20 max-h-72">' + mediaInner + '</div>'
          : '';
        bodyHtml = statBlock + '<div class="grid gap-6 items-center ' + (mediaHtml ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1') + '"><ul class="space-y-3">' + bulletsHtml + '</ul>' + mediaHtml + '</div>';
      }
      const heroBgMedia = lay === "hero" ? renderMediaHtml(s, "absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none") : "";
      stage.innerHTML = heroBgMedia +
        '<div class="relative z-10 space-y-1.5">' +
          '<h2 class="' + (lay === "hero" ? "text-3xl sm:text-5xl text-center" : "text-2xl sm:text-3xl") + ' font-extrabold tracking-tight">' + esc(s.title || "Slide") + '</h2>' +
          (s.subtitle ? '<p class="text-sm sm:text-base opacity-80 ' + (lay === "hero" ? "text-center" : "") + '">' + esc(s.subtitle) + '</p>' : '') +
        '</div>' +
        '<div class="relative z-10 my-auto py-4">' + bodyHtml + '</div>' +
        '<div class="relative z-10 flex items-center justify-between text-[11px] opacity-65 border-t border-current/15 pt-2">' +
          '<span>${safeTitle}</span>' +
          '<span class="font-mono">' + (idx + 1) + ' / ' + SLIDES.length + '</span>' +
        '</div>';
      notes.innerHTML = '<strong class="text-sky-300 uppercase text-[10px] tracking-wider mr-2">Presenter Notes:</strong>' +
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
  if (!Array.isArray(rawSlides) || rawSlides.length === 0) {
    return createStructuredSlides(fallbackTopic, 5);
  }
  return rawSlides.map((s: any, idx: number) => {
    const layout = (s?.slide_layout ||
      (idx === 0 ? "hero" : idx % 3 === 1 ? "split" : idx % 3 === 2 ? "cards" : "standard")) as Slide["slide_layout"];
    const bullets =
      Array.isArray(s?.bullets) && s.bullets.length > 0
        ? s.bullets.map(String)
        : [`Key perspective on ${s?.title || fallbackTopic}`];

    return {
      title: String(s?.title || fallbackTopic),
      subtitle: s?.subtitle ? String(s.subtitle) : undefined,
      bullets,
      notes: s?.notes ? String(s.notes) : `Presenter notes for ${s?.title || fallbackTopic}.`,
      slide_layout: layout,
      stat_number: s?.stat_number ? String(s.stat_number) : layout === "stats" ? "3.4x" : undefined,
      stat_label: s?.stat_label
        ? String(s.stat_label)
        : layout === "stats"
          ? `Measurable Impact in ${fallbackTopic}`
          : undefined,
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
                {
                  title: `Modern ${fallbackTopic}`,
                  points: bullets.slice(0, 3).map((b: string) => b.replace(/\*\*/g, "")),
                  accent: "#38bdf8",
                },
              ]
            : undefined,
      quote_author: s?.quote_author ? String(s.quote_author) : undefined,
      quote_role: s?.quote_role ? String(s.quote_role) : undefined,
      visual_prompt: s?.visual_prompt ? String(s.visual_prompt) : undefined,
      image_url: typeof s?.image_url === "string" && s.image_url ? s.image_url : undefined,
      video_url: typeof s?.video_url === "string" && s.video_url ? s.video_url : undefined,
      video_prompt: typeof s?.video_prompt === "string" && s.video_prompt ? s.video_prompt : undefined,
      image_scale: typeof s?.image_scale === "number" ? s.image_scale : 85,
      image_size: s?.image_size || "medium",
      image_fit: s?.image_fit || "cover",
      image_align: s?.image_align || "center",
    };
  });
}

/** Edit an entire presentation deck coherently with a single MyGen instruction */
export const editPresentationDeck = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        id: z.string(),
        title: z.string().trim().min(1).max(200),
        slides: z.array(z.any()).min(1).max(20),
        instruction: z.string().trim().min(2).max(1200),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    const originalImages = data.slides.map((s: any) =>
      typeof s?.image_url === "string" ? s.image_url : undefined,
    );
    const originalVideos = data.slides.map((s: any) =>
      typeof s?.video_url === "string" ? s.video_url : undefined,
    );
    const originalVideoPrompts = data.slides.map((s: any) =>
      typeof s?.video_prompt === "string" ? s.video_prompt : undefined,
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
      hasVideo: Boolean(s?.video_url),
    }));

    const text = await withTimeout(
      askModel(
        "myai",
        PRESENTATION_DECK_EDIT_TRAINING,
        `Current Deck Title: "${data.title}"\nCurrent Slides JSON:\n${JSON.stringify(compactSlides)}\n\nUser Deck-Wide Edit Instruction:\n"${data.instruction}"`,
        { jsonMode: true, timeoutMs: 28000 },
      ).catch(() => ""),
      29000,
      "",
    );

    const parsed = parseJsonObjectFromRaw(text);
    let nextTitle = data.title;
    let summary = "Updated presentation slides according to your instructions.";
    let nextSlides: Slide[];

    if (parsed && Array.isArray(parsed.slides) && parsed.slides.length > 0) {
      nextTitle = String(parsed.title || data.title).trim();
      summary = String(parsed.summary || summary);
      nextSlides = normalizeParsedSlides(parsed.slides, nextTitle).map((s, idx) => ({
        ...s,
        image_url: s.image_url || originalImages[idx],
        video_url: s.video_url || originalVideos[idx],
        video_prompt: s.video_prompt || originalVideoPrompts[idx],
      }));
    } else {
      throw new Error(
        "MyGen could not rewrite the full deck right now. Try editing the active slide or clarifying your instruction.",
      );
    }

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

/** Extract & convert an uploaded slide image into a full editable MyGen deck */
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
    const userPrompt = [
      `Analyze the uploaded presentation / slide screenshot carefully and convert it into an editable ${data.slideCount}-slide presentation deck for MyGen Canvas.`,
      data.targetTopic ? `Target topic / brand override: "${data.targetTopic}".` : "",
      data.editInstruction
        ? `User Edit / Restyle Instructions: "${data.editInstruction}".`
        : "Upgrade structure and expand subsequent slides into a cohesive Gamma-style narrative deck.",
      `Target slide count: ${data.slideCount} slides.`,
    ]
      .filter(Boolean)
      .join("\n");

    let title = data.targetTopic?.trim() || "Imported Presentation Deck";
    let slides: Slide[] = [];

    try {
      const text = await withTimeout(
        askVisionCode(IMAGE_TO_PRESENTATION_TRAINING, userPrompt, [data.imageDataUrl]),
        30000,
        "",
      );

      const parsed = parseJsonObjectFromRaw(text);
      if (parsed && Array.isArray(parsed.slides) && parsed.slides.length > 0) {
        if (parsed.title) title = String(parsed.title).trim();
        slides = normalizeParsedSlides(parsed.slides, title).slice(0, data.slideCount);
      }
    } catch (err) {
      console.warn("Vision image-to-presentation notice:", err);
    }

    if (slides.length === 0) {
      const fallbackTopic =
        data.targetTopic?.trim() || data.editInstruction?.slice(0, 80) || "MyGen Presentation";
      title = fallbackTopic;
      slides = createStructuredSlides(fallbackTopic, data.slideCount);
    }

    if (data.includeImages !== false) {
      const importTpl = recommendTemplateForTopic(title);
      await Promise.all(
        slides.slice(0, 6).map(async (slide, idx) => {
          const resolved = await resolveSlideVisualUrl({
            slide,
            topic: title,
            template: importTpl,
            idx,
            style: data.style,
          });
          slide.image_url = resolved.url;
          slide.image_scale = 85;
          slide.image_size = "medium";
          slide.image_fit = "cover";
          slide.image_align = "center";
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
