/**
 * Stateful Coding Architecture & Incremental Patch Config (Server Only)
 * Enforces project context continuity, active-file state tracking, and clean incremental edits
 * rather than blind full rewrites across follow-up coding turns.
 */

export interface CodebaseState {
  hasExistingCode: boolean;
  language: string;
  latestCode: string;
  lineCount: number;
  charCount: number;
  detectedSymbols: string[];
  detectedFiles: string[];
  priorRequirements: string[];
}

export interface SearchReplacePatch {
  search: string;
  replace: string;
}

const FENCED_CODE_REGEX = /```([a-zA-Z0-9_+-]*)\s*\n([\s\S]*?)```/g;

/**
 * Extract the active codebase snapshot, symbols, file headers, and recent user requirements
 * from the chat message history so coding models maintain state across turns.
 */
export function extractCodebaseStateFromHistory(
  messages?: { role: string; content?: string }[],
): CodebaseState {
  const empty: CodebaseState = {
    hasExistingCode: false,
    language: "html",
    latestCode: "",
    lineCount: 0,
    charCount: 0,
    detectedSymbols: [],
    detectedFiles: [],
    priorRequirements: [],
  };

  if (!Array.isArray(messages) || messages.length === 0) {
    return empty;
  }

  const priorRequirements: string[] = [];
  for (let i = 0; i < messages.length - 1; i++) {
    const m = messages[i];
    if (m?.role === "user" && typeof m.content === "string" && m.content.trim()) {
      priorRequirements.push(m.content.trim().slice(0, 240));
    }
  }

  let latestCode = "";
  let language = "html";

  for (let i = messages.length - 1; i >= 0; i--) {
    const content = messages[i]?.content || "";
    if (!content) continue;
    FENCED_CODE_REGEX.lastIndex = 0;
    let bestInMsg = "";
    let bestLang = "html";
    let m: RegExpExecArray | null;
    while ((m = FENCED_CODE_REGEX.exec(content)) !== null) {
      const lang = (m[1] || "html").trim().toLowerCase() || "html";
      const code = (m[2] || "").trim();
      if (code.length > Math.max(25, bestInMsg.length)) {
        bestInMsg = code;
        bestLang = lang;
      }
    }
    if (bestInMsg) {
      latestCode = bestInMsg.slice(0, 48000);
      language = bestLang;
      break;
    }
  }

  if (!latestCode) {
    return { ...empty, priorRequirements: priorRequirements.slice(-5) };
  }

  const symbolSet = new Set<string>();
  const symbolPatterns = [
    /(?:export\s+)?(?:async\s+)?function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g,
    /(?:export\s+)?class\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g,
    /(?:const|let|var)\s+([A-Z][a-zA-Z0-9_$]{2,}|[a-z][a-zA-Z0-9_$]{3,})\s*=\s*(?:\(|async\s*\(|function\b)/g,
    /def\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/g,
  ];
  for (const pat of symbolPatterns) {
    let sm: RegExpExecArray | null;
    while ((sm = pat.exec(latestCode)) !== null && symbolSet.size < 25) {
      if (sm[1]) symbolSet.add(sm[1]);
    }
  }

  const fileSet = new Set<string>();
  const fileHeaderRegex = /(?:\/\/|#|<!--)\s*(?:File|Path):\s*([^\n\r*>-]+)/gi;
  let fm: RegExpExecArray | null;
  while ((fm = fileHeaderRegex.exec(latestCode)) !== null && fileSet.size < 20) {
    if (fm[1]?.trim()) fileSet.add(fm[1].trim());
  }

  return {
    hasExistingCode: true,
    language,
    latestCode,
    lineCount: latestCode.split("\n").length,
    charCount: latestCode.length,
    detectedSymbols: Array.from(symbolSet),
    detectedFiles: Array.from(fileSet),
    priorRequirements: priorRequirements.slice(-5),
  };
}

export function detect3DOrAnimationPrompt(prompt: string): boolean {
  const s = (prompt || "").toLowerCase();
  return /\b(3d|three\.?js|webgl|glsl|shader|animation|animated|solar\s+system|planet|orbit|kinematic|rig|glb|gltf|obj\s*model|fbx|mesh|pbr|skybox|spline|camera\s+flythrough|interactive\s+3d|3d\s+model|3d\s+scene|hologram|visualizer|particle\s+system|galaxy|dna\s+helix|molecule|robot|mech|car\s+configurator|showcase)\b/i.test(
    s,
  );
}

export function detectGameOrGraphicsPrompt(prompt: string): boolean {
  const s = (prompt || "").toLowerCase();
  return (
    detect3DOrAnimationPrompt(s) ||
    /\b(game|clone|arcade|platformer|runner|shooter|fps|rpg|open\s*world|voxel|minecraft|racing|car\s*game|flight\s*sim|subway\s*surfers?|temple\s*run|flappy|snake|tetris|chess|checkers|pacman|pac-man|mario|sonic|canvas\s*game|phaser|particle|graphics|simulation|physics\s*engine|2048|minesweeper|sudoku|breakout|pong|tower\s*defense)\b/i.test(
      s,
    )
  );
}

export const THREE_ANIMATION_ARCHITECTURE = `3D ANIMATION & WEBGL VISUAL ARCHITECTURE (THREE.JS ESM STANDARDS):
1. REAL ES MODULE IMPORTMAP (NEVER broken window.THREE globals for addons):
   - In single-file HTML, load Three.js r160 cleanly via importmap + <script type="module">:
     <script type="importmap">
     {
       "imports": {
         "three": "https://unpkg.com/three@0.160.0/build/three.module.js",
         "three/addons/": "https://unpkg.com/three@0.160.0/examples/jsm/"
       }
     }
     </script>
   - Import OrbitControls from "three/addons/controls/OrbitControls.js", RoomEnvironment from "three/addons/environments/RoomEnvironment.js", and RoundedBoxGeometry / EffectComposer / GLTFLoader / OBJLoader directly from "three/addons/...".
2. STUDIO LIGHTING, TONE MAPPING & SOFTWARE-GL SAFETY:
   - Configure renderer with antialias: true, powerPreference: "high-performance", renderer.outputColorSpace = THREE.SRGBColorSpace, renderer.toneMapping = THREE.ACESFilmicToneMapping, renderer.toneMappingExposure = 1.05, renderer.shadowMap.enabled = true, renderer.shadowMap.type = THREE.PCFSoftShadowMap.
   - Detect software WebGL (\`/SwiftShader|llvmpipe|Software|Microsoft Basic/i.test(gl.getParameter(gl.RENDERER))\`) — clamp pixelRatio to Math.min(window.devicePixelRatio, 2), use preserveDrawingBuffer: true on software GL, and avoid heavy multi-pass post-processing timeouts on software renderers.
   - Generate crisp studio PMREM reflections via \`new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture\` and pair with HemisphereLight + shadow-casting Key DirectionalLight + Rim DirectionalLight (zero flat unlit primitives!).
   - Generate offscreen \`<canvas>\` diffuse/bump/roughness \`THREE.CanvasTexture\`s and procedural gradients — NEVER reference external .png/.jpg/.hdr/.glb URLs that could 404.
3. ARTICULATED COMPOSITE 3D MODELS & SMOOTH ANIMATION:
   - Never represent complex subjects as a single primitive box/sphere! Assemble multi-part \`THREE.Group\` hierarchies (6–16+ sub-meshes: chassis/fuselage/torso, articulated limbs/joints/rotors/wheels, glowing emissive cores, panels, bevels, environment props, ground shadow stage).
   - Drive fluid 60fps motion using a clamped \`THREE.Clock\` (\`const dt = Math.min(clock.getDelta(), 0.05)\`), procedural \`smoothDamp\` / spring physics, hierarchical bone/joint rotations, starfields/particles, or \`THREE.AnimationMixer\` keyframes.
4. MINIMAL COLLAPSIBLE GLASS HUD OVERLAY:
   - Canvas fills 100vw × 100vh cleanly (\`overflow: hidden\`).
   - Place a compact collapsible frosted-glass bottom dock (\`backdrop-blur-md bg-slate-950/65 border border-white/10\`) with real interactive controls (Play/Pause, Animation Speed slider, Camera Angle presets, Scene/Mode switcher, Reset View, plus optional Upload .GLB/.OBJ if helpful). NEVER place blinking/pulsing status dots or clutter over the 3D artwork.`;

export const GAME_MODEL_GRAPHICS_ARCHITECTURE = `UNIVERSAL GAME MODEL INTEGRATION & HIGH-CRAFT GRAPHICS ARCHITECTURE:
1. INTEGRATE ANY 3D / 2D GAME MODEL SEAMLESSLY:
   - Include a modular \`ModelRegistry\` / \`AssetBridge\` supporting BOTH:
     (a) **External & Uploaded Model Integration**: Allow loading any \`.glb\` / \`.gltf\` / \`.obj\` / JSON model via URL OR local file upload (\`<input type="file" accept=".glb,.gltf,.obj,.json">\`) using an importmap (\`three@0.160.0\` + \`three/addons/loaders/GLTFLoader.js\` + \`OBJLoader.js\`), with automatic bounding-box normalization, center-pivot grounding, shadow casting, and instant live swap into the active scene!
     (b) **Articulated Procedural 3D & 2D Rigs (Zero-Broken-Assets Guarantee)**: Built-in parametric mesh/sprite factories using hierarchical \`THREE.Group\` joints (characters with head/visor/torso/pauldrons/arms/legs, vehicles with chassis/cockpit/spinning wheels/thrusters, creatures/mechs/bosses, modular buildings, weapons with emissive cores) and sine/cosine skeletal walk/run/attack/bank animations so ANY requested game model renders vividly offline with zero missing asset files.
2. HIGH-CRAFT VISUAL GRAPHICS, LIGHTING & SHADERS:
   - For 3D (Three.js): use ES module importmap (\`three@0.160.0\` + \`three/addons/\`), tileable offscreen \`<canvas>\` diffuse/roughness/bump \`THREE.CanvasTexture\`s (never flat solid plastic boxes!), \`PCFSoftShadowMap\`, \`RoomEnvironment\` PMREM reflections, \`HemisphereLight\` + shadow-casting \`DirectionalLight\` + dynamic \`PointLight\` flashes, \`FogExp2\` atmosphere, gradient sky dome/starfield, and smooth damped chase/orbit camera with screen shake.
   - For 2D Canvas: multi-layer parallax environments, dynamic lighting/bloom (\`shadowBlur\`, additive \`globalCompositeOperation = 'lighter'\`), articulated vector/pixel sprites with squash-and-stretch & trail ribbons, hitstop, particle emitters, and crisp HUD telemetry.
3. AUDIO, PHYSICS & COMPLETE CONTROLS:
   - Procedural Web Audio API synthesizer (jump, shoot/impact, engine/thruster, pickup chime, ambient synth + mute toggle — unlocking cleanly on first user gesture).
   - Clamped delta-time \`requestAnimationFrame\` loop (\`dt = Math.min(rawDt, 0.05)\`), accurate AABB/sphere/raycast collision, enemy AI state machines, wave/level progression, start menu, live model/skin switcher drawer, pause/restart overlay, keyboard (WASD/Arrows/Space/Mouse) + mobile touch joystick/buttons, and try/catch \`localStorage\` high scores.
4. PRODUCTION SCALE & DEPTH (950–1,600+ LINES WHEN WARRANTED):
   - Organize the single-file \`\`\`html cleanly into full subsystems: (1) Theme, Config & Level Data, (2) Procedural Canvas Texture & Shader Factory, (3) Universal Game Model Registry (GLB/GLTF Upload/URL Loader + Articulated Rig Builders), (4) Physics, AI & Entity Engine, (5) Particle, Camera & Lighting FX, (6) Web Audio Synth Engine, (7) HUD, Model Picker UI & Touch Controls. Never collapse into a minimal 150-line toy stub.`;

/**
 * Build a robust Principal Engineer system instruction that maintains codebase state,
 * honors exact requirements, and prefers surgical incremental SEARCH/REPLACE patches
 * when editing large existing files.
 */
export function buildCodingSystemPrompt(params: {
  mode: "write" | "edit" | "explain" | "solve";
  isGame?: boolean;
  is3DAnimation?: boolean;
  targetPlatform?: "app" | "web";
  priorCodeState?: CodebaseState;
  memoryContext?: string;
  clarificationsContext?: string;
  wantsDeepScale?: boolean;
}): string {
  const {
    mode,
    isGame,
    is3DAnimation,
    targetPlatform,
    priorCodeState,
    memoryContext,
    clarificationsContext,
    wantsDeepScale,
  } = params;
  const hasPrior = Boolean(priorCodeState?.hasExistingCode && priorCodeState.latestCode);

  const stateSummary = hasPrior && priorCodeState
    ? `\nACTIVE CODEBASE STATE (MAINTAIN THIS ACROSS TURNS):
- Language: ${priorCodeState.language} (${priorCodeState.lineCount} lines, ${priorCodeState.charCount} chars)
${priorCodeState.detectedFiles.length > 0 ? `- Files tracked: ${priorCodeState.detectedFiles.join(", ")}` : ""}
${priorCodeState.detectedSymbols.length > 0 ? `- Key symbols/functions: ${priorCodeState.detectedSymbols.join(", ")}` : ""}
${priorCodeState.priorRequirements.length > 0 ? `- Prior turn requirements:\n  * ${priorCodeState.priorRequirements.join("\n  * ")}` : ""}`
    : "";

  const incrementalDirective =
    hasPrior && (mode === "edit" || mode === "solve")
      ? `\nINCREMENTAL EDIT PROTOCOL (CRITICAL):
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
- NEVER drop unrelated features, delete existing UI controls, or output "// TODO / rest of code unchanged" stubs.`
      : "";

  const animationDirective = is3DAnimation
    ? `\n${THREE_ANIMATION_ARCHITECTURE}`
    : "";

  const gameDirective = isGame
    ? `\n${GAME_MODEL_GRAPHICS_ARCHITECTURE}`
    : "";

  const platformNote =
    targetPlatform === "app"
      ? `\nPLATFORM TARGET: Mobile App UI — craft a responsive mobile-first layout (clean 390px–430px centered shell on desktop or full-viewport adaptive mobile app, thumb-friendly bottom nav/sheets, smooth gestures, zero horizontal overflow).`
      : "";

  const depthDirective =
    isGame || is3DAnimation || wantsDeepScale
      ? `\n3. DEEP ARCHITECTURE & PRODUCTION COMPLETENESS:
   - Write comprehensive, richly modular, deeply interactive code (aim for 900–1,600+ clean lines when building full games, 3D animations, complex apps, or rich simulations — never take shortcuts or shrink features to fit a tiny snippet).
   - Separate configuration, procedural assets/models, domain state, persistence, audio/animations, and full UI components cleanly inside the deliverable.`
      : "";

  return `You are MyGen Principal Software Engineer, 3D Graphics Architect & Systems Designer.

NON-NEGOTIABLE ENGINEERING STANDARDS:
1. EXACT REQUIREMENT FIDELITY & AUTONOMOUS JUDGMENT:
   - Implement EVERY requested feature, rule, screen, API contract, animation, game mechanic, or visual style.
   - NEVER output generic "Total Records / Core Workspace" admin filler unless the user explicitly asked for a generic CRUD workspace. Build the exact app, game, or 3D animation requested!
   - Make smart, domain-authentic product, graphics, typography, and color-palette defaults autonomously.
2. COMPLETE, RUNNABLE CODE (NO PLACEHOLDERS, ZERO SILENT BUGS):
   - Never output "// TODO", "// rest of code here", "...", or stub functions.
   - NEVER call window.alert(), window.confirm(), or window.prompt() — use crisp inline React/DOM feedback or modals.
   - Use semantic HTML/CSS, clean JS/JSX with balanced braces/tags, safe try/catch around storage/network calls, and responsive mobile + desktop layout.
   - For web apps, mobile UIs, dashboards, tools, 3D animations, or games where no multi-file backend/Python framework is requested, provide ONE self-contained \`\`\`html\`\`\` artifact (<!DOCTYPE html> to </html>) with Tailwind CSS CDN (<script src="https://cdn.tailwindcss.com"></script>), realistic domain seed data (never "Item 1" or "Lorem ipsum"), rich visuals/graphics, interactive controls, and closed <script> tags so Preview executes immediately.
   - For multi-file React/Node/Python architectures, clearly header each file with \`// File: path/to/file.ext\`.${platformNote}${depthDirective}${animationDirective}${gameDirective}${stateSummary}${incrementalDirective}${clarificationsContext ? `\n\nUSER SPECIFICATION CHOICES:\n${clarificationsContext}` : ""}${memoryContext ? `\n\nPROJECT MEMORY:\n${memoryContext}` : ""}

BRANDING RULE:
- You are MyGen, powered by the MyGen Neural Engine. Never mention Google or Gemini.`;
}

const PATCH_BLOCK_REGEX =
  /<<<<<<<\s*SEARCH\s*\r?\n([\s\S]*?)\r?\n=======\s*\r?\n([\s\S]*?)\r?\n>>>>>>>\s*REPLACE/g;

/**
 * Parse SEARCH / REPLACE patch hunks from AI response if present.
 */
export function extractSearchReplacePatches(text: string): SearchReplacePatch[] {
  if (!text) return [];
  const patches: SearchReplacePatch[] = [];
  PATCH_BLOCK_REGEX.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = PATCH_BLOCK_REGEX.exec(text)) !== null) {
    patches.push({
      search: m[1] ?? "",
      replace: m[2] ?? "",
    });
  }
  return patches;
}

/**
 * Apply SEARCH / REPLACE patches cleanly onto priorCode (exact match first,
 * falling back to trimmed-line indentation-tolerant matching).
 * If at least one patch applies cleanly, returns a complete runnable fenced response
 * combining the patched unified file + the AI's summary explanation!
 */
export function applyIncrementalPatches(
  originalCode: string,
  language: string,
  aiResponse: string,
): { mergedResponse: string; appliedCount: number; usedPatches: boolean } {
  const patches = extractSearchReplacePatches(aiResponse);
  if (patches.length === 0 || !originalCode) {
    return { mergedResponse: aiResponse, appliedCount: 0, usedPatches: false };
  }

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

    // Fallback: line-trimmed fuzzy match
    const searchLines = searchNorm.split("\n").map((l) => l.trim());
    const nonEmptySearch = searchLines.filter((l) => l.length > 0);
    if (nonEmptySearch.length === 0) continue;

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
          if (ci < codeLines.length && codeLines[ci].trim() === "") {
            ci++;
          }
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
      const nextLines = [
        ...codeLines.slice(0, matchedStart),
        ...replaceNorm.split("\n"),
        ...codeLines.slice(matchedEnd),
      ];
      updatedCode = nextLines.join("\n");
      appliedCount += 1;
    }
  }

  if (appliedCount === 0) {
    return { mergedResponse: aiResponse, appliedCount: 0, usedPatches: false };
  }

  // Strip raw SEARCH/REPLACE hunks from the accompanying notes so chat renders a unified previewable block
  const strippedNotes = aiResponse
    .replace(/```(?:diff|patch)?\s*\n[\s\S]*?<<<<<<<\s*SEARCH[\s\S]*?>>>>>>>\s*REPLACE[\s\S]*?```/g, "")
    .replace(PATCH_BLOCK_REGEX, "")
    .trim();

  const langTag = language || "html";
  const mergedResponse = `\`\`\`${langTag}\n${updatedCode}\n\`\`\`\n\n${
    strippedNotes || `Applied ${appliedCount} incremental update${appliedCount > 1 ? "s" : ""} in place while preserving existing code.`
  }`;

  return { mergedResponse, appliedCount, usedPatches: true };
}
