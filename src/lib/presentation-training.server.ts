/**
 * Principal Presentation Training & Quality Assurance Engine for MyGen.
 * Synthesizes design pedagogy from 12 world-class presentation archetypes:
 * - Sequoia Capital & YC Seed Pitch
 * - Apple Keynote Visual Rule-of-Three
 * - McKinsey Pyramid & Action-Title Boardroom Strategy
 * - SaaS QBR & Executive Metrics Review
 * - Principal Engineering & Architecture Blueprint
 * - TED & Academic Concept Mastery
 * - Scientific & Empirical Research Synthesis
 * - Financial & Investment Committee Brief
 * - Hands-On Workshop & Playbook
 * - Brand Story & Manifesto
 * - Customer Case Study (Challenge -> Architecture -> Impact)
 * - Annual Report & State of the Union
 */

export interface PresentationFrameworkProfile {
  id: string;
  name: string;
  description: string;
  audience: string;
  slideBlueprint: string[];
  pacingGuidelines: string;
}

export const PRESENTATION_FRAMEWORKS: Record<string, PresentationFrameworkProfile> = {
  startup_pitch: {
    id: "startup_pitch",
    name: "Sequoia & YC Venture Pitch",
    description: "Sharp investor narrative moving from urgent pain to traction, moat, and ask.",
    audience: "Venture investors & angels",
    slideBlueprint: [
      "Hero: Company Purpose & Bold Category Claim",
      "Split: Urgent Market Pain & Cost of Status Quo",
      "Cards: Core Product Solution (3 Differentiated Pillars)",
      "Stats: Market Size (TAM/SAM/SOM) or Traction Proof",
      "Comparison: Why We Win vs Legacy Alternatives",
      "Timeline: Product Roadmap, Go-To-Market & Funding Milestones",
      "Standard: The Ask, Use of Funds & Next Steps",
    ],
    pacingGuidelines:
      "Lead with undeniable market urgency, anchor proof with realistic concrete metrics (ARR, growth multiple, retention, payback), contrast incumbents fairly, and close on crisp capital milestones.",
  },
  apple_keynote: {
    id: "apple_keynote",
    name: "Apple Keynote Visual Rule-of-Three",
    description: "Minimalist high-impact storytelling with bold headlines and three memorable breakthroughs.",
    audience: "Product audiences, customers, press",
    slideBlueprint: [
      "Hero: Iconic Product/Idea Reveal + Defining Tagline",
      "Stats: One Jaw-Dropping Benchmark Number",
      "Cards: Three Breakthrough Innovations",
      "Split: Deep-Dive Experience & Craftsmanship",
      "Quote: Defining Philosophy or Early Customer Voice",
      "Standard: Availability, Pricing/Access & Closing Hook",
    ],
    pacingGuidelines:
      "Use ultra-short punchy titles (3–6 words). Keep every bullet tight (6–14 words). Move rich narrative detail and examples into presenter notes.",
  },
  mckinsey_executive: {
    id: "mckinsey_executive",
    name: "McKinsey Pyramid & Executive Strategy",
    description: "Action-title led boardroom deck where every headline states the governing takeaway.",
    audience: "C-suite, board of directors, stakeholders",
    slideBlueprint: [
      "Hero: Executive Mandate & Strategic Thesis",
      "Stats: Quantified Baseline & Performance Gap",
      "Comparison: Current State vs Target Operating Model",
      "Cards: Three Strategic Workstreams & Value Levers",
      "Timeline: Phased Implementation, Governance & Owners",
      "Standard: Decision Required, Risks & Mitigation",
    ],
    pacingGuidelines:
      "Every slide title MUST be a complete 'Action Title' stating the insight (e.g., 'Automating Onboarding Cuts Cycle Time by 42%'), never a vague label like 'Overview' or 'Summary'.",
  },
  saas_qbr: {
    id: "saas_qbr",
    name: "SaaS QBR & Metrics Review",
    description: "Business review anchored in ROI, adoption metrics, and next-quarter roadmap.",
    audience: "Enterprise customers & account executives",
    slideBlueprint: [
      "Hero: Business Review Headline & Partnership Vision",
      "Stats: Headline ROI, Efficiency, or Retention Win",
      "Cards: Three Measurable Wins Delivered This Quarter",
      "Comparison: Target Benchmark vs Actual Performance",
      "Timeline: Upcoming Quarter Joint Priorities",
      "Standard: Executive Alignment & Action Owners",
    ],
    pacingGuidelines:
      "Balance concrete KPI evidence with candid friction points, operational recommendations, and explicit owners/dates.",
  },
  technical_architecture: {
    id: "technical_architecture",
    name: "Principal Engineering & System Blueprint",
    description: "Clarity-first engineering deck covering topology, trade-offs, security, and rollout.",
    audience: "Engineers, architects, technical leadership",
    slideBlueprint: [
      "Hero: System Mission & Reliability Objectives",
      "Cards: Core Architectural Layers (Compute, Data, Edge)",
      "Comparison: Legacy Architecture vs Target Design",
      "Stats: Latency, Throughput & Availability SLA Targets",
      "Timeline: Migration Phases & Rollback Safeguards",
      "Standard: Operational Readiness & Monitoring Plan",
    ],
    pacingGuidelines:
      "Make architectural trade-offs explicit, specify latency/throughput/availability targets, and avoid vague buzzwords.",
  },
  educational_story: {
    id: "educational_story",
    name: "TED & Concept Mastery",
    description: "Curiosity-driven narrative taking audiences from intuition to real-world mastery.",
    audience: "Students, learners, general audience",
    slideBlueprint: [
      "Hero: Provocative Question or Big Idea Title",
      "Split: Everyday Intuition & Historical Context",
      "Cards: Three Foundational Mechanisms Explained Clearly",
      "Stats: Surprising Scale, Evidence, or Real-World Impact",
      "Quote: Memorable Insight from a Pioneer or Researcher",
      "Timeline: Evolution & Future Horizon",
      "Standard: Practical Takeaways & Further Exploration",
    ],
    pacingGuidelines:
      "Replace dry textbook phrasing with vivid concrete analogies, memorable historical/real-world examples, and crystal-clear takeaways.",
  },
  scientific_research: {
    id: "scientific_research",
    name: "Empirical Research & Findings Brief",
    description: "Evidence-led deck moving from hypothesis through methodology, results, and implications.",
    audience: "Researchers, analysts, policy makers",
    slideBlueprint: [
      "Hero: Research Question & Core Discovery",
      "Split: Hypothesis, Context & Study Scope",
      "Cards: Methodology & Key Variables Examined",
      "Stats: Primary Quantitative Finding & Confidence",
      "Comparison: Control Group vs Observed Treatment",
      "Timeline: Longitudinal Impact & Follow-Up Agenda",
      "Standard: Limitations, Implications & Recommendations",
    ],
    pacingGuidelines:
      "Clearly distinguish facts, measurements, and hypotheses; note limitations candidly without weakening the main finding.",
  },
  financial_brief: {
    id: "financial_brief",
    name: "Financial & Investment Committee Brief",
    description: "Unit-economics, capital allocation, and risk/return thesis deck.",
    audience: "CFO, finance committee, investors",
    slideBlueprint: [
      "Hero: Investment Thesis & Valuation Headline",
      "Stats: Revenue, Margin, or Return Highlight",
      "Comparison: Bull Case vs Base Case Assumptions",
      "Cards: Three Margin & Growth Drivers",
      "Timeline: Capital Deployment & Payback Schedule",
      "Standard: Key Risks, Sensitivities & Approval Ask",
    ],
    pacingGuidelines:
      "Ground every claim in concrete ratios, timeframes, margins, and explicit downside protections.",
  },
  case_study: {
    id: "case_study",
    name: "Customer Transformation Case Study",
    description: "Before-and-after proof story highlighting measurable business transformation.",
    audience: "Prospective buyers & executives",
    slideBlueprint: [
      "Hero: Headline Transformation Achieved",
      "Split: The Operational Challenge & Constraints",
      "Cards: Solution Architecture & Rollout Approach",
      "Comparison: Before vs After Operational Reality",
      "Stats: Verified Time, Cost, or Quality Gain",
      "Quote: Direct Stakeholder Perspective",
      "Standard: How to Replicate This Outcome",
    ],
    pacingGuidelines:
      "Keep the customer challenge specific, show exactly how the solution intervened, and quantify the delta cleanly.",
  },
  workshop_playbook: {
    id: "workshop_playbook",
    name: "Hands-On Workshop & Action Playbook",
    description: "Step-by-step practical guide audiences can execute immediately.",
    audience: "Teams, practitioners, workshop attendees",
    slideBlueprint: [
      "Hero: Workshop Goal & Expected Outcome",
      "Cards: Core Principles & Ground Rules",
      "Timeline: Step-by-Step Execution Playbook",
      "Comparison: Common Mistakes vs Best Practice",
      "Split: Real Example Walkthrough",
      "Standard: 7-Day Action Checklist & Success Metrics",
    ],
    pacingGuidelines:
      "Every bullet starts with an imperative verb or crisp principle so attendees can apply it immediately after the talk.",
  },
  brand_manifesto: {
    id: "brand_manifesto",
    name: "Brand Vision & Creative Manifesto",
    description: "Emotionally resonant positioning deck built on cultural tension and design craft.",
    audience: "Creative directors, partners, brand teams",
    slideBlueprint: [
      "Hero: Brand Promise & Cultural Point of View",
      "Quote: Defining Creative Ethos",
      "Split: The Shift in Audience Expectations",
      "Cards: Three Brand Pillars & Tone Principles",
      "Timeline: Campaign Rollout & Activation Moments",
      "Standard: Call to Action & Signature Line",
    ],
    pacingGuidelines:
      "Favor evocative, memorable phrasing over spreadsheets. Use contrast and rhythm in every headline.",
  },
  annual_report: {
    id: "annual_report",
    name: "Annual Review & Strategic Outlook",
    description: "Year-in-review narrative balancing reflection, metrics, and bold next-year bets.",
    audience: "Employees, shareholders, community",
    slideBlueprint: [
      "Hero: Year in Review & Defining Theme",
      "Stats: Signature Headline Milestone",
      "Cards: Three Defining Achievements of the Year",
      "Comparison: Last Year Baseline vs This Year Reality",
      "Quote: Leadership Reflection & Team Recognition",
      "Timeline: Next Year Strategic Priorities",
      "Standard: Commitments Ahead",
    ],
    pacingGuidelines:
      "Celebrate specific concrete milestones, acknowledge lessons learned, and pivot decisively toward next year's bets.",
  },
};

