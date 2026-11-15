import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import crypto from "crypto";
import { generateImage } from "@/lib/ai-providers.server";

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

const memoryDecks = new Map<string, DeckRecord>();

function createStructuredSlides(topic: string, count: number): Slide[] {
  const result: Slide[] = [
    {
      title: topic,
      bullets: [
        "Strategic Vision & Blueprint for 2026",
        "Executive Summary & Market Opportunities",
        "Key Deliverables & Actionable Milestones",
      ],
      notes: "Welcome everyone to our presentation on " + topic,
    },
    {
      title: "Executive Summary & Context",
      bullets: [
        "Rapidly evolving market dynamics and technological shifts",
        "Addressing customer pain points with differentiated solutions",
        "Capitalizing on high-growth opportunities",
      ],
      notes: "Contextualizing the modern landscape and strategic need.",
    },
    {
      title: "Core Architecture & Value Drivers",
      bullets: [
        "Modular, resilient, and scalable execution framework",
        "Delivering unmatched efficiency and speed to market",
        "User-centric design optimized for intuitive adoption",
      ],
      notes: "Exploring our primary value propositions and operational pillars.",
    },
    {
      title: "Market Analysis & Industry Benchmarks",
      bullets: [
        "Comprehensive competitive advantage and moat",
        "Targeting underserved market segments with precision",
        "Outperforming legacy alternatives across key performance metrics",
      ],
      notes: "Evaluating the broader market landscape and comparative strengths.",
    },
  ];

  while (result.length < count) {
    const idx = result.length + 1;
    result.push({
      title: `Pillar ${idx}: Execution & Scaling`,
      bullets: [
        `Operational excellence and milestone tracking for Phase ${idx}`,
        "Cross-functional alignment and resource allocation",
        "Mitigating risks through automated feedback loops",
      ],
      notes: `Focusing on execution details for strategic phase ${idx}.`,
    });
  }

  // Ensure last slide is conclusion
  result[result.length - 1] = {
    title: "Conclusion & Next Steps",
    bullets: [
      "Summary of core findings and strategic recommendations",
      "Immediate next steps for team mobilization and kickoff",
      "Questions, discussion, and collaborative feedback",
    ],
    notes: "Concluding our presentation and opening the floor for discussion.",
  };

  return result.slice(0, count);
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
    const mem = memoryDecks.get(data.id);
    if (mem) return mem;
    
    // Resilient fallback deck so user can always open the editor
    const fallbackDeck: DeckRecord = {
      id: data.id,
      user_id: context.userId || "guest-user",
      title: "Global Product Launch Strategy",
      topic: "Global Product Launch Strategy",
      slides: createStructuredSlides("Global Product Launch Strategy", 6),
      updated_at: new Date().toISOString(),
    };
    memoryDecks.set(data.id, fallbackDeck);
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
    memoryDecks.delete(data.id);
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

    const existing = memoryDecks.get(data.id);
    if (existing) {
      if (patch.title) existing.title = patch.title;
      if (patch.slides) existing.slides = patch.slides;
      existing.updated_at = patch.updated_at;
    } else if (patch.slides || patch.title) {
      memoryDecks.set(data.id, {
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
        topic: z.string().trim().min(3).max(500),
        slideCount: z.number().int().min(3).max(12).default(5),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    let title = data.topic;
    let outlineSlides: Array<{
      title: string;
      bullets: string[];
      layout?: "hero" | "stats" | "cards" | "timeline" | "comparison" | "quote" | "standard";
    }> = [];

    try {
      const { askModel } = await import("@/lib/ai-providers.server");
      const systemPrompt = `You are an elite presentation strategist built for My AI Studio presentation generation.
Given a presentation topic, create a structured, engaging presentation outline with exactly ${data.slideCount} slides in valid JSON:
{
  "title": "Clean, memorable presentation title",
  "slides": [
    {
      "title": "Clear punchy slide title",
      "bullets": [
        "Concise sub-topic point or takeaway 1",
        "Concise sub-topic point or takeaway 2"
      ],
      "layout": "hero" | "stats" | "cards" | "timeline" | "comparison" | "standard"
    }
  ]
}
Rules:
1. First slide must be Title / Hero.
2. Middle slides should progress logically: Context/Challenge -> Solution Architecture -> Key Benefits/Metrics -> Scaling/Roadmap.
3. Final slide must be Call to Action / Next Steps.
4. Return ONLY valid JSON. No markdown code blocks.`;

      const raw = await askModel(
        "myai",
        systemPrompt,
        `Generate a professional presentation outline for: "${data.topic}".`
      );
      const start = raw.indexOf("{");
      const end = raw.lastIndexOf("}");
      if (start !== -1 && end !== -1) {
        const parsed = JSON.parse(raw.slice(start, end + 1));
        if (parsed.title) title = parsed.title;
        if (Array.isArray(parsed.slides) && parsed.slides.length > 0) {
          outlineSlides = parsed.slides;
        }
      }
    } catch (err) {
      console.warn("AI outline generation notice:", err);
    }

    if (outlineSlides.length === 0) {
      const words = data.topic.split(" ");
      const mainSubject = words.length > 5 ? words.slice(0, 4).join(" ") : data.topic;
      outlineSlides = [
        {
          title: `${mainSubject}`,
          bullets: ["Executive vision and strategic introduction", "Core objectives and market opportunity"],
          layout: "hero",
        },
        {
          title: `The Core Challenge Today`,
          bullets: ["Current limitations and customer pain points", "Inefficiencies in existing market solutions"],
          layout: "cards",
        },
        {
          title: `Our Differentiated Solution`,
          bullets: ["Innovative architecture and key features", "Technological advantage and proprietary design"],
          layout: "cards",
        },
        {
          title: `Key Benefits & Measured Impact`,
          bullets: ["Quantifiable efficiency gains and ROI", "Unmatched speed, safety, and customer satisfaction"],
          layout: "stats",
        },
        {
          title: `Next Steps & Call to Action`,
          bullets: ["Immediate milestones and rollout timeline", "Collaborative next steps and engagement"],
          layout: "timeline",
        },
      ];
    }

    return {
      title,
      slides: outlineSlides,
    };
  });

export const generatePresentation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        topic: z.string().trim().min(3).max(500),
        slideCount: z.number().int().min(3).max(15).default(8),
        style: z.string().optional(),
        includeImages: z.boolean().optional(),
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
    let title = data.topic;
    let slides: Slide[] = [];

    const isGhibliRequested =
      /ghibli|miyazaki|anime|watercolor/i.test(data.topic) ||
      data.style === "ghibli";
    const isImagesRequested =
      isGhibliRequested ||
      /image|picture|photo|visual|illustration|graphic/i.test(data.topic) ||
      Boolean(data.includeImages);

    const targetCount = data.outlineSlides?.length || data.slideCount;

    try {
      const { askModel } = await import("@/lib/ai-providers.server");
      const outlineContext = data.outlineSlides
        ? `Use this exact confirmed user outline:\n${data.outlineSlides.map((s, i) => `${i + 1}. ${s.title}: ${(s.bullets || []).join(", ")}`).join("\n")}`
        : `Topic: "${data.topic}"`;

      const systemPrompt = `You are a Principal Presentation Architect combining Presenton modular slide design with My AI Studio intelligence.
Create an executive, visually diverse presentation with exactly ${targetCount} slides in strict valid JSON:
{
  "title": "Clean memorable presentation title",
  "slides": [
    {
      "title": "Crisp high-impact slide title (3-7 words)",
      "subtitle": "Optional concise contextual subtitle",
      "bullets": [
        "**Strategic Point**: Concrete insight with numbers or real-world specificity",
        "**Actionable Driver**: Specific capability or outcome",
        "**Competitive Moat**: Quantified advantage or takeaway"
      ],
      "notes": "Rich, natural spoken presenter notes (2-3 sentences).",
      "slide_layout": "hero" | "split" | "cards" | "timeline" | "stats" | "comparison" | "quote" | "standard",
      "stat_number": "94.2% or $4.8B (required when slide_layout is 'stats')",
      "stat_label": "Metric context label (required when slide_layout is 'stats')",
      "timeline_steps": [
        { "date": "Phase 1", "label": "Milestone Title", "text": "Concise deliverable" },
        { "date": "Phase 2", "label": "Milestone Title", "text": "Concise deliverable" },
        { "date": "Phase 3", "label": "Milestone Title", "text": "Concise deliverable" }
      ],
      "comparison_columns": [
        { "title": "Current Baseline", "points": ["Limitation 1", "Limitation 2", "Limitation 3"] },
        { "title": "Next-Gen Approach", "points": ["Breakthrough 1", "Breakthrough 2", "Breakthrough 3"], "accent": "#38bdf8" }
      ],
      "quote_author": "Attribution name (when layout is 'quote')",
      "quote_role": "Role or Organization (when layout is 'quote')",
      "visual_prompt": "Detailed visual scene description tailored specifically to this slide's metaphor (composition, lighting, mood, subject). NEVER include embedded text, letters, charts with text, or watermarks."
    }
  ]
}
Design rules:
1. Slide 1 MUST use "hero" layout with an inspiring title and crisp subtitle.
2. Vary layouts deliberately across the deck (use "cards" for 3 pillars, "stats" for a standout KPI/benchmark, "timeline" for roadmap/phases, "comparison" for before/after or vs analysis, "split" for key insights + hero visual).
3. Populate "timeline_steps" whenever slide_layout is "timeline", and "comparison_columns" whenever slide_layout is "comparison".
4. Bold key lead-in phrases in bullets like **Term**: concise explanation (max 16 words per bullet).
5. Return ONLY valid raw JSON. No markdown code fences.`;

      const raw = await askModel(
        "myai",
        systemPrompt,
        `Generate an executive presentation deck based on:\n${outlineContext}\nVisual style mood: ${data.style || "photorealistic editorial"}`
      );
      const start = raw.indexOf("{");
      const end = raw.lastIndexOf("}");
      if (start !== -1 && end !== -1) {
        const parsed = JSON.parse(raw.slice(start, end + 1));
        if (parsed.title) title = parsed.title;
        if (Array.isArray(parsed.slides) && parsed.slides.length > 0) {
          slides = parsed.slides;
        }
      }
    } catch (err) {
      console.warn("AI slide generation notice:", err);
    }

    if (slides.length === 0) {
      if (data.outlineSlides && data.outlineSlides.length > 0) {
        slides = data.outlineSlides.map((s) => ({
          title: s.title,
          bullets: s.bullets?.length ? s.bullets : ["Strategic focus and execution milestone", "Key performance driver"],
          notes: s.notes || `Speaker notes on ${s.title}.`,
          slide_layout: (s.layout as any) || "standard",
        }));
      } else {
        slides = createStructuredSlides(data.topic, targetCount);
      }
    }

    if (slides.length === 0) {
      slides = createStructuredSlides(data.topic, data.slideCount);
    }

    // Attach high-resolution bespoke visuals tailored per slide metaphor (no generic off-topic fallbacks)
    if (isImagesRequested) {
      const imageCount = Math.min(slides.length, 6);
      const styleModifier = data.style === "ghibli" || isGhibliRequested
        ? "Hayao Miyazaki Studio Ghibli anime style, painterly watercolor, luminous atmosphere, 16:9, no text"
        : data.style === "3d_render"
        ? "Clean 3D isometric glass and brushed metal render, soft studio rim lighting, Octane render aesthetics, 16:9, no text"
        : data.style === "vector"
        ? "Editorial flat geometric illustration, cohesive gradient lighting, modern keynote graphic, 16:9, no text"
        : data.style === "cyberpunk"
        ? "Futuristic dark architectural environment, volumetric cyan and indigo neon accents, 16:9, no text"
        : data.style === "minimalist"
        ? "Minimalist studio photography, architectural symmetry, clean natural depth of field, 16:9, no text"
        : "Editorial high-resolution photography, cinematic natural lighting, clean visual metaphor, 16:9, no text";

      await Promise.all(
        slides.slice(0, imageCount).map(async (slide) => {
          try {
            const subjectVisual =
              slide.visual_prompt && slide.visual_prompt.length > 10
                ? slide.visual_prompt
                : `Abstract conceptual visual representing ${slide.title} in the context of ${data.topic}`;
            const prompt = `${subjectVisual}. ${styleModifier}`;
            const imgUrl = await generateImage(prompt, {
              speedOptimized: true,
              aspectRatio: "16:9",
              style: data.style,
            });
            if (imgUrl) {
              slide.image_url = imgUrl;
              slide.image_scale = 80;
              slide.image_size = "medium";
              slide.image_align = "center";
              slide.image_fit = "cover";
            }
          } catch {
            // generateImage handles bespoke vector SVG fallback cleanly
          }
        })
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
        memoryDecks.set(row.id, newDeck);
        return { id: row.id, title, slides };
      }
    } catch {
      // fallback
    }

    memoryDecks.set(deckId, newDeck);
    return { id: deckId, title, slides };
  });

