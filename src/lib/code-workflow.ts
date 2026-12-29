export interface ClarificationQuestion {
  id: string;
  question: string;
  options: string[];
  multiSelect?: boolean;
}

export interface ClarificationPromptState {
  kind?: "code" | "research";
  originalPrompt: string;
  requestedDurationMs: number | null;
  requestedDurationLabel?: string | null;
  questions: ClarificationQuestion[];
  selectedAnswers: Record<string, string[]>;
  customNote?: string;
  status: "pending" | "submitted" | "skipped";
}

export interface WorkDurationParseResult {
  requestedMs: number | null;
  clampedMs: number | null;
  wasCapped: boolean;
  label: string | null;
}

export const MIN_WORK_DURATION_MS = 10 * 1000; // 10 seconds
export const MAX_WORK_DURATION_MS = 20 * 60 * 1000; // 20 minutes safe session ceiling

export function formatDurationCompact(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins > 0) {
    return `${mins}m ${String(secs).padStart(2, "0")}s`;
  }
  return `${secs}s`;
}

const WRITTEN_UNIT_WORDS: Record<string, number> = {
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
  couple: 2,
};

function normalizeWrittenNumberWords(input: string): string {
  let out = input
    .replace(/\b(?:one\s+and\s+(?:a\s+)?half|1\s+and\s+(?:a\s+)?half)\s+(seconds?|secs?|minutes?|mins?|hours?|hrs?)\b/gi, "1.5 $1")
    .replace(/\b(?:half\s+(?:a|an))\s+(minute|min|hour|hr)\b/gi, "0.5 $1")
    .replace(/\b(?:a|an)\s+(minute|min|hour|hr)\b/gi, "1 $1")
    .replace(/\b(?:a\s+)?couple\s+(?:of\s+)?(seconds?|secs?|minutes?|mins?|hours?|hrs?)\b/gi, "2 $1");

  out = out.replace(
    /\b(twenty|thirty|forty|fifty|sixty)[\s-]+(one|two|three|four|five|six|seven|eight|nine)\b/gi,
    (_m, tens, ones) => String((WRITTEN_UNIT_WORDS[tens.toLowerCase()] || 0) + (WRITTEN_UNIT_WORDS[ones.toLowerCase()] || 0)),
  );

  out = out.replace(
    /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty)\b/gi,
    (word) => String(WRITTEN_UNIT_WORDS[word.toLowerCase()] ?? word),
  );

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
export function extractRequestedWorkDuration(prompt: string): WorkDurationParseResult {
  const rawText = (prompt || "").trim();
  if (!rawText) {
    return { requestedMs: null, clampedMs: null, wasCapped: false, label: null };
  }

  const text = normalizeWrittenNumberWords(rawText);
  const unitPattern = "(seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|hr)";
  const filler = "(?:(?:the\\s+)?(?:next|coming|following|about|around|up\\s+to|roughly)\\s+)*";
  const numOrRange = "(\\d+(?:\\.\\d+)?)(?:\\s*(?:to|-|–|or)\\s*(\\d+(?:\\.\\d+)?))?";

  // 1. Numeric / Range duration patterns (taking upper bound of ranges like "10 to 15 minutes")
  const actionDurationRegex = new RegExp(
    `(?:work(?:ing)?(?:\\s+on\\s+(?:this|it|the\\s+code|the\\s+game|the\\s+app|the\\s+project))?|think(?:ing)?|spend|take|build|code|coding|develop|plan|research|analyze|process|generate(?:\\s+(?:the\\s+)?(?:code|game|app|script|project))?)\\s+(?:for\\s+|over\\s+)?${filler}${numOrRange}\\s*${unitPattern}\\b`,
    "i",
  );
  const reverseDurationRegex = new RegExp(
    `\\bfor\\s+${filler}${numOrRange}\\s*${unitPattern}\\b`,
    "i",
  );
  const inWithinDurationRegex = new RegExp(
    `\\b(?:in|within)\\s+${filler}${numOrRange}\\s*(seconds?|secs?|minutes?|mins?|hours?|hrs?)\\b`,
    "i",
  );
  const standaloneForRegex = new RegExp(
    `\\b(?:work(?:ing)?\\s+for|take|spend|over\\s+the\\s+next|in\\s+the\\s+next)\\s+${filler}${numOrRange}\\s*${unitPattern}\\b`,
    "i",
  );

  const match =
    text.match(actionDurationRegex) ||
    text.match(reverseDurationRegex) ||
    text.match(inWithinDurationRegex) ||
    text.match(standaloneForRegex);

  if (match) {
    const firstVal = parseFloat(match[1]);
    const secondVal = match[2] ? parseFloat(match[2]) : NaN;
    const rawUnit = (match[3] || "").toLowerCase();

    // Avoid treating bare single-letter "m" / "s" cleanly unless clearly time-related; ranges & full words pass
    const amount = Number.isFinite(secondVal) && secondVal >= firstVal ? secondVal : firstVal;

    if (Number.isFinite(amount) && amount > 0) {
      let multiplierMs = 1000;
      if (rawUnit.startsWith("h")) {
        multiplierMs = 3600 * 1000;
      } else if (rawUnit.startsWith("m")) {
        multiplierMs = 60 * 1000;
      } else {
        multiplierMs = 1000;
      }

      const requestedMs = Math.round(amount * multiplierMs);
      const wasCapped = requestedMs > MAX_WORK_DURATION_MS;
      const clampedMs = Math.min(MAX_WORK_DURATION_MS, Math.max(MIN_WORK_DURATION_MS, requestedMs));

      return {
        requestedMs,
        clampedMs,
        wasCapped,
        label: formatDurationCompact(clampedMs),
      };
    }
  }

  // 2. Natural-language vague multi-minute phrases ("work for some minutes", "a few minutes", "couple minutes")
  if (
    /\b(?:work|code|build|develop|generate|spend|take)\b[\s\S]{0,40}\b(?:for\s+)?(?:some|a\s+few|several|couple\s+of|few)\s+minutes?\b/i.test(
      rawText,
    ) ||
    /\b(?:for|next)\s+(?:some|a\s+few|couple\s+of)\s+minutes?\b/i.test(rawText)
  ) {
    const requestedMs = 3 * 60 * 1000;
    return {
      requestedMs,
      clampedMs: requestedMs,
      wasCapped: false,
      label: formatDurationCompact(requestedMs),
    };
  }

  return { requestedMs: null, clampedMs: null, wasCapped: false, label: null };
}