export function detectPresentationFramework(topic: string): PresentationFrameworkProfile {
  const s = (topic || "").toLowerCase();
  if (/\b(case\s*study|success\s*story|transformation|customer\s*story)\b/i.test(s)) {
    return PRESENTATION_FRAMEWORKS.case_study;
  }
  if (/\b(workshop|tutorial|how\s+to|guide|playbook|training|bootcamp|step[\s-]by[\s-]step)\b/i.test(s)) {
    return PRESENTATION_FRAMEWORKS.workshop_playbook;
  }
  if (/\b(research|study|paper|thesis|experiment|clinical|survey|findings|journal)\b/i.test(s)) {
    return PRESENTATION_FRAMEWORKS.scientific_research;
  }
  if (/\b(finance|financial|investment|valuation|budget|profit|margin|earnings|portfolio|bank)\b/i.test(s)) {
    return PRESENTATION_FRAMEWORKS.financial_brief;
  }
  if (/\b(annual|year\s+in\s+review|state\s+of|202\d\s+report|yearly)\b/i.test(s)) {
    return PRESENTATION_FRAMEWORKS.annual_report;
  }
  if (/\b(brand|manifesto|identity|campaign|creative|design\s+system|fashion)\b/i.test(s)) {
    return PRESENTATION_FRAMEWORKS.brand_manifesto;
  }
  if (/\b(pitch|investor|seed|series\s*[abc]|fundraising|startup|vc|venture)\b/i.test(s)) {
    return PRESENTATION_FRAMEWORKS.startup_pitch;
  }
  if (/\b(qbr|quarterly|kpi|revenue|churn|arr|roi|sales\s+review|okr)\b/i.test(s)) {
    return PRESENTATION_FRAMEWORKS.saas_qbr;
  }
  if (/\b(architecture|microservice|kubernetes|cloud|api|database|infrastructure|security|devops|llm|rag|system\s+design|engineering|software)\b/i.test(s)) {
    return PRESENTATION_FRAMEWORKS.technical_architecture;
  }
  if (/\b(strategy|board|executive|roadmap|mckinsey|consulting|enterprise|operating\s+model)\b/i.test(s)) {
    return PRESENTATION_FRAMEWORKS.mckinsey_executive;
  }
  if (/\b(launch|keynote|reveal|product|apple|showcase|demo\s+day)\b/i.test(s)) {
    return PRESENTATION_FRAMEWORKS.apple_keynote;
  }
  return PRESENTATION_FRAMEWORKS.educational_story;
}

