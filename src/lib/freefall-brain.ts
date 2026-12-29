/**
 * Freefall Protocol + MyJenka Brain Bridge
 * Mirrors the line-command grammar, 5-question decider & safety gate from /agent/src/freefall/
 */

export type FreefallVerb =
  | "move"
  | "click"
  | "double"
  | "drag"
  | "scroll"
  | "type"
  | "press"
  | "hold"
  | "release"
  | "wait"
  | "inspect"
  | "say"
  | "done"
  | "task"
  | "note"
  | "point"
  | "focus"
  | "open"
  | "copy";

export type FreefallParsedCommand = {
  raw: string;
  verb: FreefallVerb;
  args: string[];
  text?: string;
  elementId?: number;
  x?: number;
  y?: number;
  dx?: number;
  dy?: number;
  w?: number;
  h?: number;
  ms?: number;
  mutating: boolean;
};

export type FreefallDeciderState = {
  addressedToAgent: boolean;
  target: string | null;
  stepDone: boolean;
  risk: 0 | 1 | 2 | 3 | 4;
  needsReplan: boolean;
};

export type AgentClarifyingQuestion = {
  id: string;
  question: string;
  reason?: string;
  options: string[];
  allowCustom: boolean;
};

export type AgentBrainExecutionPlan = {
  status: "needs_clarification" | "ready";
  brainName: string;
  engine: "freefall";
  modelUsed: string;
  activated: true;
  riskLevel: 0 | 1 | 2 | 3 | 4;
  decider: FreefallDeciderState;
  doubtSummary?: string;
  questions?: AgentClarifyingQuestion[];
  summary: string;
  spokenReply: string;
  freefallProgram: string[];
  parsedCommands: FreefallParsedCommand[];
  navigateTo?: string;
  openUrl?: string;
  typeTarget?: string;
  typeText?: string;
  clickTarget?: string;
  taskTitle?: string;
  codeSnippet?: {
    filename: string;
    language: string;
    code: string;
  };
};

export const FREEFALL_MUTATING_VERBS = new Set<FreefallVerb>([
  "click",
  "double",
  "drag",
  "type",
  "press",
  "hold",
  "scroll",
  "open",
  "copy",
]);

export const FREEFALL_GUIDE_VERBS = new Set<FreefallVerb>([
  "say",
  "done",
  "note",
  "task",
  "wait",
  "inspect",
  "point",
]);

const VERB_ALIASES: Record<string, FreefallVerb> = {
  doubleclick: "double",
  double_click: "double",
  dblclick: "double",
  rightclick: "click",
  right_click: "click",
  mouse_move: "move",
  hover: "move",
  key: "press",
  hotkey: "press",
  keypress: "press",
  sleep: "wait",
  finish: "done",
  write: "type",
};

const VALID_VERBS = new Set<string>([
  "move",
  "click",
  "double",
  "drag",
  "scroll",
  "type",
  "press",
  "hold",
  "release",
  "wait",
  "inspect",
  "say",
  "done",
  "task",
  "note",
  "point",
  "focus",
  "open",
  "copy",
]);

function stripFormattingPrefix(line: string): string {
  return line
    .trim()
    .replace(/^[-*•]\s+/, "")
    .replace(/^\d+[.)]\s+/, "")
    .replace(/^`+|`+$/g, "")
    .trim();
}

function unquoteArg(raw: string): string {
  const s = raw.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s
      .slice(1, -1)
      .replace(/\\n/g, "\n")
      .replace(/\\t/g, "\t")
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, "\\");
  }
  return s;
}