/**
 * Only returns true when the user specifically wants a quick hosted/published URL
 * rather than asking the AI to code/build a real custom app or page.
 */
export function wantsExplicitStaticLiveUrl(prompt: string): boolean {
  const s = (prompt || "").toLowerCase().trim();
  if (!s) return false;
  if (
    /\b(code|source\s+code|html|css|react|typescript|javascript|nextjs|next\.js|python|api|backend|frontend|database|script|program|game|clone|arcade|dashboard|tracker|calculator|component|function|work\s+for|minutes?|seconds?)\b/i.test(
      s,
    )
  ) {
    return false;
  }
  return /\b(?:publish|host|deploy)\s+(?:a\s+|an\s+|my\s+)?(?:live\s+)?(?:website|site|url|link)\b|\b(?:give\s+me|generate|create)\s+(?:a\s+)?live\s+(?:url|link)\b/i.test(
    s,
  );
}

export function isNoPromptDecline(text: string): boolean {
  const s = (text || "").trim().toLowerCase();
  if (!s) return true;
  return /^(?:no+|nope|nah|none|nothing|nothing\s+(?:else|now|right\s+now|for\s+now|to\s+add|needed)|no\s+prompt|no\s+prompts|no\s+thanks?|no\s+thank\s+you|no\s+changes?|no\s+more|not\s+now|skip|pass|never\s*mind|cancel|leave\s+it)[.!?, ]*$/i.test(
    s,
  );
}

