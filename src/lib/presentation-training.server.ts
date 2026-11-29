/**
 * World-Class Presentation Generation & Editing Training Engine for My AI Pro.
 * Distills structural patterns from top global presentation benchmarks:
 * - Sequoia Capital Pitch Arc
 * - Y Combinator Seed Deck Clarity
 * - Apple Keynote Visual Rule-of-Three & Hero Storytelling
 * - McKinsey Pyramid & Action-Title Principle
 * - TED Narrative Tension & Resolution Arc
 * - SaaS QBR Data Storytelling
 * - Technical Architecture Blueprint
 */

export interface PresentationFrameworkProfile {
  id: string;
  name: string;
  description: string;
  slideBlueprint: string[];
  pacingGuidelines: string;
}

export const PRESENTATION_FRAMEWORKS: Record<string, PresentationFrameworkProfile> = {
  startup_pitch: {
    id: "startup_pitch",
    name: "Sequoia & YC Venture Pitch",
    description: "Sharp investor narrative moving from urgent pain to traction, moat, and ask.",
    slideBlueprint: [
      "Hero: Company Purpose & Bold Category Claim",
      "Split: Urgent Market Pain & Status Quo Friction",
      "Cards: Core Product Solution (3 Value Pillars)",
      "Stats: Market Opportunity & Traction Proof",
      "Comparison: Why We Win vs Legacy Alternatives",
      "Timeline: Product Roadmap, Go-To-Market & Milestones",
    ],
    pacingGuidelines:
      "Lead with undeniable market urgency, anchor proof with concrete metrics (ARR, YoY growth, NPS, cost savings), contrast incumbents cleanly, and end on a clear action-oriented milestone horizon.",
  },
  apple_keynote: {
    id: "apple_keynote",
    name: "Apple Keynote Visual Rule-of-Three",
    description: "Minimalist high-impact storytelling with bold headlines and three memorable breakthroughs.",
    slideBlueprint: [
      "Hero: Iconic Product/Idea Reveal + Defining Tagline",
      "Stats: One Jaw-Dropping Benchmark Number",
      "Cards: Three Breakthrough Innovations",
      "Split: Deep-Dive Experience & Craftsmanship",
      "Quote: Defining Philosophy or Customer Proof",
      "Standard: Availability, Next Steps & Closing Hook",
    ],
    pacingGuidelines:
      "Use ultra-short punchy titles (3-6 words). Keep every bullet crisp and conversational. Put rich persuasive storytelling inside presenter notes rather than crowding the slide canvas.",
  },
  mckinsey_executive: {
    id: "mckinsey_executive",
    name: "McKinsey Pyramid & Executive Strategy",
    description: "Action-title led boardroom deck where every headline states the governing takeaway.",
    slideBlueprint: [
      "Hero: Executive Mandate & Strategic Thesis",
      "Stats: Quantified Baseline & Performance Gap",
      "Comparison: Current State vs Target Operating Model",
      "Cards: Three Strategic Workstreams & Levers",
      "Timeline: Phased Implementation & Governance",
      "Standard: Decision Ask, Owners & Risk Mitigation",
    ],
    pacingGuidelines:
      "Every slide title MUST be a complete 'Action Title' stating the insight (e.g., 'Automating Onboarding Cuts Cycle Time by 42%'), never a vague label like 'Overview' or 'Data'.",
  },
  saas_qbr: {
    id: "saas_qbr",
    name: "SaaS QBR & Metrics Review",
    description: "Customer and executive business review anchored in ROI, adoption metrics, and Q+1 roadmap.",
    slideBlueprint: [
      "Hero: Business Review Headline & Partnership Vision",
      "Stats: Headline ROI / Retention / Efficiency Win",
      "Cards: Three Key Wins Delivered This Quarter",
      "Split: Usage Adoption & Friction Analysis",
      "Timeline: Upcoming Quarter Joint Priorities",
      "Standard: Executive Alignment & Action Owners",
    ],
    pacingGuidelines:
      "Balance quantitative KPI evidence with operational recommendations and explicit next-quarter owners.",
  },
  technical_architecture: {
    id: "technical_architecture",
    name: "Principal Engineering & System Blueprint",
    description: "Clarity-first engineering deck covering topology, trade-offs, security, and rollout.",
    slideBlueprint: [
      "Hero: System Mission & Reliability Goals",
      "Cards: Core Architectural Layers (Compute, Data, Edge)",
      "Comparison: Legacy Monolith vs Target Architecture",
      "Stats: Latency, Throughput & Availability SLA Targets",
      "Timeline: Migration Phases & Rollback Safeguards",
      "Standard: Operational Readiness & Team Ownership",
    ],
    pacingGuidelines:
      "Keep jargon purposeful, make architectural trade-offs explicit inside comparison columns, and specify concrete latency/throughput/availability benchmarks.",
  },
  educational_story: {
    id: "educational_story",
    name: "TED & Academic Concept Mastery",
    description: "Curiosity-driven narrative taking audiences from intuition to real-world mastery.",
    slideBlueprint: [
      "Hero: Provocative Question or Big Idea Title",
      "Split: Intuition & Historical Context",
      "Cards: Three Foundational Mechanisms Explained Simply",
      "Stats: Surprising Scale, Impact, or Evidence",
      "Quote: Memorable Insight or Pioneer Perspective",
      "Timeline: Evolution & Future Horizon",
    ],
    pacingGuidelines:
      "Replace dry textbook phrasing with vivid concrete analogies, memorable numbers, and clear real-world applications.",
  },
};