export function parseFreefallLine(rawLine: string): FreefallParsedCommand | null {
  const cleaned = stripFormattingPrefix(rawLine)
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");
  if (!cleaned || cleaned.startsWith("//") || cleaned.startsWith("# ") || cleaned.startsWith("```")) {
    return null;
  }

  // Accept function call syntax e.g. click(10, 20)
  const fnMatch = cleaned.match(/^([a-zA-Z_]+)\((.*)\)$/);
  const normalized = fnMatch ? `${fnMatch[1]} ${fnMatch[2].replace(/,/g, " ")}` : cleaned;

  const firstSpace = normalized.search(/\s/);
  const rawVerb = (firstSpace === -1 ? normalized : normalized.slice(0, firstSpace)).toLowerCase();
  const rest = firstSpace === -1 ? "" : normalized.slice(firstSpace + 1).trim();

  const mappedVerb = (VERB_ALIASES[rawVerb] || rawVerb) as FreefallVerb;
  if (!VALID_VERBS.has(mappedVerb)) {
    return null;
  }

  const elementMatch = rest.match(/^#(\d{1,6})\b(.*)$/);
  const elementId = elementMatch ? Number(elementMatch[1]) : undefined;
  const remainderAfterEl = elementMatch ? elementMatch[2].trim() : rest;

  const quotedMatch = remainderAfterEl.match(/"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'/);
  const extractedText = quotedMatch
    ? unquoteArg(quotedMatch[0])
    : mappedVerb === "say" || mappedVerb === "done" || mappedVerb === "open" || mappedVerb === "note"
      ? unquoteArg(remainderAfterEl)
      : undefined;

  const nums = remainderAfterEl
    .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, " ")
    .split(/[\s,]+/)
    .map((p) => Number(p))
    .filter((n) => Number.isFinite(n));

  const cmd: FreefallParsedCommand = {
    raw: cleaned,
    verb: mappedVerb,
    args: remainderAfterEl ? remainderAfterEl.split(/\s+/) : [],
    ...(extractedText !== undefined ? { text: extractedText } : {}),
    ...(elementId !== undefined ? { elementId } : {}),
    mutating: FREEFALL_MUTATING_VERBS.has(mappedVerb),
  };

  if ((mappedVerb === "move" || mappedVerb === "click" || mappedVerb === "double" || mappedVerb === "point") && nums.length >= 2) {
    cmd.x = nums[0];
    cmd.y = nums[1];
  } else if (mappedVerb === "scroll" && nums.length >= 2) {
    cmd.x = nums[0];
    cmd.y = nums[1];
    cmd.dx = nums[2] ?? 0;
    cmd.dy = nums[3] ?? nums[1];
  } else if (mappedVerb === "wait" && nums.length >= 1) {
    cmd.ms = Math.min(10_000, Math.max(50, nums[0]));
  } else if ((mappedVerb === "inspect" || mappedVerb === "copy") && nums.length >= 4) {
    cmd.x = nums[0];
    cmd.y = nums[1];
    cmd.w = nums[2];
    cmd.h = nums[3];
  }

  return cmd;
}

export function parseFreefallProgram(lines: string[]): FreefallParsedCommand[] {
  const out: FreefallParsedCommand[] = [];
  let inThink = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.includes("<think>")) inThink = true;
    if (trimmed.includes("</think>")) {
      inThink = false;
      continue;
    }
    if (inThink) continue;
    const parsed = parseFreefallLine(line);
    if (parsed) out.push(parsed);
  }
  return out;
}

export function sanitizeMathResponse(text: string, prompt: string): string {
  const promptAsksCurrency =
    /[$€£¥₹]|dollar|usd|rupee|inr|euro|eur|pound|gbp|yen|currency|price|cost|salary|budget|revenue|profit|money/i.test(
      prompt,
    );
  if (promptAsksCurrency) return text;
  const isMathPrompt =
    /(?:\d+\s*[+\-*/^×÷=]\s*\d+|calculate|solve|math|algebra|equation|geometry|calculus|derivative|integral|sum of|product of|divide|multiply|subtract|add \d|percentage|percent|fraction|square root)/i.test(
      prompt,
    );
  if (!isMathPrompt) return text;
  return text.replace(/\$(\s*-?\d[\d,]*(?:\.\d+)?)/g, "$1");
}
