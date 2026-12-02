import { t as createServerRpc } from "./createServerRpc-D5qfioa2.mjs";
import { r as createServerFn } from "./server-C6qdhPml.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-rgWWG5Ne.mjs";
import { _ as generateImageWithQwen21, u as editImageWithQwen21 } from "./ai-providers.server-DZeog35Z.mjs";
import { i as fetchLiveWebGrounding } from "./live-search-DxIyv3fK.mjs";
import { i as enumType, l as stringType, n as arrayType, o as numberType, r as booleanType, s as objectType, t as anyType } from "../_libs/zod.mjs";
import { d as publishHtmlToRegistry } from "./published-registry.server-3K3cSq6T.mjs";
import fs from "node:fs";
import crypto from "crypto";
// node_modules/.nitro/vite/services/ssr/assets/presentations.functions-UF9V_rei.js
var PRESENTATION_FRAMEWORKS = {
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
			"Timeline: Product Roadmap, Go-To-Market & Milestones"
		],
		pacingGuidelines: "Lead with undeniable market urgency, anchor proof with concrete metrics (ARR, YoY growth, NPS, cost savings), contrast incumbents cleanly, and end on a clear action-oriented milestone horizon."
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
			"Standard: Availability, Next Steps & Closing Hook"
		],
		pacingGuidelines: "Use ultra-short punchy titles (3-6 words). Keep every bullet crisp and conversational. Put rich persuasive storytelling inside presenter notes rather than crowding the slide canvas."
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
			"Standard: Decision Ask, Owners & Risk Mitigation"
		],
		pacingGuidelines: "Every slide title MUST be a complete 'Action Title' stating the insight (e.g., 'Automating Onboarding Cuts Cycle Time by 42%'), never a vague label like 'Overview' or 'Data'."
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
			"Standard: Executive Alignment & Action Owners"
		],
		pacingGuidelines: "Balance quantitative KPI evidence with operational recommendations and explicit next-quarter owners."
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
			"Standard: Operational Readiness & Team Ownership"
		],
		pacingGuidelines: "Keep jargon purposeful, make architectural trade-offs explicit inside comparison columns, and specify concrete latency/throughput/availability benchmarks."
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
			"Timeline: Evolution & Future Horizon"
		],
		pacingGuidelines: "Replace dry textbook phrasing with vivid concrete analogies, memorable numbers, and clear real-world applications."
	}
};
function detectPresentationFramework(topic) {
	const s = (topic || "").toLowerCase();
	if (/\b(pitch|investor|seed|series\s*[abc]|fundraising|startup|vc|venture|deck\s+for\s+investors)\b/i.test(s)) return PRESENTATION_FRAMEWORKS.startup_pitch;
	if (/\b(qbr|quarterly|kpi|revenue|churn|arr|roi|sales\s+review|performance\s+review|okr)\b/i.test(s)) return PRESENTATION_FRAMEWORKS.saas_qbr;
	if (/\b(architecture|microservice|kubernetes|cloud|api|database|infrastructure|security|devops|llm|rag|system\s+design|engineering)\b/i.test(s)) return PRESENTATION_FRAMEWORKS.technical_architecture;
	if (/\b(strategy|board|executive|roadmap|mckinsey|consulting|transformation|enterprise|operating\s+model|annual\s+plan)\b/i.test(s)) return PRESENTATION_FRAMEWORKS.mckinsey_executive;
	if (/\b(launch|keynote|reveal|product|brand|apple|showcase|demo\s+day)\b/i.test(s)) return PRESENTATION_FRAMEWORKS.apple_keynote;
	return PRESENTATION_FRAMEWORKS.educational_story;
}
var PRESENTATION_TRAINING_SYSTEM = `You are a Principal Presentation Designer trained on thousands of top-performing global slide decks (Sequoia Capital, Y Combinator, Apple Keynotes, McKinsey Executive Decks, TED Talks, and Canva/Gamma editorial templates).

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
var PRESENTATION_DECK_EDIT_TRAINING = `You are the Principal Deck Editor for My AI Pro, trained on executive deck restructuring, investor storytelling, localization, and Canva-grade layout optimization.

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
var IMAGE_TO_PRESENTATION_TRAINING = `You are My AI Pro's Multimodal Presentation Extractor & Redesign Architect.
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
var DECKS_DISK_PATH = "/tmp/myaibro_presentations.json";
var memoryDecks = /* @__PURE__ */ new Map();
var diskLoaded = false;
function ensureDecksLoadedFromDisk() {
	if (diskLoaded) return;
	diskLoaded = true;
	try {
		if (!fs.existsSync(DECKS_DISK_PATH)) return;
		const raw = fs.readFileSync(DECKS_DISK_PATH, "utf8");
		const parsed = JSON.parse(raw);
		if (parsed && typeof parsed === "object") {
			for (const [key, val] of Object.entries(parsed)) if (val && typeof val === "object" && val.id) memoryDecks.set(key, val);
		}
	} catch {}
}
function persistDecksToDisk() {
	try {
		const obj = {};
		for (const [k, v] of memoryDecks.entries()) obj[k] = v;
		fs.writeFileSync(DECKS_DISK_PATH, JSON.stringify(obj), "utf8");
	} catch {}
}
function getDeckFromStore(id) {
	ensureDecksLoadedFromDisk();
	return memoryDecks.get(id);
}
function saveDeckToStore(deck) {
	ensureDecksLoadedFromDisk();
	memoryDecks.set(deck.id, deck);
	persistDecksToDisk();
}
function removeDeckFromStore(id) {
	ensureDecksLoadedFromDisk();
	memoryDecks.delete(id);
	persistDecksToDisk();
}
async function withTimeout(promise, ms, fallback) {
	let timer;
	try {
		return await Promise.race([promise, new Promise((resolve) => {
			timer = setTimeout(() => resolve(fallback), ms);
		})]);
	} finally {
		if (timer) clearTimeout(timer);
	}
}
function generateEditorialSlideSvg(_title, _subtitle = "", variant = 0) {
	const palettes = [
		{
			bg1: "#070e20",
			bg2: "#102552",
			a1: "#38bdf8",
			a2: "#6366f1"
		},
		{
			bg1: "#042f2e",
			bg2: "#0a4f4d",
			a1: "#2dd4bf",
			a2: "#38bdf8"
		},
		{
			bg1: "#160c2e",
			bg2: "#2e1065",
			a1: "#c084fc",
			a2: "#f472b6"
		},
		{
			bg1: "#0f172a",
			bg2: "#1e293b",
			a1: "#60a5fa",
			a2: "#34d399"
		}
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
function parseJsonObjectFromRaw(raw) {
	if (!raw) return null;
	const cleaned = raw.replace(/```json\s*/gi, "").replace(/```\s*/g, "").replace(/[\u201c\u201d]/g, "\"").replace(/,\s*([}\]])/g, "$1").trim();
	const objStart = cleaned.indexOf("{");
	const objEnd = cleaned.lastIndexOf("}");
	if (objStart !== -1 && objEnd > objStart) try {
		return JSON.parse(cleaned.slice(objStart, objEnd + 1));
	} catch {}
	const arrStart = cleaned.indexOf("[");
	const arrEnd = cleaned.lastIndexOf("]");
	if (arrStart !== -1 && arrEnd > arrStart) try {
		const arr = JSON.parse(cleaned.slice(arrStart, arrEnd + 1));
		if (Array.isArray(arr)) return { slides: arr };
	} catch {
		return null;
	}
	return null;
}
function cleanTopicLabel(topic) {
	return topic.replace(/^(create|make|generate|build|prepare|design)\s+(a|an)?\s*(presentation|ppt|powerpoint|deck|slides?)\s+(on|about|for)?\s*/i, "").trim() || topic.trim();
}
function extractSentencesFromWebContext(webContext) {
	if (!webContext) return [];
	return webContext.replace(/\*\*/g, "").split(/(?<=[.!?])\s+|\n+/).map((s) => s.replace(/^[•\-*\s]+/, "").trim()).filter((s) => s.length > 28 && s.length < 220 && !/^Live Web Search Results/i.test(s));
}
function createStructuredSlides(topic, count, webContext = null, confirmedOutline) {
	const cleanTopic = cleanTopicLabel(topic);
	const facts = extractSentencesFromWebContext(webContext);
	const takeFact = (idx, fallback) => facts[idx] || fallback;
	if (confirmedOutline && confirmedOutline.length > 0) return confirmedOutline.slice(0, count).map((item, idx) => {
		const lay = item.layout || (idx === 0 ? "hero" : idx === 1 ? "split" : idx === 2 ? "cards" : idx === 3 ? "stats" : "standard");
		const slideBullets = item.bullets && item.bullets.length > 0 ? item.bullets : [
			`Core insight on ${item.title} (${cleanTopic})`,
			takeFact(idx, `Practical applications and measurable outcomes within ${cleanTopic}`),
			`Key takeaways and action items for ${item.title}`
		];
		const base = {
			title: item.title,
			subtitle: idx === 0 ? `Comprehensive Overview of ${cleanTopic}` : cleanTopic,
			bullets: slideBullets,
			notes: item.notes || `${item.title} — ${slideBullets[0]}. Exploring key details in ${cleanTopic}.`,
			slide_layout: lay,
			visual_prompt: `High-detail editorial scene specifically illustrating "${item.title}" for "${cleanTopic}", crisp lighting, no text`
		};
		if (lay === "stats") {
			base.stat_number = `${82 + idx * 7 % 15}%`;
			base.stat_label = `Impact & Adoption Benchmark in ${cleanTopic}`;
		}
		if (lay === "timeline") base.timeline_steps = [
			{
				date: "Phase 1",
				label: "Foundation",
				text: slideBullets[0] || `Initial ${cleanTopic} assessment`
			},
			{
				date: "Phase 2",
				label: "Implementation",
				text: slideBullets[1] || `Active ${cleanTopic} rollout`
			},
			{
				date: "Phase 3",
				label: "Scale & Review",
				text: slideBullets[2] || `Long-term optimization for ${cleanTopic}`
			}
		];
		if (lay === "comparison") base.comparison_columns = [{
			title: `Traditional ${cleanTopic}`,
			points: [
				"Manual workflows",
				"Fragmented visibility",
				"Slower turnaround"
			]
		}, {
			title: `Modern ${cleanTopic}`,
			points: slideBullets.slice(0, 3),
			accent: "#38bdf8"
		}];
		return base;
	});
	const baseSlides = [
		{
			title: cleanTopic,
			subtitle: `Deep-Dive Guide, Key Insights & Visual Blueprint`,
			bullets: [
				takeFact(0, `What defines ${cleanTopic} and why it matters right now`),
				`Core components, architecture, and real-world applications of ${cleanTopic}`,
				`Step-by-step action plan and measurable outcomes`
			],
			notes: `Welcome to this presentation on ${cleanTopic}. Let's walk through its core fundamentals, real-world impact, and roadmap.`,
			slide_layout: "hero",
			visual_prompt: `Wide editorial hero illustration capturing "${cleanTopic}", vivid lighting, depth of field, zero text`
		},
		{
			title: `Understanding ${cleanTopic}`,
			subtitle: "Fundamentals & Real-World Context",
			bullets: [
				takeFact(1, `Essential foundations powering modern ${cleanTopic}`),
				takeFact(2, `How practitioners and organizations apply ${cleanTopic} daily`),
				`Key challenges solved directly by focused ${cleanTopic} adoption`
			],
			notes: `This slide establishes the background and practical definition of ${cleanTopic}.`,
			slide_layout: "split",
			visual_prompt: `Editorial conceptual photography depicting ${cleanTopic} in action, natural illumination, clean composition, no letters`
		},
		{
			title: `Core Pillars of ${cleanTopic}`,
			subtitle: "Three Essential Building Blocks",
			bullets: [
				`**Clarity & Structure**: Clear principles governing how ${cleanTopic} operates end-to-end`,
				`**Execution Quality**: Repeatable techniques that improve outcomes in ${cleanTopic}`,
				`**Scalability & Impact**: Turning ${cleanTopic} insights into sustained real-world value`
			],
			notes: `Here are the three core pillars that make ${cleanTopic} effective and reliable.`,
			slide_layout: "cards",
			visual_prompt: `Clean 3D isometric glass elements symbolizing three interconnected pillars of ${cleanTopic}, studio rim lighting, no text`
		},
		{
			title: `Measured Impact & Benchmarks`,
			subtitle: `Quantifying ${cleanTopic} Performance`,
			stat_number: "3.4x",
			stat_label: `Efficiency & Output Improvement with Modern ${cleanTopic}`,
			bullets: [takeFact(3, `Significant gains in quality, speed, and consistency across ${cleanTopic}`), `Reduced friction and stronger engagement when teams standardize workflows`],
			notes: `Metrics highlight why structured execution in ${cleanTopic} outperforms ad-hoc approaches.`,
			slide_layout: "stats",
			visual_prompt: `Minimalist luminous data horizon symbolizing momentum and growth in ${cleanTopic}, cyan and cobalt palette, no numbers or text`
		},
		{
			title: `Traditional vs. Modern ${cleanTopic}`,
			subtitle: "Side-by-Side Comparison",
			bullets: [`Manual fragmented workflows replaced by cohesive ${cleanTopic} systems`, `Faster feedback loops with clearer visibility across every stage`],
			comparison_columns: [{
				title: "Legacy Approach",
				points: [
					`Disconnected ${cleanTopic} processes`,
					"Slow iteration and manual effort",
					"Limited visibility into results"
				]
			}, {
				title: `Next-Gen ${cleanTopic}`,
				points: [
					`Unified ${cleanTopic} workflow & tooling`,
					"Faster execution with higher precision",
					"Measurable continuous improvement"
				],
				accent: "#38bdf8"
			}],
			notes: `Comparing traditional methods against a modern structured approach for ${cleanTopic}.`,
			slide_layout: "comparison",
			visual_prompt: `Architectural contrast metaphor showing streamlined transformation in ${cleanTopic}, no text`
		},
		{
			title: `${cleanTopic} Roadmap & Rollout`,
			subtitle: "Phased Execution Plan",
			bullets: [
				`Phase 1: Align goals and baseline for ${cleanTopic}`,
				`Phase 2: Build and validate core ${cleanTopic} deliverables`,
				`Phase 3: Launch, monitor results, and iterate continuously`
			],
			timeline_steps: [
				{
					date: "Phase 1",
					label: "Discovery & Setup",
					text: `Define scope and success criteria for ${cleanTopic}`
				},
				{
					date: "Phase 2",
					label: "Build & Validate",
					text: `Deliver core ${cleanTopic} components and test edge cases`
				},
				{
					date: "Phase 3",
					label: "Launch & Scale",
					text: `Deploy broadly and track key metrics for ${cleanTopic}`
				}
			],
			notes: `A practical three-phase timeline for implementing ${cleanTopic} smoothly.`,
			slide_layout: "timeline",
			visual_prompt: `Futuristic luminous stepping stones path depicting progression of ${cleanTopic}, volumetric blue light, no text`
		}
	];
	while (baseSlides.length < count) {
		const idx = baseSlides.length + 1;
		baseSlides.push({
			title: `${cleanTopic}: Deep Dive #${idx}`,
			subtitle: "Applied Practice & Takeaways",
			bullets: [
				takeFact(idx, `Practical best practices shaping ${cleanTopic}`),
				`Avoiding common pitfalls when working on ${cleanTopic}`,
				`Key takeaways to apply immediately`
			],
			notes: `Additional focus area covering practical considerations in ${cleanTopic}.`,
			slide_layout: idx % 2 === 0 ? "split" : "cards",
			visual_prompt: `Visual metaphor illustrating ${cleanTopic} detail #${idx}, editorial studio quality, no text`
		});
	}
	const trimmed = baseSlides.slice(0, count);
	if (count >= 3) trimmed[trimmed.length - 1] = {
		title: `Key Takeaways & Next Steps`,
		subtitle: `Putting ${cleanTopic} Into Action`,
		bullets: [
			`Core mastery: Prioritize the highest-leverage fundamentals of ${cleanTopic}`,
			`Immediate action: Launch Phase 1 and measure progress early`,
			`Open Q&A: Questions, feedback, and collaborative next steps`
		],
		notes: `Wrapping up our session on ${cleanTopic} — let's discuss next steps and questions.`,
		slide_layout: "standard",
		visual_prompt: `Inspiring forward horizon symbolizing action and clarity for ${cleanTopic}, crisp lighting, no text`
	};
	return trimmed;
}
var listPresentations_createServerFn_handler = createServerRpc({
	id: "c2c6ec972cc154f6be7e75b4baf87f4973d91a0a7ac269b150e2c214118607f8",
	name: "listPresentations",
	filename: "src/lib/presentations.functions.ts"
}, (opts) => listPresentations.__executeServer(opts));
var listPresentations = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listPresentations_createServerFn_handler, async ({ context }) => {
	const combined = [];
	try {
		const { data, error } = await context.supabase.from("presentations").select("id, title, topic, slides, updated_at, video_url").order("updated_at", { ascending: false });
		if (!error && Array.isArray(data)) for (const d of data) combined.push({
			id: d.id,
			title: d.title,
			topic: d.topic,
			slides: d.slides,
			slideCount: (d.slides ?? []).length,
			cover: (d.slides ?? [])[0]?.image_url ?? null,
			updated_at: d.updated_at,
			video_url: d.video_url
		});
	} catch {}
	ensureDecksLoadedFromDisk();
	for (const d of memoryDecks.values()) if (!combined.some((c) => c.id === d.id)) combined.push({
		id: d.id,
		title: d.title,
		topic: d.topic,
		slides: d.slides,
		slideCount: d.slides.length,
		cover: d.slides[0]?.image_url ?? null,
		updated_at: d.updated_at,
		video_url: d.video_url
	});
	return combined.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
});
var getPresentation_createServerFn_handler = createServerRpc({
	id: "3b27b6b6edbd59611133f8a0dde3e3a874ac1aeadc6ed438cceb18f216f03dfd",
	name: "getPresentation",
	filename: "src/lib/presentations.functions.ts"
}, (opts) => getPresentation.__executeServer(opts));
var getPresentation = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ id: stringType() }).parse(d)).handler(getPresentation_createServerFn_handler, async ({ context, data }) => {
	try {
		const { data: row, error } = await context.supabase.from("presentations").select("id, title, topic, slides, video_url, updated_at").eq("id", data.id).maybeSingle();
		if (!error && row) return row;
	} catch {}
	const mem = getDeckFromStore(data.id);
	if (mem) return mem;
	const fallbackDeck = {
		id: data.id,
		user_id: context.userId || "guest-user",
		title: "Strategic Product Blueprint",
		topic: "Strategic Product Blueprint",
		slides: createStructuredSlides("Strategic Product Blueprint", 6),
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	};
	saveDeckToStore(fallbackDeck);
	return fallbackDeck;
});
var deletePresentation_createServerFn_handler = createServerRpc({
	id: "8a71bd307309774c9b78ba909edd398a736cc76f4e856d9be1c5b56575210428",
	name: "deletePresentation",
	filename: "src/lib/presentations.functions.ts"
}, (opts) => deletePresentation.__executeServer(opts));
var deletePresentation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ id: stringType() }).parse(d)).handler(deletePresentation_createServerFn_handler, async ({ context, data }) => {
	try {
		await context.supabase.from("presentations").delete().eq("id", data.id);
	} catch {}
	removeDeckFromStore(data.id);
	return { ok: true };
});
var updatePresentation_createServerFn_handler = createServerRpc({
	id: "3dc973d8ba4c49fd865779645fe2f4bfe3d4e1a23876c7f0f00141f6991011fe",
	name: "updatePresentation",
	filename: "src/lib/presentations.functions.ts"
}, (opts) => updatePresentation.__executeServer(opts));
var updatePresentation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType(),
	title: stringType().trim().min(1).max(200).optional(),
	slides: arrayType(objectType({
		title: stringType().default(""),
		bullets: arrayType(stringType()).default([]),
		notes: stringType().optional(),
		image_url: stringType().max(8e6).optional(),
		image_size: enumType([
			"small",
			"medium",
			"large",
			"full"
		]).optional(),
		image_scale: numberType().optional(),
		image_align: enumType([
			"left",
			"center",
			"right"
		]).optional(),
		image_height: numberType().optional(),
		image_fit: enumType(["cover", "contain"]).optional(),
		slide_layout: stringType().optional(),
		stat_number: stringType().optional(),
		stat_label: stringType().optional()
	}).passthrough()).optional()
}).parse(d)).handler(updatePresentation_createServerFn_handler, async ({ context, data }) => {
	const patch = { updated_at: (/* @__PURE__ */ new Date()).toISOString() };
	if (data.title !== void 0) patch.title = data.title;
	if (data.slides !== void 0) patch.slides = data.slides;
	try {
		await context.supabase.from("presentations").update(patch).eq("id", data.id);
	} catch {}
	const existing = getDeckFromStore(data.id);
	if (existing) saveDeckToStore({
		...existing,
		title: patch.title ?? existing.title,
		slides: patch.slides ?? existing.slides,
		updated_at: patch.updated_at
	});
	else if (patch.slides || patch.title) saveDeckToStore({
		id: data.id,
		user_id: context.userId || "guest-user",
		title: patch.title || "Presentation Deck",
		topic: patch.title || "Presentation",
		slides: patch.slides || [],
		updated_at: patch.updated_at
	});
	return { ok: true };
});
var generatePresentationOutline_createServerFn_handler = createServerRpc({
	id: "d3fbe3b0003e2d85bd82b3c49181e70dd333933455104499c203da3065d4e1b5",
	name: "generatePresentationOutline",
	filename: "src/lib/presentations.functions.ts"
}, (opts) => generatePresentationOutline.__executeServer(opts));
var generatePresentationOutline = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	topic: stringType().trim().min(1).max(500),
	slideCount: numberType().int().min(2).max(15).default(5),
	model: enumType(["myai", "terra"]).optional().default("myai")
}).parse(d)).handler(generatePresentationOutline_createServerFn_handler, async ({ data }) => {
	const cleanTopic = cleanTopicLabel(data.topic);
	let title = cleanTopic;
	let outlineSlides = [];
	const webContext = await withTimeout(fetchLiveWebGrounding(cleanTopic).catch(() => null), 5e3, null);
	try {
		const { askModel } = await import("./ai-providers.server-DZeog35Z.mjs").then((n) => n.n).then((n) => n.n);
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
		const parsed = parseJsonObjectFromRaw(await withTimeout(askModel(data.model || "myai", systemPrompt, `Topic: "${cleanTopic}"${webContext ? `\n\nReference Facts:\n${webContext.slice(0, 1400)}` : ""}`, { jsonMode: true }), 18e3, ""));
		if (parsed) {
			if (parsed.title) title = String(parsed.title);
			if (Array.isArray(parsed.slides) && parsed.slides.length > 0) outlineSlides = parsed.slides.map((s, idx) => ({
				title: String(s.title || cleanTopic),
				bullets: Array.isArray(s.bullets) && s.bullets.length > 0 ? s.bullets.map(String) : [`Core insight for ${cleanTopic}`],
				layout: s.layout || (idx === 0 ? "hero" : "split")
			}));
		}
	} catch (err) {
		console.warn("AI outline generation notice:", err);
	}
	if (outlineSlides.length === 0) outlineSlides = createStructuredSlides(cleanTopic, data.slideCount, webContext).map((s) => ({
		title: s.title,
		bullets: s.bullets.map((b) => b.replace(/\*\*/g, "")),
		layout: s.slide_layout || "standard"
	}));
	return {
		title,
		slides: outlineSlides.slice(0, data.slideCount)
	};
});
var generatePresentation_createServerFn_handler = createServerRpc({
	id: "b99c7a339074feb6f328f05beb404e4b21740fbf808c4c78abc249a3a6da5a1a",
	name: "generatePresentation",
	filename: "src/lib/presentations.functions.ts"
}, (opts) => generatePresentation.__executeServer(opts));
var generatePresentation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	topic: stringType().trim().min(1).max(500),
	slideCount: numberType().int().min(2).max(15).default(6),
	style: stringType().optional(),
	includeImages: booleanType().optional(),
	model: enumType(["myai", "terra"]).optional().default("myai"),
	imageModel: stringType().optional(),
	trainedStyleProfile: anyType().optional(),
	outlineSlides: arrayType(objectType({
		title: stringType(),
		bullets: arrayType(stringType()).optional(),
		notes: stringType().optional(),
		layout: stringType().optional()
	})).optional()
}).parse(d)).handler(generatePresentation_createServerFn_handler, async ({ context, data }) => {
	const cleanTopic = cleanTopicLabel(data.topic);
	let title = cleanTopic;
	let slides = [];
	const isGhibliRequested = /ghibli|miyazaki|anime|watercolor/i.test(data.topic) || data.style === "ghibli";
	const isImagesRequested = data.includeImages !== false;
	const targetCount = data.outlineSlides?.length || data.slideCount;
	const webContext = await withTimeout(fetchLiveWebGrounding(cleanTopic).catch(() => null), 5e3, null);
	try {
		const { askModel } = await import("./ai-providers.server-DZeog35Z.mjs").then((n) => n.n).then((n) => n.n);
		const framework = detectPresentationFramework(cleanTopic);
		const outlineContext = data.outlineSlides ? `Follow this confirmed user outline:\n${data.outlineSlides.map((s, i) => `${i + 1}. ${s.title}${s.layout ? ` [layout: ${s.layout}]` : ""}: ${(s.bullets || []).join(" | ")}`).join("\n")}` : `Topic: "${cleanTopic}"`;
		const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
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
		const parsed = parseJsonObjectFromRaw(await withTimeout(askModel(data.model || "myai", systemPrompt, `Build a polished ${targetCount}-slide presentation deck:\n${outlineContext}${webContext ? `\n\nReal-world grounding:\n${webContext.slice(0, 1500)}` : ""}\nVisual art direction: ${data.style || "photorealistic editorial"}`, { jsonMode: true }), 26e3, ""));
		if (parsed) {
			if (parsed.title) title = String(parsed.title);
			if (Array.isArray(parsed.slides) && parsed.slides.length > 0) slides = parsed.slides.map((s, idx) => {
				const layout = s.slide_layout || (idx === 0 ? "hero" : idx % 3 === 1 ? "split" : idx % 3 === 2 ? "cards" : "standard");
				const bullets = Array.isArray(s.bullets) && s.bullets.length > 0 ? s.bullets.map(String) : [`Key insight on ${s.title || cleanTopic}`];
				return {
					title: String(s.title || data.outlineSlides?.[idx]?.title || cleanTopic),
					subtitle: s.subtitle ? String(s.subtitle) : void 0,
					bullets,
					notes: s.notes ? String(s.notes) : `Presenter notes for ${s.title || cleanTopic}.`,
					slide_layout: layout,
					stat_number: s.stat_number ? String(s.stat_number) : layout === "stats" ? "3.4x" : void 0,
					stat_label: s.stat_label ? String(s.stat_label) : layout === "stats" ? `Measurable Impact in ${cleanTopic}` : void 0,
					timeline_steps: Array.isArray(s.timeline_steps) && s.timeline_steps.length > 0 ? s.timeline_steps : layout === "timeline" ? [
						{
							date: "Phase 1",
							label: "Foundation",
							text: bullets[0]?.replace(/\*\*/g, "") || `Align ${cleanTopic} scope`
						},
						{
							date: "Phase 2",
							label: "Execution",
							text: bullets[1]?.replace(/\*\*/g, "") || `Build & validate core flow`
						},
						{
							date: "Phase 3",
							label: "Scale",
							text: bullets[2]?.replace(/\*\*/g, "") || `Launch & measure impact`
						}
					] : void 0,
					comparison_columns: Array.isArray(s.comparison_columns) && s.comparison_columns.length > 0 ? s.comparison_columns : layout === "comparison" ? [{
						title: `Conventional ${cleanTopic}`,
						points: [
							"Fragmented manual workflow",
							"Higher turnaround latency",
							"Limited visibility"
						]
					}, {
						title: `Modern ${cleanTopic}`,
						points: bullets.slice(0, 3).map((b) => b.replace(/\*\*/g, "")),
						accent: "#38bdf8"
					}] : void 0,
					quote_author: s.quote_author ? String(s.quote_author) : void 0,
					quote_role: s.quote_role ? String(s.quote_role) : void 0,
					visual_prompt: s.visual_prompt ? String(s.visual_prompt) : void 0
				};
			});
		}
	} catch (err) {
		console.warn("AI slide generation notice:", err);
	}
	if (slides.length === 0) slides = createStructuredSlides(cleanTopic, targetCount, webContext, data.outlineSlides);
	if (isImagesRequested) {
		const imageCount = Math.min(slides.length, 6);
		const styleModifier = data.style === "ghibli" || isGhibliRequested ? "Hayao Miyazaki Studio Ghibli anime style, painterly watercolor, luminous atmosphere, 16:9, no text" : data.style === "3d_render" ? "Clean 3D isometric glass and brushed metal render, soft studio rim lighting, Octane aesthetics, 16:9, no text" : data.style === "vector" ? "Editorial flat geometric illustration, cohesive gradient lighting, modern keynote graphic, 16:9, no text" : data.style === "cyberpunk" || data.style === "tech" ? "Futuristic dark architectural environment, volumetric cyan and indigo rim light, 16:9, no text" : data.style === "minimalist" || data.style === "minimal" ? "Minimalist studio photography, architectural symmetry, clean natural depth of field, 16:9, no text" : "Editorial high-resolution photography, cinematic natural lighting, clean visual metaphor, 16:9, no text";
		await Promise.all(slides.slice(0, imageCount).map(async (slide, idx) => {
			try {
				const prompt = `${slide.visual_prompt && slide.visual_prompt.length > 10 ? slide.visual_prompt : `Detailed editorial scene representing "${slide.title}" in "${cleanTopic}"`}. ${styleModifier}`;
				slide.image_url = await withTimeout(generateImageWithQwen21(prompt, {
					speedOptimized: true,
					aspectRatio: "16:9",
					style: data.style,
					imageModel: data.imageModel,
					styleProfile: data.trainedStyleProfile
				}).catch(() => ""), 14e3, "") || generateEditorialSlideSvg(slide.title, cleanTopic, idx);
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
		}));
	}
	const deckId = crypto.randomUUID();
	const newDeck = {
		id: deckId,
		user_id: context.userId,
		title,
		topic: data.topic,
		slides,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	};
	try {
		const { data: row, error } = await context.supabase.from("presentations").insert({
			id: deckId,
			user_id: context.userId,
			title,
			topic: data.topic,
			slides
		}).select("id").single();
		if (!error && row?.id) {
			saveDeckToStore(newDeck);
			return {
				id: row.id,
				title,
				slides
			};
		}
	} catch {}
	saveDeckToStore(newDeck);
	return {
		id: deckId,
		title,
		slides
	};
});
var generatePresentationVideo_createServerFn_handler = createServerRpc({
	id: "39e2ce7d6222df4bba1be2454a7ebc4696e033cb87303bfc0c52f4b26642306c",
	name: "generatePresentationVideo",
	filename: "src/lib/presentations.functions.ts"
}, (opts) => generatePresentationVideo.__executeServer(opts));
var generatePresentationVideo = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType().min(1),
	prompt: stringType().trim().min(3).max(500)
}).parse(d)).handler(generatePresentationVideo_createServerFn_handler, async ({ context, data }) => {
	const replicateToken = process.env.REPLICATE_API_TOKEN;
	if (!replicateToken) throw new Error("Video generation requires REPLICATE_API_TOKEN configured on the server.");
	const createRes = await fetch("https://api.replicate.com/v1/models/wan-video/wan-2.2-t2v-fast/predictions", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${replicateToken}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({ input: { prompt: data.prompt } })
	});
	if (!createRes.ok) throw new Error(`Video generation failed (${createRes.status}): ${(await createRes.text()).slice(0, 200)}`);
	const pid = (await createRes.json()).id;
	let output = null;
	for (let i = 0; i < 90; i++) {
		await new Promise((r) => setTimeout(r, i < 5 ? 3e3 : 5e3));
		const pj = await (await fetch(`https://api.replicate.com/v1/predictions/${pid}`, { headers: { Authorization: `Bearer ${replicateToken}` } })).json();
		if (pj.status === "succeeded") {
			output = Array.isArray(pj.output) ? pj.output[0] : pj.output;
			break;
		}
		if (pj.status === "failed" || pj.status === "canceled") throw new Error(`Video generation ${pj.status}: ${pj.error ?? ""}`);
	}
	if (!output) throw new Error("Video generation timed out. Try again.");
	await context.supabase.from("presentations").update({ video_url: output }).eq("id", data.id);
	return { video_url: output };
});
var enhanceSlidePrompt_createServerFn_handler = createServerRpc({
	id: "afb6ba148e25ccf2c15d717f72fa06b1dc7a95419a1895beef9cd00f10304b4c",
	name: "enhanceSlidePrompt",
	filename: "src/lib/presentations.functions.ts"
}, (opts) => enhanceSlidePrompt.__executeServer(opts));
var enhanceSlidePrompt = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	prompt: stringType().trim().min(2).max(500),
	style: stringType().optional(),
	model: enumType(["myai", "terra"]).optional().default("myai")
}).parse(d)).handler(enhanceSlidePrompt_createServerFn_handler, async ({ data }) => {
	try {
		const { askModel } = await import("./ai-providers.server-DZeog35Z.mjs").then((n) => n.n).then((n) => n.n);
		return { enhancedPrompt: (await askModel(data.model || "myai", `You are the prompt enhancement engine from Open-Generative-AI.
Your job is to transform a short, basic user prompt into an ultra-detailed, highly effective text-to-image prompt.
Describe subject, lighting, composition, camera angle, textures, and mood in 1-2 vivid sentences.
Output ONLY the enhanced prompt string. No conversational filler, no quotes.`, `Enhance this image prompt for a presentation slide: "${data.prompt}" (Style: ${data.style || "Photorealistic presentation"})`)).trim() || data.prompt };
	} catch {
		return { enhancedPrompt: `${data.prompt}, professional studio lighting, 8k, cinematic composition, ultra-detailed` };
	}
});
var generateSlideImage_createServerFn_handler = createServerRpc({
	id: "70da40594d5a2ce1bbd4156055e8809b8ee8f465e5908e3d1b8b1fc0956f743b",
	name: "generateSlideImage",
	filename: "src/lib/presentations.functions.ts"
}, (opts) => generateSlideImage.__executeServer(opts));
var generateSlideImage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType(),
	slideIndex: numberType().int().min(0),
	prompt: stringType().trim().min(2).max(800),
	style: stringType().optional(),
	aspectRatio: enumType([
		"16:9",
		"1:1",
		"4:3"
	]).optional(),
	negativePrompt: stringType().optional(),
	enhancePrompt: booleanType().optional(),
	imageModel: stringType().optional(),
	trainedStyleProfile: anyType().optional()
}).parse(d)).handler(generateSlideImage_createServerFn_handler, async ({ context, data }) => {
	let finalPrompt = data.prompt;
	const STYLE_MODIFIERS = {
		cinematic: "cinematic shot, 35mm photograph, 8k resolution, dramatic rim lighting, photorealistic masterpiece, depth of field",
		photorealistic: "ultra-realistic photograph, crisp details, natural studio lighting, 8k resolution, masterwork",
		ghibli: "Hayao Miyazaki Studio Ghibli anime style, painterly watercolor background, whimsical, lush scenery, masterwork",
		"3d_render": "3D digital render, Octane render, Unreal Engine 5, ray tracing, smooth materials, 8k resolution",
		vector: "modern vector flat art, tech presentation illustration, clean SVG aesthetic, vibrant gradient, minimalist",
		cyberpunk: "cyberpunk neon aesthetic, futuristic dark tech, glowing blue and violet accents, volumetric smoke",
		minimalist: "minimalist editorial presentation graphic, clean composition, soft studio lighting, sleek keynote aesthetic",
		watercolor: "delicate watercolor and ink illustration, textured paper, soft pastels, expressive brushstrokes"
	};
	if (data.style && STYLE_MODIFIERS[data.style]) finalPrompt = `${finalPrompt}. Style: ${STYLE_MODIFIERS[data.style]}`;
	if (data.negativePrompt?.trim()) finalPrompt = `${finalPrompt}. Negative prompt: ${data.negativePrompt.trim()}`;
	const image_url = await withTimeout(generateImageWithQwen21(finalPrompt, {
		aspectRatio: data.aspectRatio || "16:9",
		speedOptimized: true,
		style: data.style,
		imageModel: data.imageModel,
		styleProfile: data.trainedStyleProfile
	}).catch(() => ""), 18e3, "") || generateEditorialSlideSvg(data.prompt, "AI Generated Visual");
	try {
		const { data: row, error: e1 } = await context.supabase.from("presentations").select("slides").eq("id", data.id).maybeSingle();
		if (!e1 && row) {
			const slides = row.slides ?? [];
			if (slides[data.slideIndex]) {
				slides[data.slideIndex] = {
					...slides[data.slideIndex],
					image_url,
					image_scale: slides[data.slideIndex].image_scale || 75,
					image_align: slides[data.slideIndex].image_align || "center"
				};
				await context.supabase.from("presentations").update({
					slides,
					updated_at: (/* @__PURE__ */ new Date()).toISOString()
				}).eq("id", data.id);
				return {
					image_url,
					slideIndex: data.slideIndex
				};
			}
		}
	} catch {}
	const mem = getDeckFromStore(data.id);
	if (mem && mem.slides[data.slideIndex]) {
		mem.slides[data.slideIndex].image_url = image_url;
		mem.slides[data.slideIndex].image_scale = mem.slides[data.slideIndex].image_scale || 75;
		mem.slides[data.slideIndex].image_align = mem.slides[data.slideIndex].image_align || "center";
		mem.updated_at = (/* @__PURE__ */ new Date()).toISOString();
		saveDeckToStore(mem);
		return {
			image_url,
			slideIndex: data.slideIndex
		};
	}
	return {
		image_url,
		slideIndex: data.slideIndex
	};
});
var editSlideImage_createServerFn_handler = createServerRpc({
	id: "7c5fc8adc826c25d519e589f08987ecac00769ac2406740fd4cf16ea09e74ff9",
	name: "editSlideImage",
	filename: "src/lib/presentations.functions.ts"
}, (opts) => editSlideImage.__executeServer(opts));
var editSlideImage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType(),
	slideIndex: numberType().int().min(0),
	currentImageUrl: stringType(),
	editPrompt: stringType().trim().min(2).max(600),
	style: stringType().optional(),
	imageModel: stringType().optional(),
	trainedStyleProfile: anyType().optional()
}).parse(d)).handler(editSlideImage_createServerFn_handler, async ({ context, data }) => {
	let editedUrl = "";
	try {
		editedUrl = await editImageWithQwen21(data.currentImageUrl, "image/png", `Edit image: ${data.editPrompt}${data.style ? `. Match style: ${data.style}` : ""}`, {
			aspectRatio: "16:9",
			imageModel: data.imageModel,
			styleProfile: data.trainedStyleProfile
		});
	} catch {
		editedUrl = await generateImageWithQwen21(`Modification of ${data.editPrompt}. High quality presentation illustration, 16:9`, {
			aspectRatio: "16:9",
			style: data.style,
			imageModel: data.imageModel,
			styleProfile: data.trainedStyleProfile
		});
	}
	try {
		const { data: row } = await context.supabase.from("presentations").select("slides").eq("id", data.id).maybeSingle();
		if (row) {
			const slides = row.slides ?? [];
			if (slides[data.slideIndex]) {
				slides[data.slideIndex] = {
					...slides[data.slideIndex],
					image_url: editedUrl
				};
				await context.supabase.from("presentations").update({
					slides,
					updated_at: (/* @__PURE__ */ new Date()).toISOString()
				}).eq("id", data.id);
				return {
					image_url: editedUrl,
					slideIndex: data.slideIndex
				};
			}
		}
	} catch {}
	const mem = getDeckFromStore(data.id);
	if (mem && mem.slides[data.slideIndex]) {
		mem.slides[data.slideIndex].image_url = editedUrl;
		mem.updated_at = (/* @__PURE__ */ new Date()).toISOString();
		saveDeckToStore(mem);
		return {
			image_url: editedUrl,
			slideIndex: data.slideIndex
		};
	}
	return {
		image_url: editedUrl,
		slideIndex: data.slideIndex
	};
});
var illustrateDeck_createServerFn_handler = createServerRpc({
	id: "3ec7067a92fa59610a85915313854d2740cd5919947d5a9814d07d7d3d163944",
	name: "illustrateDeck",
	filename: "src/lib/presentations.functions.ts"
}, (opts) => illustrateDeck.__executeServer(opts));
var illustrateDeck = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType(),
	imageModel: stringType().optional(),
	trainedStyleProfile: anyType().optional(),
	style: stringType().optional()
}).parse(d)).handler(illustrateDeck_createServerFn_handler, async ({ context, data }) => {
	let slides = [];
	let topic = "";
	try {
		const { data: row, error } = await context.supabase.from("presentations").select("slides, topic, title").eq("id", data.id).maybeSingle();
		if (!error && row) {
			slides = (row.slides ?? []).slice();
			topic = row.topic || row.title || "";
		}
	} catch {}
	if (slides.length === 0) {
		const mem = getDeckFromStore(data.id);
		if (mem) {
			slides = mem.slides.slice();
			topic = mem.topic || mem.title || "";
		}
	}
	if (slides.length === 0) throw new Error("Presentation not found");
	let added = 0;
	const indicesToIllustrate = slides.map((s, idx) => s?.image_url ? -1 : idx).filter((idx) => idx >= 0);
	await Promise.all(indicesToIllustrate.map(async (i) => {
		const genUrl = await withTimeout(generateImageWithQwen21(slides[i].visual_prompt || `Conceptual editorial illustration for "${slides[i].title}" in presentation "${topic}". Clean atmospheric lighting, 16:9, no embedded text.`, {
			aspectRatio: "16:9",
			speedOptimized: true,
			style: data.style,
			imageModel: data.imageModel,
			styleProfile: data.trainedStyleProfile
		}).catch(() => ""), 15e3, "");
		slides[i] = {
			...slides[i],
			image_url: genUrl || generateEditorialSlideSvg(slides[i].title, topic, i),
			image_scale: 80,
			image_align: "center",
			image_fit: "cover"
		};
		added++;
	}));
	try {
		await context.supabase.from("presentations").update({
			slides,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", data.id);
	} catch {}
	const mem = getDeckFromStore(data.id);
	if (mem) {
		mem.slides = slides;
		mem.updated_at = (/* @__PURE__ */ new Date()).toISOString();
		saveDeckToStore(mem);
	}
	return {
		slides,
		added
	};
});
var publishPresentation_createServerFn_handler = createServerRpc({
	id: "80abde4a1152033d4cd5e81fc6b42340f0282bae8d490d3427f7fb59650d3005",
	name: "publishPresentation",
	filename: "src/lib/presentations.functions.ts"
}, (opts) => publishPresentation.__executeServer(opts));
var publishPresentation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType(),
	publishedTitle: stringType().trim().min(2).max(140)
}).parse(d)).handler(publishPresentation_createServerFn_handler, async ({ context, data }) => {
	try {
		await context.supabase.from("presentations").update({
			published: true,
			published_title: data.publishedTitle,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", data.id);
	} catch {}
	return { ok: true };
});
var unpublishPresentation_createServerFn_handler = createServerRpc({
	id: "eb13ffa7570e640672edb3ed967c54324d47c6febf18400e85379abc86891834",
	name: "unpublishPresentation",
	filename: "src/lib/presentations.functions.ts"
}, (opts) => unpublishPresentation.__executeServer(opts));
var unpublishPresentation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ id: stringType() }).parse(d)).handler(unpublishPresentation_createServerFn_handler, async ({ context, data }) => {
	try {
		await context.supabase.from("presentations").update({ published: false }).eq("id", data.id);
	} catch {}
	return { ok: true };
});
var listTemplates_createServerFn_handler = createServerRpc({
	id: "7b29c015a8ef30d9877d7436cf1f81def08e874049b041fa990246c652e63ea2",
	name: "listTemplates",
	filename: "src/lib/presentations.functions.ts"
}, (opts) => listTemplates.__executeServer(opts));
var listTemplates = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ search: stringType().trim().max(120).default("") }).parse(d)).handler(listTemplates_createServerFn_handler, async ({ context, data }) => {
	try {
		let q = context.supabase.from("presentations").select("id, published_title, title, topic, slides, updated_at").eq("published", true).order("updated_at", { ascending: false }).limit(60);
		if (data.search) q = q.or(`published_title.ilike.%${data.search}%,topic.ilike.%${data.search}%,title.ilike.%${data.search}%`);
		const { data: rows, error } = await q;
		if (!error && Array.isArray(rows) && rows.length > 0) return rows.map((r) => ({
			id: r.id,
			title: r.published_title || r.title,
			topic: r.topic,
			cover: (r.slides ?? [])[0]?.image_url ?? null,
			slideCount: (r.slides ?? []).length
		}));
	} catch {}
	const sampleTemplates = [
		{
			id: "template-ai-startup",
			title: "AI Startup Investor Pitch Deck",
			topic: "Venture Capital & AI",
			cover: generateEditorialSlideSvg("AI Startup Investor Pitch Deck", "Venture Capital & Growth", 0),
			slideCount: 10
		},
		{
			id: "template-clean-energy",
			title: `Clean Energy & Renewable Transition ${(/* @__PURE__ */ new Date()).getFullYear()}`,
			topic: "Sustainability & ESG",
			cover: generateEditorialSlideSvg("Clean Energy Transition", "Sustainability & Grid Impact", 1),
			slideCount: 8
		},
		{
			id: "template-product-launch",
			title: "Product Go-To-Market Strategy",
			topic: "Marketing & Strategy",
			cover: generateEditorialSlideSvg("Product Go-To-Market", "Launch & Growth Playbook", 2),
			slideCount: 6
		}
	];
	if (data.search) {
		const q = data.search.toLowerCase();
		return sampleTemplates.filter((t) => t.title.toLowerCase().includes(q) || t.topic.toLowerCase().includes(q));
	}
	return sampleTemplates;
});
var useTemplate_createServerFn_handler = createServerRpc({
	id: "0f0cb15e41861f083d401c65245e75beb9ec5161437bdb8c958aa1a45c011ed8",
	name: "useTemplate",
	filename: "src/lib/presentations.functions.ts"
}, (opts) => useTemplate.__executeServer(opts));
var useTemplate = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ id: stringType() }).parse(d)).handler(useTemplate_createServerFn_handler, async ({ context, data }) => {
	let title = "Copied Template";
	let topic = "General";
	let slides = createStructuredSlides("Custom Presentation", 8);
	try {
		const { data: src, error } = await context.supabase.from("presentations").select("title, published_title, topic, slides").eq("id", data.id).maybeSingle();
		if (!error && src) {
			title = src.published_title || src.title;
			topic = src.topic;
			slides = src.slides;
		}
	} catch {}
	const newId = crypto.randomUUID();
	const newDeck = {
		id: newId,
		user_id: context.userId,
		title: `${title} (copy)`,
		topic,
		slides,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	};
	try {
		await context.supabase.from("presentations").insert({
			id: newId,
			user_id: context.userId,
			title: `${title} (copy)`,
			topic,
			slides
		});
	} catch {}
	saveDeckToStore(newDeck);
	return { id: newId };
});
var chatWithSlideCopilot_createServerFn_handler = createServerRpc({
	id: "408467b699237335a851daea3341acb012d08ca0d7059e02120f7df8608daedc",
	name: "chatWithSlideCopilot",
	filename: "src/lib/presentations.functions.ts"
}, (opts) => chatWithSlideCopilot.__executeServer(opts));
var chatWithSlideCopilot = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	deckId: stringType(),
	slideIndex: numberType().int().min(0),
	userPrompt: stringType().trim().min(1).max(1e3),
	currentSlide: anyType(),
	deckTitle: stringType().optional(),
	model: enumType(["myai", "terra"]).optional().default("myai"),
	imageModel: stringType().optional(),
	trainedStyleProfile: anyType().optional()
}).parse(d)).handler(chatWithSlideCopilot_createServerFn_handler, async ({ data }) => {
	try {
		const { askModel } = await import("./ai-providers.server-DZeog35Z.mjs").then((n) => n.n).then((n) => n.n);
		const wantsImageOnSlide = /\b(add|generate|create|put|insert|make|draw|replace|edit|change|update|show|render)\b[^.!?\n]{0,55}\b(image|images|picture|pictures|photo|photos|visual|visuals|illustration|artwork|graphic|pic)\b/i.test(data.userPrompt);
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
		let updatedSlide = null;
		let replyMessage = "Slide updated with AI Copilot.";
		let imagePrompt = "";
		try {
			const raw = await askModel(data.model || "myai", systemPrompt, prompt);
			const start = raw.indexOf("{");
			const end = raw.lastIndexOf("}");
			if (start !== -1 && end !== -1) {
				const parsed = JSON.parse(raw.slice(start, end + 1));
				if (parsed.updatedSlide) {
					updatedSlide = parsed.updatedSlide;
					replyMessage = parsed.message || replyMessage;
					imagePrompt = typeof parsed.imagePrompt === "string" ? parsed.imagePrompt.trim() : "";
				}
			}
		} catch {}
		if (wantsImageOnSlide) {
			const slideBase = updatedSlide || { ...data.currentSlide };
			const visualSubject = imagePrompt || `${data.userPrompt} for slide "${slideBase.title || data.deckTitle || "Presentation"}"`;
			const generatedUrl = Boolean(data.currentSlide?.image_url) && /\b(edit|change|update|modify|replace)\b/i.test(data.userPrompt) && data.currentSlide?.image_url ? await editImageWithQwen21(String(data.currentSlide.image_url), "image/png", visualSubject, {
				aspectRatio: "16:9",
				imageModel: data.imageModel,
				styleProfile: data.trainedStyleProfile
			}) : await generateImageWithQwen21(`${visualSubject}, editorial presentation photography, 16:9, no embedded text`, {
				aspectRatio: "16:9",
				speedOptimized: true,
				imageModel: data.imageModel,
				styleProfile: data.trainedStyleProfile
			});
			if (generatedUrl) {
				slideBase.image_url = generatedUrl;
				slideBase.image_scale = 80;
				slideBase.image_size = "medium";
				slideBase.image_fit = "cover";
				slideBase.image_align = "center";
				if (!slideBase.slide_layout || slideBase.slide_layout === "standard" || slideBase.slide_layout === "cards") slideBase.slide_layout = "split";
				return {
					success: true,
					message: updatedSlide ? `${replyMessage} Generated slide visual and added it to your slide.` : "Generated slide visual and added it to your slide.",
					updatedSlide: slideBase
				};
			}
		}
		if (updatedSlide) return {
			success: true,
			message: replyMessage,
			updatedSlide
		};
		return {
			success: false,
			message: "Could not apply changes. Please try a different prompt.",
			updatedSlide: data.currentSlide
		};
	} catch (e) {
		return {
			success: false,
			message: e?.message || "Failed to communicate with AI model.",
			updatedSlide: data.currentSlide
		};
	}
});
function escHtml(str) {
	return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
/** Publish any slide deck as a live hosted interactive presentation URL (/p/<slug>) */
var publishPresentationUrl_createServerFn_handler = createServerRpc({
	id: "098616621c58dfcfab61d9f3aa2a81df2f9037a84bbb246ce530d30fa2afe768",
	name: "publishPresentationUrl",
	filename: "src/lib/presentations.functions.ts"
}, (opts) => publishPresentationUrl.__executeServer(opts));
var publishPresentationUrl = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType(),
	title: stringType().min(1).max(200),
	slides: arrayType(anyType()).min(1),
	slug: stringType().optional(),
	themeBg: stringType().optional(),
	themeFg: stringType().optional(),
	themeAccent: stringType().optional(),
	themeCardBg: stringType().optional(),
	themeBorder: stringType().optional()
}).parse(d)).handler(publishPresentationUrl_createServerFn_handler, async ({ data }) => {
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
  <script src="https://cdn.tailwindcss.com"><\/script>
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
  <\/script>
</body>
</html>`;
	const saved = publishHtmlToRegistry({
		name: data.title,
		preview_html: html,
		slug: data.slug || `deck-${data.title}`
	});
	return {
		slug: saved.slug,
		url: `/p/${saved.slug}`,
		updatedAt: saved.published_at
	};
});
function normalizeParsedSlides(rawSlides, fallbackTopic) {
	return rawSlides.map((s, idx) => {
		const layout = s?.slide_layout || (idx === 0 ? "hero" : idx % 3 === 1 ? "split" : idx % 3 === 2 ? "cards" : "standard");
		const bullets = Array.isArray(s?.bullets) && s.bullets.length > 0 ? s.bullets.map(String) : [`Key insight on ${s?.title || fallbackTopic}`];
		return {
			title: String(s?.title || fallbackTopic),
			subtitle: s?.subtitle ? String(s.subtitle) : void 0,
			bullets,
			notes: s?.notes ? String(s.notes) : `Presenter notes for ${s?.title || fallbackTopic}.`,
			slide_layout: layout,
			stat_number: s?.stat_number ? String(s.stat_number) : layout === "stats" ? "3.4x" : void 0,
			stat_label: s?.stat_label ? String(s.stat_label) : layout === "stats" ? `Measurable Impact in ${fallbackTopic}` : void 0,
			timeline_steps: Array.isArray(s?.timeline_steps) && s.timeline_steps.length > 0 ? s.timeline_steps : layout === "timeline" ? [
				{
					date: "Phase 1",
					label: "Foundation",
					text: bullets[0]?.replace(/\*\*/g, "") || `Align ${fallbackTopic}`
				},
				{
					date: "Phase 2",
					label: "Execution",
					text: bullets[1]?.replace(/\*\*/g, "") || `Build & validate`
				},
				{
					date: "Phase 3",
					label: "Scale",
					text: bullets[2]?.replace(/\*\*/g, "") || `Launch & measure`
				}
			] : void 0,
			comparison_columns: Array.isArray(s?.comparison_columns) && s.comparison_columns.length > 0 ? s.comparison_columns : layout === "comparison" ? [{
				title: `Traditional ${fallbackTopic}`,
				points: [
					"Fragmented manual flow",
					"Higher latency",
					"Limited visibility"
				]
			}, {
				title: `Modern ${fallbackTopic}`,
				points: bullets.slice(0, 3).map((b) => b.replace(/\*\*/g, "")),
				accent: "#38bdf8"
			}] : void 0,
			quote_author: s?.quote_author ? String(s.quote_author) : void 0,
			quote_role: s?.quote_role ? String(s.quote_role) : void 0,
			visual_prompt: s?.visual_prompt ? String(s.visual_prompt) : void 0,
			image_url: typeof s?.image_url === "string" && s.image_url ? s.image_url : void 0,
			image_scale: typeof s?.image_scale === "number" ? s.image_scale : 85,
			image_size: s?.image_size || "medium",
			image_fit: s?.image_fit || "cover",
			image_align: s?.image_align || "center"
		};
	});
}
/** Edit an entire presentation deck coherently with a single AI instruction */
var editPresentationDeck_createServerFn_handler = createServerRpc({
	id: "93609fbc48c8e5719258fdc50d18b72d512d7f32a4600f066f6bdf6af74cd7f7",
	name: "editPresentationDeck",
	filename: "src/lib/presentations.functions.ts"
}, (opts) => editPresentationDeck.__executeServer(opts));
var editPresentationDeck = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType(),
	title: stringType().trim().min(1).max(200),
	slides: arrayType(anyType()).min(1).max(20),
	instruction: stringType().trim().min(2).max(1200),
	model: enumType(["myai", "terra"]).optional().default("myai")
}).parse(d)).handler(editPresentationDeck_createServerFn_handler, async ({ context, data }) => {
	const { askModel } = await import("./ai-providers.server-DZeog35Z.mjs").then((n) => n.n).then((n) => n.n);
	const originalImages = data.slides.map((s) => typeof s?.image_url === "string" ? s.image_url : void 0);
	const compactSlides = data.slides.map((s, idx) => ({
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
		hasImage: Boolean(s?.image_url)
	}));
	const parsed = parseJsonObjectFromRaw(await withTimeout(askModel(data.model || "myai", PRESENTATION_DECK_EDIT_TRAINING, `Current Deck Title: "${data.title}"\nCurrent Slides JSON:\n${JSON.stringify(compactSlides)}\n\nUser Deck-Wide Edit Instruction:\n"${data.instruction}"`, {
		jsonMode: true,
		allowTemplateFallback: false
	}), 28e3, ""));
	if (!parsed || !Array.isArray(parsed.slides) || parsed.slides.length === 0) throw new Error("Could not parse updated deck changes. Try a clearer editing instruction.");
	const nextTitle = String(parsed.title || data.title).trim();
	const summary = String(parsed.summary || "Updated presentation slides according to your instructions.");
	const nextSlides = normalizeParsedSlides(parsed.slides, nextTitle).map((s, idx) => {
		if (!s.image_url && originalImages[idx]) s.image_url = originalImages[idx];
		return s;
	});
	try {
		await context.supabase.from("presentations").update({
			title: nextTitle,
			slides: nextSlides,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", data.id);
	} catch {}
	const existing = getDeckFromStore(data.id);
	if (existing) saveDeckToStore({
		...existing,
		title: nextTitle,
		slides: nextSlides,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	});
	else saveDeckToStore({
		id: data.id,
		user_id: context.userId || "guest-user",
		title: nextTitle,
		topic: nextTitle,
		slides: nextSlides,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	});
	return {
		id: data.id,
		title: nextTitle,
		slides: nextSlides,
		summary
	};
});
var importAndEditPresentationFromImage_createServerFn_handler = createServerRpc({
	id: "7869005311837ca4599dce1c7a864412f2949df4c9a2c5d076a0eb417ad24e2c",
	name: "importAndEditPresentationFromImage",
	filename: "src/lib/presentations.functions.ts"
}, (opts) => importAndEditPresentationFromImage.__executeServer(opts));
var importAndEditPresentationFromImage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	imageDataUrl: stringType().min(20).max(8e6),
	editInstruction: stringType().trim().max(1e3).optional(),
	targetTopic: stringType().trim().max(300).optional(),
	slideCount: numberType().int().min(3).max(12).optional().default(5),
	style: stringType().optional().default("photorealistic"),
	includeImages: booleanType().optional().default(true)
}).parse(d)).handler(importAndEditPresentationFromImage_createServerFn_handler, async ({ context, data }) => {
	const { askVisionCode } = await import("./ai-providers.server-DZeog35Z.mjs").then((n) => n.n).then((n) => n.n);
	const userPrompt = [
		`Analyze the uploaded presentation / slide screenshot carefully and convert it into an editable ${data.slideCount}-slide presentation deck for My AI Pro's Midnight Navy Presentation Editor.`,
		data.targetTopic ? `Target topic / brand override: "${data.targetTopic}".` : "",
		data.editInstruction ? `User Edit / Restyle Instructions: "${data.editInstruction}".` : "Upgrade structure, make Slide 1 mirror and elevate the uploaded slide's core message in My AI Pro's dark navy & cobalt-blue visual system, and expand subsequent slides into a cohesive deck.",
		`Target slide count: ${data.slideCount} slides.`
	].filter(Boolean).join("\n");
	let title = data.targetTopic?.trim() || "Imported Presentation Deck";
	let slides = [];
	try {
		const parsed = parseJsonObjectFromRaw(await withTimeout(askVisionCode(IMAGE_TO_PRESENTATION_TRAINING, userPrompt, [data.imageDataUrl], {
			jsonMode: true,
			allowTemplateFallback: false
		}), 3e4, ""));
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
		const stylePrompt = data.style === "minimalist" ? "Minimalist dark midnight-navy studio editorial visual, crisp cobalt accent light, 16:9, no text" : data.style === "3d_render" ? "3D glass and obsidian sapphire render, luminous blue rim light, 16:9, no text" : "High-resolution dark midnight-navy editorial visual, glowing cobalt blue depth, 16:9, no text";
		await Promise.all(slides.slice(0, 6).map(async (slide, idx) => {
			try {
				slide.image_url = await withTimeout(generateImageWithQwen21(`${slide.visual_prompt || `Editorial illustration for "${slide.title}"`}. ${stylePrompt}`, {
					aspectRatio: "16:9",
					speedOptimized: true,
					style: data.style
				}).catch(() => ""), 14e3, "") || generateEditorialSlideSvg(slide.title, title, idx);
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
		}));
	}
	const deckId = crypto.randomUUID();
	const newDeck = {
		id: deckId,
		user_id: context.userId || "guest-user",
		title,
		topic: data.targetTopic || data.editInstruction || title,
		slides,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	};
	try {
		const { data: row, error } = await context.supabase.from("presentations").insert({
			id: deckId,
			user_id: context.userId,
			title,
			topic: newDeck.topic,
			slides
		}).select("id").single();
		if (!error && row?.id) {
			saveDeckToStore(newDeck);
			return {
				id: row.id,
				title,
				slides
			};
		}
	} catch {}
	saveDeckToStore(newDeck);
	return {
		id: deckId,
		title,
		slides
	};
});
export { chatWithSlideCopilot_createServerFn_handler, deletePresentation_createServerFn_handler, editPresentationDeck_createServerFn_handler, editSlideImage_createServerFn_handler, enhanceSlidePrompt_createServerFn_handler, generatePresentationOutline_createServerFn_handler, generatePresentationVideo_createServerFn_handler, generatePresentation_createServerFn_handler, generateSlideImage_createServerFn_handler, getPresentation_createServerFn_handler, illustrateDeck_createServerFn_handler, importAndEditPresentationFromImage_createServerFn_handler, listPresentations_createServerFn_handler, listTemplates_createServerFn_handler, publishPresentationUrl_createServerFn_handler, publishPresentation_createServerFn_handler, unpublishPresentation_createServerFn_handler, updatePresentation_createServerFn_handler, useTemplate_createServerFn_handler };