export function classifyCodingIntent(
  userText: string,
  messages?: { role: string; content?: string; isError?: boolean }[],
): {
  isCode: boolean;
  mode: "write" | "edit" | "explain" | "solve";
  isFollowUpEdit: boolean;
  isGame: boolean;
} {
  const text = (userText || "").trim();
  const s = text.toLowerCase();

  if (isNoPromptDecline(text)) {
    return { isCode: false, mode: "write", isFollowUpEdit: false, isGame: false };
  }

  // Exclude explicit non-coding document/media deliverables
  const isNonCodeDeliverable =
    /\b(presentation|slides|slide\s+deck|powerpoint|ppt|pitch\s+deck|spreadsheet|excel|xlsx|xls|csv\s+file|pdf\s+document|write\s+(?:a|an|me)?\s*(?:essay|poem|story|letter|email|blog|article|speech))\b/i.test(
      s,
    ) &&
    !/\b(code|script|react|html|typescript|javascript|python|app|component|generator|viewer|editor|parser)\b/i.test(
      s,
    );

  if (isNonCodeDeliverable) {
    return { isCode: false, mode: "write", isFollowUpEdit: false, isGame: false };
  }

  const hasCodeSnippet =
    /```[\s\S]*?```/.test(text) ||
    /\b(function\s+\w+\s*\(|const\s+\w+\s*=|let\s+\w+\s*=|var\s+\w+\s*=|import\s+.*from\s+['"]|export\s+(default\s+)?(function|class|const|interface|type)|def\s+\w+\s*\(|class\s+\w+|public\s+static\s+void\s+main|#include\s*<|SELECT\s+.*\s+FROM\s+|console\.log\(|System\.out\.println|std::cout|=>\s*\{|useState\(|useEffect\()/i.test(
      text,
    );

  const isGame =
    /\b(game|clone|recreate|arcade|platformer|runner|shooter|fps|rpg|battle\s*royale|open\s*world|flight\s*sim(?:ulator)?|driving\s*sim(?:ulator)?|chess|checkers|tic[\s-]?tac[\s-]?toe|snake|tetris|pong|breakout|brick\s*breaker|space\s*invaders|flappy|mario|minecraft|voxel|subway\s*surfers?|temple\s*run|2048|minesweeper|sudoku|pacman|pac-man|racing\s+game|puzzle\s+game|multiplayer\s+game|3d\s+game|3d\s+scene|3d\s+world|game\s+model|3d\s+model|glb|gltf|three\.?js|phaser|pygame|html5\s+canvas|canvas\s+game|webgl)\b/i.test(
      s,
    ) &&
    !/\b(role\s*play|fair\s*play|google\s*play|word\s*play|screenplay|gameplay\s+tips|watch\s+game|who\s+won|score\s+of\s+the\s+game|football\s+game|cricket\s+game|basketball\s+game)\b/i.test(
      s,
    );

  const hasBuildVerb =
    /\b(write|create|build|implement|generate|make|develop|code|refactor|debug|fix|solve|clone|recreate|copy|design|program|architect|give|show|provide|craft|author|output|return|send|render|produce|need|want)\b/i.test(
      s,
    );

  const hasSoftwareTarget =
    isGame ||
    /\b(app|application|web\s*app|website|web\s*page|page|webpage|site|landing\s*page|dashboard|portal|platform|saas|crm|erp|cms|storefront|e-?commerce|marketplace|tracker|manager|planner|booking\s+system|scheduler|calendar\s+app|calculator|converter|timer|pomodoro|stopwatch|todo|to-do|kanban|whiteboard|editor|viewer|chat\s+app|chatbot|forum|blog\s+platform|portfolio|admin\s+panel|analytics|chart|graph|table|grid|card|navbar|sidebar|modal|slider|carousel|tabs|dropdown|menu|login|signup|auth|checkout|cart|pricing|hero|footer|header|clock|alarm|notes?\s+app|quiz|flashcards?|widget|snippet|form\s+builder|music\s+player|video\s+player|api|backend|frontend)\b/i.test(
      s,
    );

  const hasTechnicalKeywords =
    /\b(code|coding|program|programming|script|function|method|class|component|hook|algorithm|leetcode|data\s+structure|regex|regular\s+expression|api\s+endpoint|rest\s+api|graphql|sql\s+query|database\s+schema|dockerfile|shell\s+script|bash\s+script|unit\s+test|typeerror|referenceerror|syntaxerror|nullpointerexception|segmentation\s+fault|stack\s+trace|compiler\s+error|runtime\s+error|time\s+complexity|space\s+complexity|big\s+o|binary\s+search|linked\s+list|binary\s+tree|dynamic\s+programming|recursion|backtracking|hashmap)\b/i.test(
      s,
    ) ||
    /\b(javascript|typescript|python|java|c\+\+|cpp|c#|csharp|rust|golang|ruby|swift|kotlin|php|html|css|tailwind|react|nextjs|next\.js|nodejs|node\.js|express|vue|angular|svelte|django|flask|fastapi|spring\s+boot|sql|postgresql|mongodb|prisma|drizzle|firebase\s+auth|three\.js|canvas)\b/i.test(
      s,
    ) ||
    /\b(whatsapp\s+bot|whatsapp\s+cloud\s+api|baileys|whatsapp-web\.js|telegram\s+bot|discord\s+bot|slack\s+bot|chatbot\s+coding|bot\s+coding|webhook\s+handler|ai\s+agent\s+code|backend|frontend|full[- ]?stack|cli\s+tool)\b/i.test(
      s,
    );

  const hasPriorCodeInThread = Array.isArray(messages)
    ? messages
        .filter((m) => !m.isError)
        .slice(0, -1)
        .slice(-6)
        .some((m) => /```[\s\S]*?```/.test(m.content || ""))
    : false;

  const isBrandNewTopicQuery =
    /^(hi|hello|hey|yo|thanks|thank\s+you|ok|okay|yes|yeah|yep|sure|cool|nice|great|good|bye|good\s+morning|good\s+evening|good\s+night)[!.\s]*$/i.test(
      s,
    ) ||
    /\b(who\s+is|what\s+is\s+the\s+(?:capital|president|prime\s+minister|chief\s+minister|weather|price|time|date)|latest\s+news|generate\s+an?\s+image|play\s+.*\byoutube|joke|poem|story|meaning\s+of)\b/i.test(
      s,
    );

  const isFreshScratch =
    /\b(from\s+scratch|brand\s+new|completely\s+new|different\s+app|different\s+game|start\s+over|unrelated)\b/i.test(
      s,
    );

  const isFollowUpEdit =
    hasPriorCodeInThread &&
    !isFreshScratch &&
    !isBrandNewTopicQuery &&
    (/\b(edit|modify|update|refactor|rewrite|optimize|improve|convert|translate|change|adapt|clean\s+up|add|also\s+add|put|include|insert|append|integrate|remove|delete|replace|fix|debug|repair|enhance|upgrade|style|theme|dark\s+mode|light\s+mode|mobile|responsive|sound|audio|music|levels?|scores?|timer|animations?|make\s+(?:it|this|the)|give\s+(?:it|this)|with\s+(?:a|an|more)|in\s+(?:that|this|the)\s+(?:code|app|game|script|page|component)|this\s+code|the\s+code|above\s+code|previous\s+code)\b/i.test(
      s,
    ) ||
      (s.length <= 80 && !/\?$/.test(s) && /\b(color|button|btn|font|layout|speed|difficulty|controls|feature|mode|screen|menu|page|panel|chart|card)\b/i.test(s)));

  const isExplainIntent = /\b(explain|how\s+does\s+(?:this|the|it)\s+work|what\s+does\s+(?:this|the)\s+(?:code|function|script|line|method)\s+do|walk\s+me\s+through|break\s+down|analyze\s+this\s+code)\b/i.test(
    s,
  );
  const isSolveIntent = /\b(solve|debug|fix|troubleshoot|find\s+the\s+bug|stack\s+trace|typeerror|syntaxerror|referenceerror)\b/i.test(
    s,
  );

  // Guard against plain factual questions like "what is react" or "who created python"
  const isPureConceptualQuestion =
    /^(?:who|when|where|what\s+is\s+(?:the\s+)?(?:difference|meaning|history|creator|founder)|why\s+is)\b/i.test(
      s,
    ) &&
    !hasCodeSnippet &&
    !hasBuildVerb;

  if (isPureConceptualQuestion) {
    return { isCode: false, mode: "explain", isFollowUpEdit: false, isGame: false };
  }

  const isCode =
    hasCodeSnippet ||
    hasTechnicalKeywords ||
    (hasBuildVerb && hasSoftwareTarget) ||
    isFollowUpEdit;

  if (!isCode) {
    return { isCode: false, mode: "write", isFollowUpEdit: false, isGame: false };
  }

  if (isFollowUpEdit || /\b(edit|refactor|rewrite|modify)\b/i.test(s)) {
    return { isCode: true, mode: "edit", isFollowUpEdit, isGame };
  }
  if (isExplainIntent && (hasCodeSnippet || hasPriorCodeInThread || /\bexplain\b/i.test(s))) {
    return { isCode: true, mode: "explain", isFollowUpEdit: false, isGame };
  }
  if (isSolveIntent) {
    return { isCode: true, mode: "solve", isFollowUpEdit: false, isGame };
  }
  return { isCode: true, mode: "write", isFollowUpEdit: false, isGame };
}

/**
 * Determine whether a coding request represents a genuinely harder / complex multi-part project
 * that benefits from clarifying questions — returns true ONLY if the user explicitly asks to be asked questions/clarify first,
 * so normal coding prompts generate code autonomously without blocking.
 */
export function isHardCodingProjectPrompt(
  prompt: string,
  messages?: { role: string; content?: string; isError?: boolean }[],
): boolean {
  const text = (prompt || "").trim();
  const s = text.toLowerCase();
  if (!text || text.length < 12) return false;

  // Never ask questions unless user explicitly asks for a clarification step first
  if (
    !/\b(ask\s+(?:me\s+)?questions|clarify\s+first|ask\s+before|interview\s+me|plan\s+with\s+questions)\b/i.test(
      s,
    )
  ) {
    return false;
  }

  const intent = classifyCodingIntent(text, messages);
  if (!intent.isCode || intent.isFollowUpEdit || intent.mode === "explain" || intent.mode === "solve") {
    return false;
  }

  return true;
}