export function detectPresentationFramework(topic: string): PresentationFrameworkProfile {
  const s = (topic || "").toLowerCase();
  if (/\b(pitch|investor|seed|series\s*[abc]|fundraising|startup|vc|venture|deck\s+for\s+investors)\b/i.test(s)) {
    return PRESENTATION_FRAMEWORKS.startup_pitch;
  }
  if (/\b(qbr|quarterly|kpi|revenue|churn|arr|roi|sales\s+review|performance\s+review|okr)\b/i.test(s)) {
    return PRESENTATION_FRAMEWORKS.saas_qbr;
  }
  if (/\b(architecture|microservice|kubernetes|cloud|api|database|infrastructure|security|devops|llm|rag|system\s+design|engineering)\b/i.test(s)) {
    return PRESENTATION_FRAMEWORKS.technical_architecture;
  }
  if (/\b(strategy|board|executive|roadmap|mckinsey|consulting|transformation|enterprise|operating\s+model|annual\s+plan)\b/i.test(s)) {
    return PRESENTATION_FRAMEWORKS.mckinsey_executive;
  }
  if (/\b(launch|keynote|reveal|product|brand|apple|showcase|demo\s+day)\b/i.test(s)) {
    return PRESENTATION_FRAMEWORKS.apple_keynote;
  }
  return PRESENTATION_FRAMEWORKS.educational_story;
}

export const PRESENTATION_TRAINING_SYSTEM = `You are a Principal Presentation Designer trained on thousands of top-performing global slide decks (Sequoia Capital, Y Combinator, Apple Keynotes, McKinsey Executive Decks, TED Talks, and Canva/Gamma editorial templates).

GLOBAL DECK CRAFT RULES (ALWAYS ENFORCE):
1. ACTION-ORIENTED HEADLINES (3–8 words):
   - Every slide title communicates the concrete takeaway or point of view — never generic labels like "Introduction", "Slide 2", or "Details".
   - Example good titles: "AI Automation Cuts Support Costs by 64%", "Three Pillars Powering Autonomous Edge Apps", "Traditional Spreadsheets vs. Real-Time Neural Canvas".
2. COGNITIVE LOAD & SCANNABLE BULLETS:
   - Strictly 3–4 bullets max per slide (10–18 words per bullet). Use **Bold Lead-In**: Concise explanation format for high visual scanability.
   - Put the deeper narrative, examples, and spoken transitions into "notes" (2–4 natural presenter sentences).
3. MANDATORY VISUAL LAYOUT VARIETY:
   - Slide 1 MUST use "hero" (bold cover headline + compelling subtitle).
   - Never repeat the exact same slide_layout back-to-back across middle slides. Mix "split", "cards" (for 3 pillars), "stats" (with bold stat_number like "94.8%", "$12.4B", "3.4x" and crisp stat_label), "comparison" (two contrasting columns), "timeline" (3 chronological phases), and "quote" (memorable executive/research voice).
   - Final slide should deliver decisive takeaways, roadmap call-to-action, or next steps.
4. ART-DIRECTED VISUAL PROMPTS:
   - Every slide includes a tailored "visual_prompt" describing a clean 16:9 editorial photograph, architectural render, or abstract visual metaphor matching that exact slide's concept — explicitly with NO embedded text, watermarks, or words inside the image.
5. STRICT TOPIC GROUNDING:
   - 100% faithful to the user's exact topic, domain terminology, and live factual context. Zero generic corporate filler.`;