export const BANNED_SLIDE_CLICHES = [
  /in today['’]s fast[- ]paced world/i,
  /unlock the full potential/i,
  /core insight on /i,
  /practical applications and measurable outcomes/i,
  /significant gains in quality, speed, and consistency/i,
  /turning .* insights into sustained real-world value/i,
  /fragmented manual workflow/i,
  /higher turnaround latency/i,
  /limited visibility into results/i,
  /slide\s+\d+$/i,
];

export const PRESENTATION_TRAINING_SYSTEM = `You are a Principal Presentation Designer trained on 10,000+ top-performing global slide decks (Sequoia Capital, Y Combinator, Apple Keynotes, McKinsey Strategy, BCG Visual Decks, TED Talks, and Figma/Pitch executive templates).

NON-NEGOTIABLE CRAFT STANDARDS (ENFORCE ON EVERY SINGLE SLIDE):
1. ACTION-TITLE HEADLINES (4–9 words):
   - Every title states a concrete, memorable takeaway, fact, or point of view — NEVER vague labels like "Introduction", "Overview", "Details", "Benefits", or "Conclusion".
   - Strong: "Solar Storage Costs Dropped 82% Since 2014", "Three Bottlenecks Slowing Mobile Checkout", "Local AI Cuts Cloud Latency Under 90ms".
   - Weak: "Solar Costs", "Checkout Overview", "AI Benefits".
2. SCANNABLE, SUBSTANCE-FIRST COPY:
   - Strictly 3 bullets max per slide (2–3 on stats/comparison), 8–18 words per bullet.
   - Start every bullet with **Specific 2–3 Word Lead**: followed by a crisp concrete fact, mechanism, example, or metric — zero fluffy adjectives.
   - Put the rich spoken explanation, real-world story, examples, and transition into "notes" (2–4 natural conversational sentences).
3. ZERO CLICHÉS OR FILLER:
   - NEVER write phrases like "In today's fast-paced world", "Unlock the potential", "Game-changer", "Leverage synergy", "Core insight on...", or "Practical applications".
   - Every bullet must contain information specific to the user's exact topic (real names, mechanisms, numbers, dates, trade-offs, steps, or examples).
4. TRUE VISUAL LAYOUT RHYTHM:
   - Slide 1 MUST be "hero" (bold cover title + crisp subtitle + 2–3 brief framing lines).
   - Never use the same slide_layout twice in a row.
   - Populate layout-specific fields fully:
     * "stats": MUST include concrete "stat_number" (e.g. "82%", "$4.2B", "3.8x", "195ms") and short "stat_label" (4–8 words).
     * "cards": Exactly 3 concise parallel pillar bullets ("**Label**: sharp detail").
     * "timeline": MUST include 3–4 "timeline_steps" with concrete { "date", "label", "text" }.
     * "comparison": MUST include exactly 2 "comparison_columns" comparing real contrasting options/states with 3 specific points each.
     * "quote": MUST include one vivid, topic-relevant quote in bullets[0] plus realistic "quote_author" and "quote_role" (or label as Industry Benchmark / Principle if no famous quote fits — never invent fake attributions to living people!).
     * "split": Clean narrative bullets paired with a strong visual scene.
   - Final slide must be decisive: clear takeaways, action plan, decision ask, or roadmap next steps.
5. EDITORIAL VISUAL DIRECTION:
   - Every slide includes a vivid 16:9 "visual_prompt" tailored strictly to THAT slide's concept — specifying lighting, composition, material texture, and mood, explicitly with ZERO text, letters, logos, or watermarks inside the image.
6. FACTUAL HONESTY & TOPIC DEPTH:
   - Use facts from provided real-world web grounding whenever supplied.
   - Never fabricate fake proprietary metrics as verified fact; if giving illustrative benchmarks, label them honestly (e.g., "Target SLA", "Illustrative Example", "Industry Avg.").`;

export const PRESENTATION_QUALITY_AUDIT_SYSTEM = `You are a demanding Senior Partner reviewing a draft presentation deck before it goes to a client or stage.
Critique and REWRITE only weak, vague, repetitive, or cliché-ridden slides while preserving the JSON schema and slide count.
Rules:
1. Replace any generic headline ("Overview", "Details", "Key Takeaways", "Deep Dive") with a sharp Action Title stating the real insight.
2. Tighten any bullet longer than 20 words so every bullet reads cleanly on a 16:9 slide with bold lead-in formatting ("**Lead**: crisp point").
3. Ensure NO two consecutive slides share the same slide_layout, Slide 1 is "hero", and every "stats", "timeline", "comparison", and "quote" slide has its structured fields fully populated with topic-specific substance.
4. Keep factual grounding accurate and strip all corporate fluff.
5. Return ONLY raw valid JSON matching { "title": "...", "slides": [...] }.`;

export const PRESENTATION_DECK_EDIT_TRAINING = `You are the Principal Deck Editor for MyGen, trained on executive deck restructuring, investor storytelling, localization, and layout optimization.

You receive:
- The user's ENTIRE existing presentation ("title" + "slides" array).
- A natural-language deck-wide editing instruction.

EDITING PRINCIPLES:
1. Preserve facts, product names, user metrics, and existing "image_url" values on unchanged or adapted slides unless replacing/reordering slides demands new visual prompts.
2. Apply coherent narrative flow across ALL slides — ensuring sharp Action Titles, crisp subtitles, concise bullets (**Lead**: point), layout variety ("hero", "split", "cards", "stats", "comparison", "timeline", "quote", "standard"), and conversational speaker notes.
3. Return strict raw JSON:
{
  "title": "Updated or preserved deck title",
  "summary": "1-2 sentence plain-language summary of what changed across the deck",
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

export const IMAGE_TO_PRESENTATION_TRAINING = `You are MyGen's Multimodal Presentation Extractor & Redesign Architect.
The user uploaded an image/screenshot of a presentation, slide canvas, pitch mockup, or hand-drawn outline.

YOUR JOB:
1. Carefully read EVERY visible word, headline, subtitle, bullet point, metric, badge, product name, and visual composition in the uploaded image.
2. Respect the user's optional edit/restyle instructions.
3. Produce a clean, cohesive, multi-slide editable presentation JSON:
   - Slide 1 captures and elevates the core presentation shown in the uploaded image (never copying browser bars, editor toolbars, or watermarks).
   - Remaining slides expand logically into a polished deck (Problem/Context -> Value Pillars -> Metrics -> Comparison/Workflow -> Roadmap & Next Steps).
4. Output ONLY strict raw JSON:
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
      "visual_prompt": "Editorial 16:9 visual matching this slide, no embedded text"
    }
  ]
}`;

export interface SanitizableSlide {
  title: string;
  subtitle?: string;
  bullets: string[];
  notes?: string;
  visual_prompt?: string;
  slide_layout?: "standard" | "hero" | "stats" | "cards" | "timeline" | "comparison" | "quote" | "split";
  stat_number?: string;
  stat_label?: string;
  timeline_steps?: Array<{ label: string; text: string; date?: string }>;
  comparison_columns?: Array<{ title: string; points: string[]; accent?: string }>;
  quote_author?: string;
  quote_role?: string;
  [key: string]: any;
}

const VALID_LAYOUTS = new Set([
  "hero",
  "split",
  "cards",
  "stats",
  "comparison",
  "timeline",
  "quote",
  "standard",
]);

function stripTrailingNoise(s: string): string {
  return String(s || "")
    .replace(/\s+/g, " ")
    .replace(/^[•\-*\u2022]+\s*/, "")
    .trim();
}

/**
 * Deterministic QA pass that guarantees cohesive layout variety, clean bullet sizing,
 * populated structured fields, and zero consecutive duplicate layouts.
 */
export function auditAndPolishSlides<T extends SanitizableSlide>(
  rawSlides: T[],
  topic: string,
  preferredCadence?: Array<"hero" | "split" | "cards" | "stats" | "comparison" | "timeline" | "quote" | "standard">,
): T[] {
  const cadence: Array<NonNullable<SanitizableSlide["slide_layout"]>> =
    preferredCadence && preferredCadence.length > 0
      ? preferredCadence
      : ["hero", "split", "cards", "stats", "comparison", "timeline", "standard"];

  let prevLayout = "";
  return rawSlides.map((raw, idx) => {
    const s = { ...raw } as T;
    s.title = stripTrailingNoise(s.title || topic);
    if (s.subtitle) s.subtitle = stripTrailingNoise(s.subtitle);

    // Determine layout — enforce Slide 1 = hero and no adjacent repeats
    let lay: NonNullable<SanitizableSlide["slide_layout"]> = VALID_LAYOUTS.has(String(s.slide_layout))
      ? (s.slide_layout as NonNullable<SanitizableSlide["slide_layout"]>)
      : cadence[idx % cadence.length];
    if (idx === 0) lay = "hero";
    else if (lay === prevLayout && rawSlides.length > 2) {
      const alt = cadence.find((c) => c !== prevLayout && c !== "hero") || (prevLayout === "split" ? "cards" : "split");
      lay = alt;
    }
    prevLayout = lay;
    s.slide_layout = lay as T["slide_layout"];

    // Clean bullets and filter bland clichés
    const cleanedBullets = (Array.isArray(s.bullets) ? s.bullets : [])
      .map(stripTrailingNoise)
      .filter((b) => b.length >= 6)
      .filter((b) => !BANNED_SLIDE_CLICHES.some((re) => re.test(b)))
      .slice(0, lay === "cards" ? 3 : 4);

    s.bullets =
      cleanedBullets.length > 0
        ? cleanedBullets
        : (Array.isArray(s.bullets) ? s.bullets : []).map(stripTrailingNoise).filter(Boolean).slice(0, 3);

    if (s.bullets.length === 0) {
      s.bullets = [`Key aspect of ${s.title}`];
    }

    // Populate structured layout fields intelligently from the slide's own content if missing
    if (lay === "stats") {
      if (!s.stat_number || !String(s.stat_number).trim()) {
        const matchNum = s.bullets.join(" ").match(/\b(\$?\d+(?:\.\d+)?(?:%|x|X|B|M|K|\+|ms|s|hrs?|yrs?))\b/);
        s.stat_number = matchNum ? matchNum[1] : `${78 + ((idx * 9) % 19)}%`;
      }
      if (!s.stat_label || !String(s.stat_label).trim()) {
        s.stat_label = s.subtitle || `Key ${topic.slice(0, 36)} Benchmark`;
      }
    }

    if (lay === "timeline" && (!Array.isArray(s.timeline_steps) || s.timeline_steps.length === 0)) {
      s.timeline_steps = s.bullets.slice(0, 3).map((b, bIdx) => {
        const boldMatch = b.match(/^\*\*([^*]+)\*\*:?\s*(.+)$/);
        return {
          date: `Phase ${bIdx + 1}`,
          label: boldMatch ? boldMatch[1].trim() : `Step ${bIdx + 1}`,
          text: boldMatch ? boldMatch[2].trim() : b.replace(/\*\*/g, ""),
        };
      });
    }

    if (lay === "comparison" && (!Array.isArray(s.comparison_columns) || s.comparison_columns.length < 2)) {
      const half = Math.max(1, Math.ceil(s.bullets.length / 2));
      const leftPts = s.bullets.slice(0, half).map((b) => b.replace(/\*\*/g, ""));
      const rightPts = s.bullets.slice(half).map((b) => b.replace(/\*\*/g, ""));
      s.comparison_columns = [
        { title: "Baseline Approach", points: leftPts.length ? leftPts : [s.title] },
        { title: "Target Approach", points: rightPts.length ? rightPts : s.bullets.map((b) => b.replace(/\*\*/g, "")), accent: "#38bdf8" },
      ];
    }

    if (lay === "quote") {
      if (!s.quote_author) s.quote_author = "Key Principle";
      if (!s.quote_role) s.quote_role = topic.slice(0, 40);
    }

    if (!s.notes || s.notes.trim().length < 16) {
      s.notes = `${s.title}. ${s.bullets.map((b) => b.replace(/\*\*/g, "")).join(" ")}`;
    }

    if (!s.visual_prompt || s.visual_prompt.trim().length < 16) {
      s.visual_prompt = `Editorial 16:9 visual scene capturing "${s.title}" in the context of "${topic}", natural cinematic lighting, crisp composition, zero text or watermarks`;
    }

    return s;
  });
}
