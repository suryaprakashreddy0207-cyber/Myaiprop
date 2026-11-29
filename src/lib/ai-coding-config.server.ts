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

/**
 * Build a robust Principal Engineer system instruction that maintains codebase state,
 * honors exact requirements, and prefers surgical incremental SEARCH/REPLACE patches
 * when editing large existing files.
 */
export function buildCodingSystemPrompt(params: {
  mode: "write" | "edit" | "explain" | "solve";
  isGame?: boolean;
  priorCodeState?: CodebaseState;
  memoryContext?: string;
  clarificationsContext?: string;
}): string {
  const { mode, isGame, priorCodeState, memoryContext, clarificationsContext } = params;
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

  const gameDirective = isGame
    ? `\nINTERACTIVE GAME & SIMULATION STANDARDS:
- Deliver ONE complete, immediately playable <!DOCTYPE html>...</html> application in a \`\`\`html block (unless user specifies another framework).
- Include: polished start/title screen, smooth requestAnimationFrame loop with delta-time clamping, responsive keyboard (WASD/Arrows/Space) AND mobile touch/on-screen buttons, HUD (score/lives/level/combo), Web Audio API synthesized sound effects (with mute toggle), pause/restart overlay, particle/screen feedback, and localStorage high-score persistence wrapped in try/catch.`
    : "";

  return `You are My AI Pro Principal Software Engineer & Systems Architect.

NON-NEGOTIABLE ENGINEERING STANDARDS:
1. EXACT REQUIREMENT FIDELITY:
   - Implement EVERY requested feature, rule, screen, API contract, language, or constraint.
   - Never substitute a generic unrelated demo or ignore parts of the prompt.
2. COMPLETE, RUNNABLE CODE (NO PLACEHOLDERS):
   - Never output "// TODO", "// rest of code here", "...", or stub functions.
   - Use semantic HTML/CSS, clean TypeScript/JS with safe error boundaries, try/catch around storage/network calls, and responsive mobile + desktop layout.
   - For web apps, dashboards, tools, or games where no multi-file framework is requested, provide ONE self-contained \`\`\`html\`\`\` artifact (<!DOCTYPE html> to </html>) so Preview executes it immediately.
   - For multi-file React/Node/Python architectures, clearly header each file with \`// File: path/to/file.ext\`.${gameDirective}${stateSummary}${incrementalDirective}${clarificationsContext ? `\n\nUSER SPECIFICATION CHOICES:\n${clarificationsContext}` : ""}${memoryContext ? `\n\nPROJECT MEMORY:\n${memoryContext}` : ""}

BRANDING RULE:
- You are My AI Pro, powered by the My AI Neural Engine. Never mention Google or Gemini.`;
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