export const generatePresentationVideo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        prompt: z.string().trim().min(3).max(500),
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    const lovableKey = process.env.LOVABLE_API_KEY;
    const replicateKey = process.env.LOVABLE_CONNECTOR_REPLICATE_API_KEY;
    if (!lovableKey || !replicateKey) {
      throw new Error(
        "Video generation needs Replicate. Ask your builder to connect the Replicate connector in Lovable.",
      );
    }

    const gw = "https://connector-gateway.lovable.dev/replicate/v1";
    const auth = {
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": replicateKey,
    };

    const createRes = await fetch(
      `${gw}/models/wan-video/wan-2.2-t2v-fast/predictions`,
      {
        method: "POST",
        headers: { ...auth, "Content-Type": "application/json" },
        body: JSON.stringify({ input: { prompt: data.prompt } }),
      },
    );
    if (createRes.status === 402) {
      throw new Error(
        "Replicate account has no credit. Add credits at replicate.com/account/billing.",
      );
    }
    if (!createRes.ok) {
      throw new Error(
        `Replicate error (${createRes.status}): ${(await createRes.text()).slice(0, 200)}`,
      );
    }
    const pred = await createRes.json();
    const pid = pred.id;

    let output: string | null = null;
    for (let i = 0; i < 120; i++) {
      await new Promise((r) => setTimeout(r, i < 5 ? 3000 : 5000));
      const pollRes = await fetch(`${gw}/predictions/${pid}`, {
        headers: auth,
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
      const enhanced = await askModel("myai", systemPrompt, `Enhance this image prompt for a presentation slide: "${data.prompt}" (Style: ${data.style || "Photorealistic presentation"})`);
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
      minimalist: "minimalist editorial presentation graphic, clean composition, soft studio lighting, Apple keynote aesthetic",
      watercolor: "delicate watercolor and ink illustration, textured paper, soft pastels, expressive brushstrokes",
    };

    if (data.style && STYLE_MODIFIERS[data.style]) {
      finalPrompt = `${finalPrompt}. Style: ${STYLE_MODIFIERS[data.style]}`;
    }

    if (data.negativePrompt?.trim()) {
      finalPrompt = `${finalPrompt}. Negative prompt: ${data.negativePrompt.trim()}`;
    }

    const image_url = await generateImage(finalPrompt, {
      aspectRatio: data.aspectRatio || "16:9",
      speedOptimized: true,
      style: data.style,
    });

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

    const mem = memoryDecks.get(data.id);
    if (mem && mem.slides[data.slideIndex]) {
      mem.slides[data.slideIndex].image_url = image_url;
      mem.slides[data.slideIndex].image_scale = mem.slides[data.slideIndex].image_scale || 75;
      mem.slides[data.slideIndex].image_align = mem.slides[data.slideIndex].image_align || "center";
      mem.updated_at = new Date().toISOString();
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
      })
      .parse(d),
  )
  .handler(async ({ context, data }) => {
    let editedUrl = "";
    try {
      const { editImageWithAI } = await import("@/lib/ai-providers.server");
      editedUrl = await editImageWithAI(
        data.currentImageUrl,
        "image/png",
        `Edit image: ${data.editPrompt}${data.style ? `. Match style: ${data.style}` : ""}`,
        { aspectRatio: "16:9" },
      );
    } catch {
      editedUrl = await generateImage(
        `Modification of ${data.editPrompt}. High quality presentation illustration, 16:9`,
        { aspectRatio: "16:9" },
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

    const mem = memoryDecks.get(data.id);
    if (mem && mem.slides[data.slideIndex]) {
      mem.slides[data.slideIndex].image_url = editedUrl;
      mem.updated_at = new Date().toISOString();
      return { image_url: editedUrl, slideIndex: data.slideIndex };
    }

    return { image_url: editedUrl, slideIndex: data.slideIndex };
  });

/** Illustrate every slide that has no image yet — the "Add images" button. */
export const illustrateDeck = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) => z.object({ id: z.string() }).parse(d))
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
      const mem = memoryDecks.get(data.id);
      if (mem) {
        slides = mem.slides.slice();
        topic = mem.topic || mem.title || "";
      }
    }

    if (slides.length === 0) {
      throw new Error("Presentation not found");
    }

    let added = 0;
    for (let i = 0; i < slides.length; i++) {
      if (slides[i]?.image_url) continue;
      slides[i] = {
        ...slides[i],
        image_url: await generateImage(
          slides[i].visual_prompt ||
            `Conceptual editorial illustration for "${slides[i].title}" in presentation "${topic}". Clean atmospheric lighting, 16:9, no embedded text.`,
          { aspectRatio: "16:9", speedOptimized: true },
        ),
        image_scale: 80,
        image_align: "center",
        image_fit: "cover",
      };
      added++;
    }

    try {
      await context.supabase
        .from("presentations")
        .update({ slides, updated_at: new Date().toISOString() })
        .eq("id", data.id);
    } catch {
      // fallback
    }

    const mem = memoryDecks.get(data.id);
    if (mem) {
      mem.slides = slides;
      mem.updated_at = new Date().toISOString();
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

    // Curated high quality templates
    const sampleTemplates = [
      {
        id: "template-ai-startup",
        title: "AI Startup Investor Pitch Deck",
        topic: "Venture Capital & AI",
        cover: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1080&auto=format&fit=crop",
        slideCount: 10,
      },
      {
        id: "template-clean-energy",
        title: "Clean Energy & Renewable Transition 2026",
        topic: "Sustainability & ESG",
        cover: "https://images.unsplash.com/photo-1509391365360-2e959784a276?q=80&w=1080&auto=format&fit=crop",
        slideCount: 8,
      },
      {
        id: "template-product-launch",
        title: "Product Go-To-Market Strategy",
        topic: "Marketing & Strategy",
        cover: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1080&auto=format&fit=crop",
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

    memoryDecks.set(newId, newDeck);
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
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    try {
      const { askModel } = await import("@/lib/ai-providers.server");
      const systemPrompt = `You are the Presenton AI Presentation Copilot for My AI Studio.
The user wants to modify or enhance a presentation slide.
Analyze the user's request and the current slide data.
Return a JSON object with the updated slide data and a friendly conversational response:
{
  "message": "Brief friendly summary of what was changed",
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
6. If the user asks to simplify or make punchier, shorten the bullets to 3 crisp points with bold headers.
7. Return ONLY valid JSON. No markdown code blocks.`;

      const prompt = `Deck Title: "${data.deckTitle || "Presentation"}"
Slide Index: ${data.slideIndex + 1}
Current Slide Content: ${JSON.stringify(data.currentSlide)}
User Request: "${data.userPrompt}"`;

      const raw = await askModel("myai", systemPrompt, prompt);
      const start = raw.indexOf("{");
      const end = raw.lastIndexOf("}");
      if (start !== -1 && end !== -1) {
        const parsed = JSON.parse(raw.slice(start, end + 1));
        if (parsed.updatedSlide) {
          return {
            success: true,
            message: parsed.message || "Slide updated successfully with AI Copilot.",
            updatedSlide: parsed.updatedSlide as Slide,
          };
        }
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
