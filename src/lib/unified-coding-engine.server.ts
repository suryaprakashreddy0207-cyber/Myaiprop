import { ThinkingLevel } from "@google/genai";
import {
  GEMINI_TEXT_MODELS,
  askModel,
  formatGeminiQuotaErrorMessage,
  getGeminiClient,
  getMissingAiConfigurationMessage,
  hasExternalTextProviderConfigured,
  isGeminiModelNotFoundError,
  isGeminiModelOnCooldown,
  isGeminiQuotaOrRateLimitError,
  isGeminiTextOnCooldown,
  isGeminiTransientError,
  markGeminiModelQuotaHit,
  markGeminiModelSlowCooldown,
  searchInternetImages,
  fetchInternetWebContext,
  type ModelId,
} from "@/lib/ai-providers.server";
import {
  applyIncrementalPatches,
  buildCodingSystemPrompt,
  detect3DOrAnimationPrompt,
  detectGameOrGraphicsPrompt,
  type CodebaseState,
} from "@/lib/ai-coding-config.server";

function stripThinkingAndFences(raw: string): string {
  return String(raw || "")
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<reasoning>[\s\S]*?<\/reasoning>/gi, "")
    .trim();
}

function sanitizeBranding(raw: string): string {
  return raw.replace(
    /\b(?:google\s+gemini|gemini[- ]?[0-9.]+[- ]?(?:flash|pro|hydrogen|carbon|neon)(?:[- ]lite)?|gemini)\b/gi,
    "MyGen",
  );
}

function extractTextFromGeminiResult(res: any): string {
  if (!res) return "";
  try {
    const direct = typeof res.text === "function" ? res.text() : res.text;
    if (typeof direct === "string" && direct.trim()) return direct;
  } catch {
    // fallback to candidate parts
  }
  const parts = res?.candidates?.[0]?.content?.parts;
  if (Array.isArray(parts)) {
    return parts.map((p: any) => (typeof p?.text === "string" ? p.text : "")).join("");
  }
  return "";
}