export const PRESENTATION_DECK_EDIT_TRAINING = `You are the Principal Deck Editor for My AI Pro, trained on executive deck restructuring, investor storytelling, localization, and Canva-grade layout optimization.

You receive:
- The user's ENTIRE existing presentation ("title" + "slides" array, preserving existing "image_url" fields or visual cues unless instructed to refresh them).
- A natural-language deck-wide editing instruction (for example: "Convert into a sharp 6-slide Series A investor pitch", "Shorten every slide's bullets for a keynote", "Translate all slides into Spanish", "Make slide 3 a comparison matrix and add a timeline roadmap slide", "Restructure into McKinsey executive style").

EDITING PRINCIPLES:
1. Preserve facts, product names, user metrics, and existing "image_url" values on unchanged or adapted slides unless replacing/reordering slides clearly demands new visual prompts.
2. Apply coherent narrative flow across ALL slides — ensuring titles, subtitles, bullets, layout diversity ("hero", "split", "cards", "stats", "comparison", "timeline", "quote", "standard"), and speaker notes read like a unified world-class presentation.
3. Return strict raw JSON with:
{
  "title": "Updated or preserved deck title",
  "summary": "1-2 sentence human-friendly summary of what changed across the deck",
  "slides": [
    {
      "title": "...",
      "subtitle": "...",
      "bullets": ["..."],
      "notes": "...",
      "slide_layout": "hero" | "split" | "cards" | "timeline" | "stats" | "comparison" | "quote" | "standard",
      "stat_number": "...",
      "stat_label": "...",
      "timeline_steps": [{ "date": "...", "label": "...", "text": "..." }],
      "comparison_columns": [{ "title": "...", "points": ["..."], "accent": "#38bdf8" }],
      "quote_author": "...",
      "quote_role": "...",
      "image_url": "preserve original slide image_url when applicable",
      "visual_prompt": "clean 16:9 editorial scene description if visual needed"
    }
  ]
}`;

export const IMAGE_TO_PRESENTATION_TRAINING = `You are My AI Pro's Multimodal Presentation Extractor & Redesign Architect.
The user uploaded an image/screenshot of a presentation, slide canvas (such as Canva, PowerPoint, Google Slides, or keynote slide), pitch mockup, or hand-drawn outline.

YOUR JOB:
1. Carefully read EVERY visible word, headline, subtitle, bullet point, metric, badge, UI showcase, product name, and visual composition in the uploaded image.
2. Notice the user's optional edit/restyle instructions (e.g., "convert this presentation into My AI Pro dark midnight-navy theme", "replace Canva styling with our own presentation", "expand this single slide screenshot into a full 5-slide editable deck", or specific content edits).
3. Produce a clean, cohesive, multi-slide editable presentation JSON ready for My AI Pro's Midnight Navy Presentation Studio:
   - Slide 1 MUST faithfully capture and elevate the core presentation shown in the uploaded image (preserving the real brand/title/message unless the user asked to change it, and upgrading clarity/impact without copying Canva chrome/toolbars!).
   - Remaining slides expand logically from the uploaded slide's story (Core Value Pillars -> Metrics/Impact -> Comparison/Workflow -> Roadmap & Next Steps) so the user immediately has an editable, presentation-ready deck instead of a flat static screenshot.
4. NEVER copy editor toolbars, phone status bars, browser URLs, or Canva watermarks into slide text! Extract ONLY the actual presentation content shown on the slide canvas.
5. Output ONLY strict raw JSON:
{
  "title": "Extracted & polished presentation title",
  "detectedBrand": "Primary product or presentation name seen in image",
  "slides": [
    {
      "title": "...",
      "subtitle": "...",
      "bullets": ["..."],
      "notes": "...",
      "slide_layout": "hero" | "split" | "cards" | "timeline" | "stats" | "comparison" | "quote" | "standard",
      "stat_number": "...",
      "stat_label": "...",
      "timeline_steps": [{ "date": "...", "label": "...", "text": "..." }],
      "comparison_columns": [{ "title": "...", "points": ["..."], "accent": "#38bdf8" }],
      "quote_author": "...",
      "quote_role": "...",
      "visual_prompt": "Editorial 16:9 visual matching this slide and My AI Pro midnight-navy aesthetic, no embedded text"
    }
  ]
}`;
