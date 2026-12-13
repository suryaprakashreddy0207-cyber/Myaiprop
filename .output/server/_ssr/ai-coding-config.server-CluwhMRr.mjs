// node_modules/.nitro/vite/services/ssr/assets/ai-coding-config.server-CluwhMRr.js
var MIN_WORK_DURATION_MS = 1e4;
var MAX_WORK_DURATION_MS = 12e5;
function formatDurationCompact(ms) {
	const totalSec = Math.max(0, Math.round(ms / 1e3));
	const mins = Math.floor(totalSec / 60);
	const secs = totalSec % 60;
	if (mins > 0) return `${mins}m ${String(secs).padStart(2, "0")}s`;
	return `${secs}s`;
}
var WRITTEN_UNIT_WORDS = {
	zero: 0,
	one: 1,
	two: 2,
	three: 3,
	four: 4,
	five: 5,
	six: 6,
	seven: 7,
	eight: 8,
	nine: 9,
	ten: 10,
	eleven: 11,
	twelve: 12,
	thirteen: 13,
	fourteen: 14,
	fifteen: 15,
	sixteen: 16,
	seventeen: 17,
	eighteen: 18,
	nineteen: 19,
	twenty: 20,
	thirty: 30,
	forty: 40,
	fifty: 50,
	sixty: 60,
	couple: 2
};
function normalizeWrittenNumberWords(input) {
	let out = input.replace(/\b(?:one\s+and\s+(?:a\s+)?half|1\s+and\s+(?:a\s+)?half)\s+(seconds?|secs?|minutes?|mins?|hours?|hrs?)\b/gi, "1.5 $1").replace(/\b(?:half\s+(?:a|an))\s+(minute|min|hour|hr)\b/gi, "0.5 $1").replace(/\b(?:a|an)\s+(minute|min|hour|hr)\b/gi, "1 $1").replace(/\b(?:a\s+)?couple\s+(?:of\s+)?(seconds?|secs?|minutes?|mins?|hours?|hrs?)\b/gi, "2 $1");
	out = out.replace(/\b(twenty|thirty|forty|fifty|sixty)[\s-]+(one|two|three|four|five|six|seven|eight|nine)\b/gi, (_m, tens, ones) => String((WRITTEN_UNIT_WORDS[tens.toLowerCase()] || 0) + (WRITTEN_UNIT_WORDS[ones.toLowerCase()] || 0)));
	out = out.replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty)\b/gi, (word) => String(WRITTEN_UNIT_WORDS[word.toLowerCase()] ?? word));
	return out;
}
/**
* Parse user-requested coding work duration such as:
* - "work for 2 minutes and then write the code"
* - "work for the next two minutes"
* - "generate the code for the next 10 to 15 minutes"
* - "take 45 seconds to build this"
* - "spend 10-15 mins coding"
* - "let it work for some minutes to write a code"
*/
function extractRequestedWorkDuration(prompt) {
	const rawText = (prompt || "").trim();
	if (!rawText) return {
		requestedMs: null,
		clampedMs: null,
		wasCapped: false,
		label: null
	};
	const text = normalizeWrittenNumberWords(rawText);
	const unitPattern = "(seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|hr)";
	const filler = "(?:(?:the\\s+)?(?:next|coming|following|about|around|up\\s+to|roughly)\\s+)*";
	const numOrRange = "(\\d+(?:\\.\\d+)?)(?:\\s*(?:to|-|–|or)\\s*(\\d+(?:\\.\\d+)?))?";
	const actionDurationRegex = new RegExp(`(?:work(?:ing)?(?:\\s+on\\s+(?:this|it|the\\s+code|the\\s+game|the\\s+app|the\\s+project))?|think(?:ing)?|spend|take|build|code|coding|develop|plan|research|analyze|process|generate(?:\\s+(?:the\\s+)?(?:code|game|app|script|project))?)\\s+(?:for\\s+|over\\s+)?${filler}${numOrRange}\\s*${unitPattern}\\b`, "i");
	const reverseDurationRegex = new RegExp(`\\bfor\\s+${filler}${numOrRange}\\s*${unitPattern}\\b`, "i");
	const inWithinDurationRegex = new RegExp(`\\b(?:in|within)\\s+${filler}${numOrRange}\\s*(seconds?|secs?|minutes?|mins?|hours?|hrs?)\\b`, "i");
	const standaloneForRegex = new RegExp(`\\b(?:work(?:ing)?\\s+for|take|spend|over\\s+the\\s+next|in\\s+the\\s+next)\\s+${filler}${numOrRange}\\s*${unitPattern}\\b`, "i");
	const match = text.match(actionDurationRegex) || text.match(reverseDurationRegex) || text.match(inWithinDurationRegex) || text.match(standaloneForRegex);
	if (match) {
		const firstVal = parseFloat(match[1]);
		const secondVal = match[2] ? parseFloat(match[2]) : NaN;
		const rawUnit = (match[3] || "").toLowerCase();
		const amount = Number.isFinite(secondVal) && secondVal >= firstVal ? secondVal : firstVal;
		if (Number.isFinite(amount) && amount > 0) {
			let multiplierMs = 1e3;
			if (rawUnit.startsWith("h")) multiplierMs = 36e5;
			else if (rawUnit.startsWith("m")) multiplierMs = 6e4;
			else multiplierMs = 1e3;
			const requestedMs = Math.round(amount * multiplierMs);
			const wasCapped = requestedMs > MAX_WORK_DURATION_MS;
			const clampedMs = Math.min(MAX_WORK_DURATION_MS, Math.max(MIN_WORK_DURATION_MS, requestedMs));
			return {
				requestedMs,
				clampedMs,
				wasCapped,
				label: formatDurationCompact(clampedMs)
			};
		}
	}
	if (/\b(?:work|code|build|develop|generate|spend|take)\b[\s\S]{0,40}\b(?:for\s+)?(?:some|a\s+few|several|couple\s+of|few)\s+minutes?\b/i.test(rawText) || /\b(?:for|next)\s+(?:some|a\s+few|couple\s+of)\s+minutes?\b/i.test(rawText)) {
		const requestedMs = 18e4;
		return {
			requestedMs,
			clampedMs: requestedMs,
			wasCapped: false,
			label: formatDurationCompact(requestedMs)
		};
	}
	return {
		requestedMs: null,
		clampedMs: null,
		wasCapped: false,
		label: null
	};
}
/**
* Only returns true when the user specifically wants a quick hosted/published URL
* rather than asking the AI to code/build a real custom app or page.
*/
function wantsExplicitStaticLiveUrl(prompt) {
	const s = (prompt || "").toLowerCase().trim();
	if (!s) return false;
	if (/\b(code|source\s+code|html|css|react|typescript|javascript|nextjs|next\.js|python|api|backend|frontend|database|script|program|game|clone|arcade|dashboard|tracker|calculator|component|function|work\s+for|minutes?|seconds?)\b/i.test(s)) return false;
	return /\b(?:publish|host|deploy)\s+(?:a\s+|an\s+|my\s+)?(?:live\s+)?(?:website|site|url|link)\b|\b(?:give\s+me|generate|create)\s+(?:a\s+)?live\s+(?:url|link)\b/i.test(s);
}
function classifyCodingIntent(userText, messages) {
	const text = (userText || "").trim();
	const s = text.toLowerCase();
	if (/\b(presentation|slides|slide\s+deck|powerpoint|ppt|pitch\s+deck|spreadsheet|excel|xlsx|xls|csv\s+file|pdf\s+document|write\s+(?:a|an|me)?\s*(?:essay|poem|story|letter|email|blog|article|speech))\b/i.test(s) && !/\b(code|script|react|html|typescript|javascript|python|app|component|generator|viewer|editor|parser)\b/i.test(s)) return {
		isCode: false,
		mode: "write",
		isFollowUpEdit: false,
		isGame: false
	};
	const hasCodeSnippet = /```[\s\S]*?```/.test(text) || /\b(function\s+\w+\s*\(|const\s+\w+\s*=|let\s+\w+\s*=|var\s+\w+\s*=|import\s+.*from\s+['"]|export\s+(default\s+)?(function|class|const|interface|type)|def\s+\w+\s*\(|class\s+\w+|public\s+static\s+void\s+main|#include\s*<|SELECT\s+.*\s+FROM\s+|console\.log\(|System\.out\.println|std::cout|=>\s*\{|useState\(|useEffect\()/i.test(text);
	const isGame = /\b(game|clone|recreate|arcade|platformer|runner|shooter|fps|rpg|battle\s*royale|open\s*world|flight\s*sim(?:ulator)?|driving\s*sim(?:ulator)?|chess|checkers|tic[\s-]?tac[\s-]?toe|snake|tetris|pong|breakout|brick\s*breaker|space\s*invaders|flappy|mario|minecraft|voxel|subway\s*surfers?|temple\s*run|2048|minesweeper|sudoku|pacman|pac-man|racing\s+game|puzzle\s+game|multiplayer\s+game|3d\s+game|3d\s+scene|3d\s+world|game\s+model|3d\s+model|glb|gltf|three\.?js|phaser|pygame|html5\s+canvas|canvas\s+game|webgl)\b/i.test(s) && !/\b(role\s*play|fair\s*play|google\s*play|word\s*play|screenplay|gameplay\s+tips|watch\s+game|who\s+won|score\s+of\s+the\s+game|football\s+game|cricket\s+game|basketball\s+game)\b/i.test(s);
	const hasBuildVerb = /\b(write|create|build|implement|generate|make|develop|code|refactor|debug|fix|solve|clone|recreate|copy|design|program|architect|give|show|provide|craft|author|output|return|send|render|produce|need|want)\b/i.test(s);
	const hasSoftwareTarget = isGame || /\b(app|application|web\s*app|website|web\s*page|page|webpage|site|landing\s*page|dashboard|portal|platform|saas|crm|erp|cms|storefront|e-?commerce|marketplace|tracker|manager|planner|booking\s+system|scheduler|calendar\s+app|calculator|converter|timer|pomodoro|stopwatch|todo|to-do|kanban|whiteboard|editor|viewer|chat\s+app|chatbot|forum|blog\s+platform|portfolio|admin\s+panel|analytics|chart|graph|table|grid|card|navbar|sidebar|modal|slider|carousel|tabs|dropdown|menu|login|signup|auth|checkout|cart|pricing|hero|footer|header|clock|alarm|notes?\s+app|quiz|flashcards?|widget|snippet|form\s+builder|music\s+player|video\s+player|api|backend|frontend)\b/i.test(s);
	const hasTechnicalKeywords = /\b(code|coding|program|programming|script|function|method|class|component|hook|algorithm|leetcode|data\s+structure|regex|regular\s+expression|api\s+endpoint|rest\s+api|graphql|sql\s+query|database\s+schema|dockerfile|shell\s+script|bash\s+script|unit\s+test|typeerror|referenceerror|syntaxerror|nullpointerexception|segmentation\s+fault|stack\s+trace|compiler\s+error|runtime\s+error|time\s+complexity|space\s+complexity|big\s+o|binary\s+search|linked\s+list|binary\s+tree|dynamic\s+programming|recursion|backtracking|hashmap)\b/i.test(s) || /\b(javascript|typescript|python|java|c\+\+|cpp|c#|csharp|rust|golang|ruby|swift|kotlin|php|html|css|tailwind|react|nextjs|next\.js|nodejs|node\.js|express|vue|angular|svelte|django|flask|fastapi|spring\s+boot|sql|postgresql|mongodb|prisma|drizzle|firebase\s+auth|three\.js|canvas)\b/i.test(s) || /\b(whatsapp\s+bot|whatsapp\s+cloud\s+api|baileys|whatsapp-web\.js|telegram\s+bot|discord\s+bot|slack\s+bot|chatbot\s+coding|bot\s+coding|webhook\s+handler|ai\s+agent\s+code|backend|frontend|full[- ]?stack|cli\s+tool)\b/i.test(s);
	const hasPriorCodeInThread = Array.isArray(messages) ? messages.filter((m) => !m.isError).slice(0, -1).slice(-6).some((m) => /```[\s\S]*?```/.test(m.content || "")) : false;
	const isBrandNewTopicQuery = /^(hi|hello|hey|yo|thanks|thank\s+you|ok|okay|bye|good\s+morning|good\s+evening|good\s+night)[!.\s]*$/i.test(s) || /\b(who\s+is|what\s+is\s+the\s+(?:capital|president|prime\s+minister|chief\s+minister|weather|price|time|date)|latest\s+news|generate\s+an?\s+image|play\s+.*\byoutube|joke|poem|story|meaning\s+of)\b/i.test(s);
	const isFreshScratch = /\b(from\s+scratch|brand\s+new|completely\s+new|different\s+app|different\s+game|start\s+over|unrelated)\b/i.test(s);
	const isFollowUpEdit = hasPriorCodeInThread && !isFreshScratch && !isBrandNewTopicQuery && /\b(edit|modify|update|refactor|rewrite|optimize|improve|convert|translate|change|adapt|clean\s+up|add|also\s+add|put|include|insert|append|integrate|remove|delete|replace|fix|debug|repair|enhance|upgrade|make\s+(?:it|this|the)|give\s+(?:it|this)|in\s+(?:that|this|the)\s+(?:code|app|game|script|page|component)|this\s+code|the\s+code|above\s+code|previous\s+code)\b/i.test(s);
	const isExplainIntent = /\b(explain|how\s+does\s+(?:this|the|it)\s+work|what\s+does\s+(?:this|the)\s+(?:code|function|script|line|method)\s+do|walk\s+me\s+through|break\s+down|analyze\s+this\s+code)\b/i.test(s);
	const isSolveIntent = /\b(solve|debug|fix|troubleshoot|find\s+the\s+bug|stack\s+trace|typeerror|syntaxerror|referenceerror)\b/i.test(s);
	if (/^(?:who|when|where|what\s+is\s+(?:the\s+)?(?:difference|meaning|history|creator|founder)|why\s+is)\b/i.test(s) && !hasCodeSnippet && !hasBuildVerb) return {
		isCode: false,
		mode: "explain",
		isFollowUpEdit: false,
		isGame: false
	};
	if (!(hasCodeSnippet || hasTechnicalKeywords || hasBuildVerb && hasSoftwareTarget || isFollowUpEdit)) return {
		isCode: false,
		mode: "write",
		isFollowUpEdit: false,
		isGame: false
	};
	if (isFollowUpEdit || /\b(edit|refactor|rewrite|modify)\b/i.test(s)) return {
		isCode: true,
		mode: "edit",
		isFollowUpEdit,
		isGame
	};
	if (isExplainIntent && (hasCodeSnippet || hasPriorCodeInThread || /\bexplain\b/i.test(s))) return {
		isCode: true,
		mode: "explain",
		isFollowUpEdit: false,
		isGame
	};
	if (isSolveIntent) return {
		isCode: true,
		mode: "solve",
		isFollowUpEdit: false,
		isGame
	};
	return {
		isCode: true,
		mode: "write",
		isFollowUpEdit: false,
		isGame
	};
}
/**
* Determine whether a coding request represents a genuinely harder / complex multi-part project
* that benefits from clarifying questions — returns true ONLY if the user explicitly asks to be asked questions/clarify first,
* so normal coding prompts generate code autonomously without blocking.
*/
function isHardCodingProjectPrompt(prompt, messages) {
	const text = (prompt || "").trim();
	const s = text.toLowerCase();
	if (!text || text.length < 12) return false;
	if (!/\b(ask\s+(?:me\s+)?questions|clarify\s+first|ask\s+before|interview\s+me|plan\s+with\s+questions)\b/i.test(s)) return false;
	const intent = classifyCodingIntent(text, messages);
	if (!intent.isCode || intent.isFollowUpEdit || intent.mode === "explain" || intent.mode === "solve") return false;
	return true;
}
var FENCED_CODE_REGEX = /```([a-zA-Z0-9_+-]*)\s*\n([\s\S]*?)```/g;
/**
* Extract the active codebase snapshot, symbols, file headers, and recent user requirements
* from the chat message history so coding models maintain state across turns.
*/
function extractCodebaseStateFromHistory(messages) {
	const empty = {
		hasExistingCode: false,
		language: "html",
		latestCode: "",
		lineCount: 0,
		charCount: 0,
		detectedSymbols: [],
		detectedFiles: [],
		priorRequirements: []
	};
	if (!Array.isArray(messages) || messages.length === 0) return empty;
	const priorRequirements = [];
	for (let i = 0; i < messages.length - 1; i++) {
		const m = messages[i];
		if (m?.role === "user" && typeof m.content === "string" && m.content.trim()) priorRequirements.push(m.content.trim().slice(0, 240));
	}
	let latestCode = "";
	let language = "html";
	for (let i = messages.length - 1; i >= 0; i--) {
		const content = messages[i]?.content || "";
		if (!content) continue;
		FENCED_CODE_REGEX.lastIndex = 0;
		let bestInMsg = "";
		let bestLang = "html";
		let m;
		while ((m = FENCED_CODE_REGEX.exec(content)) !== null) {
			const lang = (m[1] || "html").trim().toLowerCase() || "html";
			const code = (m[2] || "").trim();
			if (code.length > Math.max(25, bestInMsg.length)) {
				bestInMsg = code;
				bestLang = lang;
			}
		}
		if (bestInMsg) {
			latestCode = bestInMsg.slice(0, 48e3);
			language = bestLang;
			break;
		}
	}
	if (!latestCode) return {
		...empty,
		priorRequirements: priorRequirements.slice(-5)
	};
	const symbolSet = /* @__PURE__ */ new Set();
	for (const pat of [
		/(?:export\s+)?(?:async\s+)?function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g,
		/(?:export\s+)?class\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g,
		/(?:const|let|var)\s+([A-Z][a-zA-Z0-9_$]{2,}|[a-z][a-zA-Z0-9_$]{3,})\s*=\s*(?:\(|async\s*\(|function\b)/g,
		/def\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/g
	]) {
		let sm;
		while ((sm = pat.exec(latestCode)) !== null && symbolSet.size < 25) if (sm[1]) symbolSet.add(sm[1]);
	}
	const fileSet = /* @__PURE__ */ new Set();
	const fileHeaderRegex = /(?:\/\/|#|<!--)\s*(?:File|Path):\s*([^\n\r*>-]+)/gi;
	let fm;
	while ((fm = fileHeaderRegex.exec(latestCode)) !== null && fileSet.size < 20) if (fm[1]?.trim()) fileSet.add(fm[1].trim());
	return {
		hasExistingCode: true,
		language,
		latestCode,
		lineCount: latestCode.split("\n").length,
		charCount: latestCode.length,
		detectedSymbols: Array.from(symbolSet),
		detectedFiles: Array.from(fileSet),
		priorRequirements: priorRequirements.slice(-5)
	};
}
function detectGameOrGraphicsPrompt(prompt) {
	const s = (prompt || "").toLowerCase();
	return /\b(game|clone|arcade|platformer|runner|shooter|fps|rpg|open\s*world|voxel|minecraft|racing|car\s*game|flight\s*sim|3d|three\.?js|webgl|glsl|shader|glb|gltf|obj\s*model|fbx|game\s*model|3d\s*model|character\s*rig|mesh|pbr|skybox|canvas\s*game|phaser|particle|graphics|simulation|physics\s*engine)\b/i.test(s);
}
var GAME_MODEL_GRAPHICS_ARCHITECTURE = `UNIVERSAL GAME MODEL INTEGRATION & HIGH-CRAFT GRAPHICS ARCHITECTURE:
1. INTEGRATE ANY 3D / 2D GAME MODEL SEAMLESSLY:
   - Include a modular \`ModelRegistry\` / \`AssetBridge\` supporting BOTH:
     (a) **External & Uploaded Model Integration**: Allow loading any \`.glb\` / \`.gltf\` / \`.obj\` / JSON model via URL OR local file upload (\`<input type="file" accept=".glb,.gltf,.obj,.json">\`) using an importmap or CDN ES module (\`three@0.160.0\` + \`GLTFLoader\`) or resilient Three.js UMD loader, with automatic bounding-box normalization, center-pivot grounding, shadow casting, and instant live swap into the active scene!
     (b) **Articulated Procedural 3D & 2D Rigs (Zero-Broken-Assets Guarantee)**: Built-in parametric mesh/sprite factories using hierarchical \`THREE.Group\` joints (characters with head/visor/torso/pauldrons/arms/legs, vehicles with chassis/cockpit/spinning wheels/thrusters, creatures/mechs/bosses, modular buildings, weapons with emissive cores) and sine/cosine skeletal walk/run/attack/bank animations so ANY requested game model renders vividly even offline with zero missing asset files.
2. HIGH-CRAFT VISUAL GRAPHICS, LIGHTING & SHADERS:
   - For 3D (Three.js): generate tileable offscreen \`<canvas>\` diffuse/roughness/bump \`THREE.CanvasTexture\`s (never flat solid plastic boxes!), \`PCFSoftShadowMap\`, \`HemisphereLight\` + shadow-casting \`DirectionalLight\` + dynamic \`PointLight\` flashes, \`FogExp2\` atmosphere, gradient sky dome/starfield, and smooth damped chase/orbit camera with screen shake.
   - For 2D Canvas: multi-layer parallax environments, dynamic lighting/bloom (\`shadowBlur\`, additive \`globalCompositeOperation = 'lighter'\`), articulated vector/pixel sprites with squash-and-stretch & trail ribbons, hitstop, particle emitters, and crisp HUD telemetry.
3. AUDIO, PHYSICS & COMPLETE CONTROLS:
   - Procedural Web Audio API synthesizer (jump, shoot/impact, engine/thruster, pickup chime, ambient synth + mute toggle).
   - Delta-time clamped \`requestAnimationFrame\` loop, accurate AABB/sphere/raycast collision, enemy AI state machines, wave/level progression, start menu, live model/skin switcher drawer, pause/restart overlay, keyboard (WASD/Arrows/Space/Mouse) + mobile touch joystick/buttons, and try/catch \`localStorage\` high scores.
4. PRODUCTION SCALE & DEPTH (1,000+ LINES WHEN WARRANTED):
   - Organize the single-file \`\`\`html (or modular multi-file project) cleanly into full subsystems: (1) Theme, Config & Level Data, (2) Procedural Canvas Texture & Shader Factory, (3) Universal Game Model Registry (GLB/GLTF Upload/URL Loader + Articulated Rig Builders), (4) Physics, AI & Entity Engine, (5) Particle, Camera & Lighting FX, (6) Web Audio Synth Engine, (7) HUD, Model Picker UI & Touch Controls. Never collapse into a minimal 150-line toy stub.`;
/**
* Build a robust Principal Engineer system instruction that maintains codebase state,
* honors exact requirements, and prefers surgical incremental SEARCH/REPLACE patches
* when editing large existing files.
*/
function buildCodingSystemPrompt(params) {
	const { mode, isGame, priorCodeState, memoryContext, clarificationsContext, wantsDeepScale } = params;
	const hasPrior = Boolean(priorCodeState?.hasExistingCode && priorCodeState.latestCode);
	const stateSummary = hasPrior && priorCodeState ? `\nACTIVE CODEBASE STATE (MAINTAIN THIS ACROSS TURNS):
- Language: ${priorCodeState.language} (${priorCodeState.lineCount} lines, ${priorCodeState.charCount} chars)
${priorCodeState.detectedFiles.length > 0 ? `- Files tracked: ${priorCodeState.detectedFiles.join(", ")}` : ""}
${priorCodeState.detectedSymbols.length > 0 ? `- Key symbols/functions: ${priorCodeState.detectedSymbols.join(", ")}` : ""}
${priorCodeState.priorRequirements.length > 0 ? `- Prior turn requirements:\n  * ${priorCodeState.priorRequirements.join("\n  * ")}` : ""}` : "";
	const incrementalDirective = hasPrior && (mode === "edit" || mode === "solve") ? `\nINCREMENTAL EDIT PROTOCOL (CRITICAL):
- You are editing an EXISTING, working codebase tracked in context above.
- Preserve existing variable names, DOM IDs, CSS styling tokens, working controls, and behavior unless explicitly asked to change them.
- Choose ONE of these two clean edit outputs:
  (A) **Surgical Patch Format** (preferred when modifying specific sections of >120 line code): emit exact unified hunks inside a \`\`\`diff block or outside fences using:
<<<<<<< SEARCH
exact lines from existing code
=======
replacement lines
>>>>>>> REPLACE
  (B) **Complete Unified File**: ONLY if the user asks for a major structural rewrite or <120 lines changed everywhere, output ONE complete \`\`\`${priorCodeState?.language || "html"} block containing ALL existing features plus the requested edits.
- NEVER drop unrelated features, delete existing UI controls, or output "// TODO / rest of code unchanged" stubs.` : "";
	const gameDirective = isGame ? `\n${GAME_MODEL_GRAPHICS_ARCHITECTURE}` : "";
	return `You are My AI Pro Principal Software Engineer & Systems Architect.

NON-NEGOTIABLE ENGINEERING STANDARDS:
1. EXACT REQUIREMENT FIDELITY & AUTONOMOUS JUDGMENT:
   - Implement EVERY requested feature, rule, screen, API contract, language, or constraint.
   - Make smart, domain-authentic product, graphics, and UI defaults autonomously rather than leaving blanks or generic demo filler.
2. COMPLETE, RUNNABLE CODE (NO PLACEHOLDERS):
   - Never output "// TODO", "// rest of code here", "...", or stub functions.
   - Use semantic HTML/CSS, clean JS/TypeScript with balanced braces/tags, safe try/catch around storage/network calls, and responsive mobile + desktop layout.
   - For web apps, dashboards, tools, or games where no multi-file framework is requested, provide ONE self-contained \`\`\`html\`\`\` artifact (<!DOCTYPE html> to </html>) with Tailwind CSS CDN (<script src="https://cdn.tailwindcss.com"><\/script>), realistic domain seed data (never "Item 1" or "Lorem ipsum"), rich visuals/graphics, working search/filter/create/edit/delete interactivity, and closed <script> tags so Preview executes immediately.
   - For multi-file React/Node/Python architectures, clearly header each file with \`// File: path/to/file.ext\`.${isGame || wantsDeepScale ? `\n3. DEEP ARCHITECTURE & 1,000+ LINE PRODUCTION COMPLETENESS:
   - Write comprehensive, richly modular, deeply interactive code (aim for 900–1,600+ clean lines when building full games, complex apps, or when the user requests large/detailed code — never take shortcuts or shrink features to fit a tiny snippet).
   - Separate configuration, procedural assets/models, domain state, persistence, audio/animations, and full UI components cleanly inside the deliverable.` : ""}${gameDirective}${stateSummary}${incrementalDirective}${clarificationsContext ? `\n\nUSER SPECIFICATION CHOICES:\n${clarificationsContext}` : ""}${memoryContext ? `\n\nPROJECT MEMORY:\n${memoryContext}` : ""}

BRANDING RULE:
- You are My AI Pro, powered by the My AI Neural Engine. Never mention Google or Gemini.`;
}
var PATCH_BLOCK_REGEX = /<<<<<<<\s*SEARCH\s*\r?\n([\s\S]*?)\r?\n=======\s*\r?\n([\s\S]*?)\r?\n>>>>>>>\s*REPLACE/g;
/**
* Parse SEARCH / REPLACE patch hunks from AI response if present.
*/
function extractSearchReplacePatches(text) {
	if (!text) return [];
	const patches = [];
	PATCH_BLOCK_REGEX.lastIndex = 0;
	let m;
	while ((m = PATCH_BLOCK_REGEX.exec(text)) !== null) patches.push({
		search: m[1] ?? "",
		replace: m[2] ?? ""
	});
	return patches;
}
/**
* Apply SEARCH / REPLACE patches cleanly onto priorCode (exact match first,
* falling back to trimmed-line indentation-tolerant matching).
* If at least one patch applies cleanly, returns a complete runnable fenced response
* combining the patched unified file + the AI's summary explanation!
*/
function applyIncrementalPatches(originalCode, language, aiResponse) {
	const patches = extractSearchReplacePatches(aiResponse);
	if (patches.length === 0 || !originalCode) return {
		mergedResponse: aiResponse,
		appliedCount: 0,
		usedPatches: false
	};
	let updatedCode = originalCode;
	let appliedCount = 0;
	for (const patch of patches) {
		const searchNorm = patch.search.replace(/\r\n/g, "\n");
		const replaceNorm = patch.replace.replace(/\r\n/g, "\n");
		const codeNorm = updatedCode.replace(/\r\n/g, "\n");
		if (searchNorm && codeNorm.includes(searchNorm)) {
			updatedCode = codeNorm.replace(searchNorm, replaceNorm);
			appliedCount += 1;
			continue;
		}
		const searchLines = searchNorm.split("\n").map((l) => l.trim());
		if (searchLines.filter((l) => l.length > 0).length === 0) continue;
		const codeLines = codeNorm.split("\n");
		let matchedStart = -1;
		let matchedEnd = -1;
		for (let start = 0; start < codeLines.length; start++) {
			if (codeLines[start].trim() !== searchLines[0].trim()) continue;
			let ci = start;
			let si = 0;
			let matched = true;
			while (si < searchLines.length) {
				if (searchLines[si] === "") {
					if (ci < codeLines.length && codeLines[ci].trim() === "") ci++;
					si++;
					continue;
				}
				if (ci >= codeLines.length || codeLines[ci].trim() !== searchLines[si]) {
					matched = false;
					break;
				}
				ci++;
				si++;
			}
			if (matched) {
				matchedStart = start;
				matchedEnd = ci;
				break;
			}
		}
		if (matchedStart !== -1 && matchedEnd > matchedStart) {
			updatedCode = [
				...codeLines.slice(0, matchedStart),
				...replaceNorm.split("\n"),
				...codeLines.slice(matchedEnd)
			].join("\n");
			appliedCount += 1;
		}
	}
	if (appliedCount === 0) return {
		mergedResponse: aiResponse,
		appliedCount: 0,
		usedPatches: false
	};
	const strippedNotes = aiResponse.replace(/```(?:diff|patch)?\s*\n[\s\S]*?<<<<<<<\s*SEARCH[\s\S]*?>>>>>>>\s*REPLACE[\s\S]*?```/g, "").replace(PATCH_BLOCK_REGEX, "").trim();
	return {
		mergedResponse: `\`\`\`${language || "html"}\n${updatedCode}\n\`\`\`\n\n${strippedNotes || `Applied ${appliedCount} incremental update${appliedCount > 1 ? "s" : ""} in place while preserving existing code.`}`,
		appliedCount,
		usedPatches: true
	};
}
export { buildCodingSystemPrompt as a, extractCodebaseStateFromHistory as c, isHardCodingProjectPrompt as d, wantsExplicitStaticLiveUrl as f, applyIncrementalPatches as i, extractRequestedWorkDuration as l, MAX_WORK_DURATION_MS as n, classifyCodingIntent as o, MIN_WORK_DURATION_MS as r, detectGameOrGraphicsPrompt as s, GAME_MODEL_GRAPHICS_ARCHITECTURE as t, formatDurationCompact as u };