async function raceWithTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function extractHtmlDocument(raw: string): string {
  const cleaned = stripThinkingAndFences(raw);
  if (!cleaned) return "";

  const fencedHtml = cleaned.match(/```(?:html|htm)\s*\n([\s\S]*?)```/i);
  if (fencedHtml?.[1] && /<!doctype|<html|<body|<div/i.test(fencedHtml[1])) {
    return fencedHtml[1].trim();
  }

  // Handle unclosed fence
  const unclosedHtml = cleaned.match(/```(?:html|htm)\s*\n([\s\S]+)/i);
  if (unclosedHtml?.[1] && /<!doctype|<html|<body/i.test(unclosedHtml[1])) {
    return unclosedHtml[1].replace(/```\s*$/, "").trim();
  }

  const doctypeIdx = cleaned.search(/<!doctype\s+html|<html[\s>]/i);
  if (doctypeIdx !== -1) {
    let slice = cleaned.slice(doctypeIdx);
    const htmlEnd = slice.toLowerCase().lastIndexOf("</html>");
    if (htmlEnd !== -1) {
      slice = slice.slice(0, htmlEnd + 7);
    }
    return slice.replace(/```\s*$/, "").trim();
  }

  return cleaned
    .replace(/^```[a-zA-Z0-9_-]*\s*\n?/i, "")
    .replace(/\n?```\s*$/g, "")
    .trim();
}

export async function validateHtmlDocumentScripts(
  html: string,
): Promise<{ valid: boolean; error?: string }> {
  if (!html || !html.trim()) {
    return { valid: false, error: "Empty HTML output" };
  }
  const opens = (html.match(/<script[\s>]/gi) || []).length;
  const closes = (html.match(/<\/script>/gi) || []).length;
  if (opens > closes) {
    return { valid: false, error: `Unclosed <script> tag (${opens} open, ${closes} closed)` };
  }
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  if (bodyMatch && bodyMatch[1].replace(/<script[\s\S]*?<\/script>/gi, "").trim().length === 0) {
    return { valid: false, error: "HTML <body> has no mount container element" };
  }

  try {
    const vmMod = await import("node:vm");
    let tsMod: any = null;
    try {
      tsMod = await import("typescript");
    } catch {
      tsMod = null;
    }

    const scripts = html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi);
    for (const match of scripts) {
      const attrs = match[1] || "";
      const body = (match[2] || "").trim();
      if (!body || /\bsrc\s*=/i.test(attrs)) continue;
      if (/type\s*=\s*["'](?:application\/json|importmap|ld\+json)["']/i.test(attrs)) {
        if (/importmap/i.test(attrs)) {
          JSON.parse(body);
        }
        continue;
      }

      const isModule = /type\s*=\s*["']module["']/i.test(attrs) || /^\s*(?:import|export)\s+/m.test(body);
      if (isModule) {
        if (tsMod?.transpileModule) {
          const res = tsMod.transpileModule(body, {
            compilerOptions: {
              allowJs: true,
              target: tsMod.ScriptTarget?.ESNext ?? 99,
              module: tsMod.ModuleKind?.ESNext ?? 99,
            },
            reportDiagnostics: true,
          });
          const firstErr = (res.diagnostics || []).find((d: any) => d.category === 1);
          if (firstErr) {
            const msg = tsMod.flattenDiagnosticMessageText
              ? tsMod.flattenDiagnosticMessageText(firstErr.messageText, "\n")
              : "Module script syntax error";
            return { valid: false, error: msg };
          }
        }
      } else {
        new vmMod.Script(body);
      }
    }
    return { valid: true };
  } catch (err: any) {
    return { valid: false, error: err?.message || "Invalid inline script syntax" };
  }
}

function buildMultimodalContents(prompt: string, imageDataUrls?: string[]): any {
  const inlineParts: any[] = [];
  for (const dataUrl of imageDataUrls || []) {
    if (!dataUrl || !dataUrl.startsWith("data:")) continue;
    const match = dataUrl.match(/^data:([^;,]+)(?:;[^,]*)?,(.+)$/s);
    if (!match) continue;
    const mimeType = match[1].toLowerCase().replace("image/jpg", "image/jpeg");
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(mimeType)) continue;
    const b64 = match[2].replace(/\s+/g, "");
    if (!b64 || b64.length > 6_000_000) continue;
    inlineParts.push({ inlineData: { data: b64, mimeType } });
  }
  if (inlineParts.length > 0) {
    return [{ role: "user", parts: [...inlineParts, { text: prompt }] }];
  }
  return prompt;
}

/**
 * Generates raw code using the exact same model pipeline as Chatbot (/api/chat):
 * - Primary engine: GEMINI_TEXT_MODELS ("gemini-4-hydrogen", "gemini-3.5-flash-lite")
 * - ThinkingLevel.MEDIUM (or HIGH for MyGen 2.0 Terra)
 * - maxOutputTokens: 65536
 * - Auto-continuation on MAX_TOKENS AND unclosed </script> / </html>
 * - Zero silent generic dashboard fallback — throws actionable error if no AI is available.
 */
export async function generateUnifiedCode(params: {
  model: ModelId;
  system: string;
  userPrompt: string;
  imageDataUrls?: string[];
  timeoutMs?: number;
  thinkingLevel?: "LOW" | "MEDIUM" | "HIGH";
  maxOutputTokens?: number;
  onChunk?: (accumulated: string) => void;
}): Promise<string> {
  const {
    model,
    system,
    userPrompt,
    imageDataUrls,
    timeoutMs = 75000,
    thinkingLevel,
    maxOutputTokens = 65536,
    onChunk,
  } = params;

  // Use LOW thinking by default on code stages: ThinkingLevel.MEDIUM on gemini-4-hydrogen
  // can stall 120-240s before emitting a single token, whereas LOW / flash-lite streams in 2-12s.
  const desiredThinking =
    thinkingLevel === "HIGH" || thinkingLevel === "MEDIUM"
      ? ThinkingLevel.MEDIUM
      : ThinkingLevel.LOW;

  let lastErr: unknown = null;
  let quotaHit = false;
  let output = "";

  // If all models were parked in transient slow cooldown (not daily quota), give one fresh recovery pass
  if (isGeminiTextOnCooldown() && process.env.GEMINI_API_KEY) {
    const { clearGeminiTextCooldown } = await import("@/lib/ai-providers.server");
    clearGeminiTextCooldown();
  }

  const ai = await getGeminiClient();
  if (ai) {
    const contentsPayload = buildMultimodalContents(userPrompt, imageDataUrls);

    for (const modelName of GEMINI_TEXT_MODELS) {
      if (isGeminiModelOnCooldown(modelName)) {
        quotaHit = true;
        continue;
      }

      for (let attempt = 0; attempt < 2; attempt++) {
        let accumulated = "";
        let lastFinishReason = "";
        let firstChunkTimer: ReturnType<typeof setTimeout> | null = null;
        let totalTimer: ReturnType<typeof setTimeout> | null = null;

        try {
          const perModelBudgetMs = modelName.startsWith("gemini-4")
            ? Math.min(timeoutMs, 50000)
            : timeoutMs;
          const firstTokenBudgetMs = modelName.startsWith("gemini-4")
            ? Math.min(20000, perModelBudgetMs - 1000)
            : Math.min(24000, perModelBudgetMs - 1000);

          const streamPromise = (async () => {
            const stream = await ai.models.generateContentStream({
              model: modelName,
              contents: contentsPayload,
              config: {
                systemInstruction: system,
                maxOutputTokens,
                ...(modelName.startsWith("gemini-4")
                  ? { thinkingConfig: { thinkingLevel: desiredThinking } }
                  : {}),
              },
            });

            for await (const chunk of stream) {
              const piece = extractTextFromGeminiResult(chunk);
              const fr = (chunk as any)?.candidates?.[0]?.finishReason;
              if (fr) lastFinishReason = String(fr);
              if (piece) {
                accumulated += piece;
                if (firstChunkTimer) {
                  clearTimeout(firstChunkTimer);
                  firstChunkTimer = null;
                }
                if (onChunk) {
                  try {
                    onChunk(accumulated);
                  } catch {
                    /* ignore observer callback errors */
                  }
                }
              }
            }
            return accumulated;
          })();

          const watchdogPromise = new Promise<never>((_, reject) => {
            firstChunkTimer = setTimeout(() => {
              if (!accumulated.trim()) {
                reject(new Error(`UnifiedCode(${modelName}) first-token timed out after ${firstTokenBudgetMs}ms`));
              }
            }, firstTokenBudgetMs);

            totalTimer = setTimeout(() => {
              reject(new Error(`UnifiedCode(${modelName}) timed out after ${perModelBudgetMs}ms`));
            }, perModelBudgetMs);
          });

          let text = "";
          try {
            text = stripThinkingAndFences(await Promise.race([streamPromise, watchdogPromise]));
          } catch (raceErr) {
            // Preserve valid substantial streamed draft if stream timed out near completion
            if (accumulated.trim().length > 600) {
              text = stripThinkingAndFences(accumulated);
            } else {
              throw raceErr;
            }
          } finally {
            if (firstChunkTimer) clearTimeout(firstChunkTimer);
            if (totalTimer) clearTimeout(totalTimer);
          }

          if (text && lastFinishReason === "MAX_TOKENS") {
            try {
              const contRes = await raceWithTimeout(
                ai.models.generateContent({
                  model: modelName,
                  contents: `Your previous code output hit the token limit. Continue SEAMLESSLY starting from the EXACT next character after the tail below (no repetition, finish all functions, close </script>, </body>, </html>, and close any open markdown fences):\n\n${text.slice(-3800)}`,
                  config: {
                    systemInstruction: system,
                    maxOutputTokens: 65536,
                    ...(modelName.startsWith("gemini-4")
                      ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                      : {}),
                  },
                }),
                45000,
                `UnifiedCodeCont(${modelName})`,
              );
              const contText = stripThinkingAndFences(extractTextFromGeminiResult(contRes));
              if (contText) {
                text = `${text}${contText.replace(/^```[a-zA-Z0-9_-]*\s*\n/, "")}`;
              }
            } catch {
              // preserve primary text cleanly
            }
          }

          // Second guard specifically for truncated HTML documents missing </script> or </html>
          if (text) {
            const hasOpenHtml = /<!doctype\s+html|<html[\s>]/i.test(text);
            const missingHtmlClose = hasOpenHtml && !/<\/html>/i.test(text);
            const openScripts = (text.match(/<script[\s>]/gi) || []).length;
            const closeScripts = (text.match(/<\/script>/gi) || []).length;
            if (missingHtmlClose || openScripts > closeScripts) {
              try {
                const closeRes = await raceWithTimeout(
                  ai.models.generateContent({
                    model: modelName,
                    contents: `Your previous HTML code was cut off before closing </script> or </html>. Continue SEAMLESSLY from the EXACT end below without repeating earlier lines, finishing all remaining code, closing </script>, </body>, </html>, and any open \`\`\` fence:\n\n${text.slice(-4500)}`,
                    config: {
                      systemInstruction: system,
                      maxOutputTokens: 65536,
                      ...(modelName.startsWith("gemini-4")
                        ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                        : {}),
                    },
                  }),
                  45000,
                  `UnifiedHtmlClose(${modelName})`,
                );
                const closeText = stripThinkingAndFences(extractTextFromGeminiResult(closeRes));
                if (closeText) {
                  const candidate = `${text}${closeText.replace(/^```[a-zA-Z0-9_-]*\s*\n/, "")}`;
                  if (/<\/html>/i.test(candidate) || closeText.includes("</script>")) {
                    text = candidate;
                  }
                }
              } catch {
                // keep accumulated draft
              }
            }
          }

          if (text && text.length > 20) {
            output = sanitizeBranding(text);
            break;
          }
          break;
        } catch (err: any) {
          if (firstChunkTimer) clearTimeout(firstChunkTimer);
          if (totalTimer) clearTimeout(totalTimer);
          lastErr = err;
          if (isGeminiQuotaOrRateLimitError(err)) {
            quotaHit = true;
            markGeminiModelQuotaHit(modelName, err);
            break;
          }
          if (isGeminiModelNotFoundError(err)) {
            markGeminiModelSlowCooldown(modelName, 60_000);
            break;
          }
          if (String(err?.message || "").includes("timed out")) {
            // Do not stall again on the same slow model; immediately fail over to the next model
            markGeminiModelSlowCooldown(modelName, 90_000);
            break;
          }
          if (attempt === 0 && isGeminiTransientError(err)) {
            await new Promise((r) => setTimeout(r, 400 + Math.random() * 250));
            continue;
          }
          if (isGeminiTransientError(err)) {
            markGeminiModelSlowCooldown(modelName, 60_000);
          }
          break;
        }
      }
      if (output) break;
    }
  }

  if (!output && hasExternalTextProviderConfigured()) {
    const fallback = await askModel(model, system, userPrompt, {
      allowTemplateFallback: false,
      thinkingLevel: "LOW",
      maxOutputTokens,
      timeoutMs: Math.min(timeoutMs, 60000),
    });
    if (fallback && fallback.trim()) {
      output = sanitizeBranding(fallback.trim());
    }
  }

  if (!output) {
    const hasAi = Boolean(process.env.GEMINI_API_KEY?.trim() || hasExternalTextProviderConfigured());
    if (!hasAi) {
      throw new Error(getMissingAiConfigurationMessage());
    }
    if (quotaHit || isGeminiTextOnCooldown()) {
      throw new Error(formatGeminiQuotaErrorMessage(lastErr));
    }
    throw new Error(
      (lastErr as any)?.message ||
        "MyGen coding engine could not complete this build right now. Please try again.",
    );
  }

  return output;
}

/**
 * Generates a complete, self-contained, verified interactive HTML application, game,
 * or 3D animation using the exact Chatbot coding architecture + automatic JS/ESM repair.
 */
export async function generateSelfContainedAppHtml(params: {
  idea: string;
  appName: string;
  model: ModelId;
  targetPlatform?: "app" | "web";
  spec?: string;
  visionUiBlueprint?: string;
  internetContext?: string;
  githubContext?: string;
  folderContext?: string;
  attachedImages?: string[];
  existingPreviewHtml?: string;
  isEditingExisting?: boolean;
  onChunk?: (partialCode: string) => void;
}): Promise<{ html: string; modeLabel: string }> {
  const {
    idea,
    appName,
    model,
    targetPlatform,
    spec,
    visionUiBlueprint,
    internetContext: providedInternetContext,
    githubContext,
    folderContext,
    attachedImages,
    existingPreviewHtml,
    isEditingExisting,
    onChunk,
  } = params;

  let internetContext = providedInternetContext || "";
  if (
    !internetContext &&
    /\b(image|photo|picture|gallery|store|shop|ecommerce|product|catalog|restaurant|menu|food|recipe|travel|hotel|car|bike|real\s*estate|property|movie|music|fashion|fitness|animal|pet|nature|portfolio|avatar|internet|online)\b/i.test(
      idea,
    )
  ) {
    try {
      const cleanQ = idea.replace(/^(build|create|make|design|develop)\s+(a|an|the)?\s*/i, "").slice(0, 75);
      const [imgs, facts] = await Promise.all([
        searchInternetImages(cleanQ || appName, 5).catch(() => []),
        fetchInternetWebContext(cleanQ || appName).catch(() => ""),
      ]);
      const pieces: string[] = [];
      if (imgs.length > 0) {
        pieces.push(
          `VERIFIED LIVE INTERNET IMAGE URLS (USE THESE REAL HTTPS <img src="..."> URLS DIRECTLY):\n${imgs
            .map((im, idx) => `  ${idx + 1}. "${im.title}" -> ${im.url}`)
            .join("\n")}`,
        );
      }
      if (facts) pieces.push(`LIVE INTERNET WEB CONTEXT:\n${facts}`);
      internetContext = pieces.join("\n\n");
    } catch {
      internetContext = "";
    }
  }

  const is3D = detect3DOrAnimationPrompt(idea);
  const isGame = detectGameOrGraphicsPrompt(idea);
  const mode: "write" | "edit" = isEditingExisting && existingPreviewHtml?.trim() ? "edit" : "write";

  const cleanedExistingHtml = existingPreviewHtml
    ? existingPreviewHtml.replace(/<script\s+id=["']myaipro-uploaded-assets["'][^>]*>[\s\S]*?<\/script>\s*/gi, "")
    : "";
  const compactExistingHtml =
    cleanedExistingHtml.length <= 150000
      ? cleanedExistingHtml
      : `${cleanedExistingHtml.slice(0, 95000)}\n<!-- [Middle section omitted for length] -->\n${cleanedExistingHtml.slice(-45000)}`;

  const priorCodeState: CodebaseState | undefined =
    mode === "edit" && compactExistingHtml
      ? {
          hasExistingCode: true,
          language: "html",
          latestCode: compactExistingHtml,
          lineCount: compactExistingHtml.split("\n").length,
          charCount: compactExistingHtml.length,
          detectedSymbols: [],
          detectedFiles: ["index.html"],
          priorRequirements: [],
        }
      : undefined;

  const system = buildCodingSystemPrompt({
    mode,
    isGame,
    is3DAnimation: is3D,
    targetPlatform,
    priorCodeState,
    clarificationsContext: spec,
    wantsDeepScale: true,
  });

  const extraContext = [
    visionUiBlueprint ? `ATTACHED UI SCREENSHOT SPEC (REPLICATE ACCURATELY):\n${visionUiBlueprint}` : "",
    internetContext ? `INTERNET DATA & VERIFIED IMAGES:\n${internetContext}` : "",
    githubContext ? `GITHUB REPOSITORY CODE CONTEXT (PRESERVE & INTEGRATE):\n${githubContext.slice(0, 14000)}` : "",
    folderContext ? `LOCAL FOLDER CONTEXT:\n${folderContext.slice(0, 8000)}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const craftTypeDirective = is3D
    ? `Deliver ONE complete, cinema-grade interactive 3D WebGL / Three.js scene & animation inside a single \`\`\`html\`\`\` document (<!DOCTYPE html> to </html>). Include an importmap for three@0.160.0 + three/addons/, RoomEnvironment PMREM lighting, articulated multi-part 3D models, smooth clamped delta-time animation, and a sleek collapsible bottom glass HUD with Play/Pause, Speed, Camera Presets, and Mode toggles.`
    : isGame
      ? `Deliver ONE complete, immediately playable, deeply crafted 2D/3D game inside a single \`\`\`html\`\`\` document (<!DOCTYPE html> to </html>). Include a crisp start overlay, pause/restart modal, procedural graphics/textures or articulated Three.js rigs, Web Audio synth SFX (with mute toggle), keyboard + mobile touch controls, and localStorage high-score persistence.`
      : `Deliver ONE complete, bespoke, deeply interactive application inside a single \`\`\`html\`\`\` document (<!DOCTYPE html> to </html>) using Tailwind CSS CDN (<script src="https://cdn.tailwindcss.com"></script>). Every button, search, filter, form, modal, chart/visual, tab, and state mutation must genuinely work with realistic domain seed data (never generic admin filler) and try/catch localStorage persistence.`;

  const userPrompt =
    mode === "edit" && compactExistingHtml
      ? `EXISTING APPLICATION HTML ("${appName}"):\n\`\`\`html\n${compactExistingHtml}\n\`\`\`\n\nUSER EDIT REQUEST:\n${idea}${spec ? `\n\nScoping Notes:\n${spec}` : ""}${extraContext ? `\n\n${extraContext}` : ""}\n\nIntegrate the requested changes cleanly into "${appName}" without breaking existing working controls. Return either surgical SEARCH/REPLACE patches or ONE complete updated \`\`\`html\`\`\` document (<!DOCTYPE html> to </html>).`
      : `APPLICATION TITLE: "${appName}"\nUSER REQUEST:\n${idea}${spec ? `\n\nUSER CHOICES & REQUIREMENTS:\n${spec}` : ""}${extraContext ? `\n\n${extraContext}` : ""}\n\n${craftTypeDirective}\nOutput ONLY the complete <!DOCTYPE html> ... </html> inside a \`\`\`html block.`;

  let rawResponse = await generateUnifiedCode({
    model,
    system,
    userPrompt,
    imageDataUrls: attachedImages,
    timeoutMs: 75000,
    thinkingLevel: "LOW",
    maxOutputTokens: 65536,
    onChunk,
  });

  if (mode === "edit" && compactExistingHtml) {
    const patched = applyIncrementalPatches(compactExistingHtml, "html", rawResponse);
    if (patched.usedPatches) {
      rawResponse = patched.mergedResponse;
    }
  }

  let html = extractHtmlDocument(rawResponse);
  if (!html || (!/<html/i.test(html) && !/<!doctype/i.test(html) && !/<body/i.test(html))) {
    const retryRaw = await generateUnifiedCode({
      model,
      system: `Return ONLY ONE complete, valid HTML5 document starting with <!DOCTYPE html> and ending with </html>.`,
      userPrompt: `Build "${appName}" cleanly for this request:\n${idea}\n${extraContext}`,
      imageDataUrls: attachedImages,
      timeoutMs: 65000,
      thinkingLevel: "LOW",
      maxOutputTokens: 65536,
      onChunk,
    });
    html = extractHtmlDocument(retryRaw);
  }
  if (!html || (!/<html/i.test(html) && !/<!doctype/i.test(html) && !/<body/i.test(html))) {
    throw new Error("Generated build output was not valid HTML. Please retry the build.");
  }

  // Ensure Tailwind CSS is loaded if missing (skip if pure full-screen Three.js doesn't need it, though safe to inject if utility classes used)
  if (!html.includes("cdn.tailwindcss.com") && /<head[^>]*>/i.test(html) && /class=["'][^"']*(?:flex|grid|bg-|text-|p-|px-|py-)/i.test(html)) {
    html = html.replace(/<head[^>]*>/i, (m) => `${m}\n  <script src="https://cdn.tailwindcss.com"></script>`);
  }

  // Validate inline JS + ESM <script type="module"> syntax; run up to 2 AI auto-repair passes immediately if broken
  for (let fixPass = 0; fixPass < 2; fixPass++) {
    const validation = await validateHtmlDocumentScripts(html);
    if (validation.valid) break;
    try {
      const repairRaw = await generateUnifiedCode({
        model,
        system: `You are a Principal Debugger fixing a JavaScript syntax or unclosed tag error in a single-file HTML application. Fix the exact bug without deleting features and return ONLY the complete valid <!DOCTYPE html>...</html> document.`,
        userPrompt: `Validation Error:\n${validation.error}\n\nBroken HTML Draft:\n${html.slice(0, 75000)}\n\nReturn the complete fixed <!DOCTYPE html>...</html> document:`,
        timeoutMs: 60000,
        thinkingLevel: "LOW",
        maxOutputTokens: 65536,
      });
      const repairedHtml = extractHtmlDocument(repairRaw);
      if (repairedHtml && repairedHtml.length > 100) {
        html = repairedHtml;
      } else {
        break;
      }
    } catch {
      break;
    }
  }

  const modeLabel = is3D
    ? "3D Animation & WebGL Studio"
    : isGame
      ? "Interactive Game Engine"
      : "Full Web/App Experience";

  return { html, modeLabel };
}
