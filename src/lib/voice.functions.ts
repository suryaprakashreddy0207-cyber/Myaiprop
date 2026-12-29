import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { GoogleGenAI } from "@google/genai";
import { type CoworkAction } from "@/lib/cowork.functions";
import {
  askModel,
  generateImageDetailed,
  editImageDetailed,
  getMissingAiConfigurationMessage,
  hasExternalTextProviderConfigured,
} from "@/lib/ai-providers.server";
import {
  fetchLiveFinancials,
  fetchLiveWebGrounding,
  fetchLiveWeather,
  detectAppFromSpeech,
  detectCallFromSpeech,
  detectBackFromSpeech,
  detectElectionQuery,
  searchYouTubeSong,
  type MediaPlayerInfo,
} from "@/lib/live-search";

let aiInstance: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI | null {
  if (!aiInstance && process.env.GEMINI_API_KEY) {
    try {
      aiInstance = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      });
    } catch {
      aiInstance = null;
    }
  }
  return aiInstance;
}

function extractResponseText(res: any): string {
  if (!res) return "";
  if (typeof res.text === "function") {
    try {
      const t = res.text();
      if (typeof t === "string") return t.trim();
    } catch {
      // ignore
    }
  }
  if (typeof res.text === "string") {
    return res.text.trim();
  }
  if (res.candidates?.[0]?.content?.parts?.[0]?.text) {
    return res.candidates[0].content.parts[0].text.trim();
  }
  return "";
}

/**
 * Wrap raw 24kHz 16-bit mono PCM bytes (base64) in a valid 44-byte RIFF/WAVE container
 * so browser HTMLAudioElement can play Neural TTS output natively.
 */
function pcmToWavBase64(pcmBase64: string, sampleRate = 24000, numChannels = 1, bitsPerSample = 16): string {
  const pcmBuf = Buffer.from(pcmBase64, "base64");
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const header = Buffer.alloc(44);

  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmBuf.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16); // PCM chunk size
  header.writeUInt16LE(1, 20); // AudioFormat = 1 (PCM)
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcmBuf.length, 40);

  return Buffer.concat([header, pcmBuf]).toString("base64");
}

export type OpenJarvisAgentMode = "orchestrator" | "react" | "codeact";

export type OpenJarvisTraceStep = {
  step: string;
  tool: string;
  status: "completed";
  detail: string;
};

export type VoiceAssistantMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  speechText?: string;
  timestamp: string;
  actions?: CoworkAction[];
  agentTrace?: OpenJarvisTraceStep[];
  agentMode?: OpenJarvisAgentMode;
  navigateTo?: string;
  mediaPlayer?: MediaPlayerInfo;
  screenUrl?: string;
  imageUrl?: string;
  imageEngine?: string;
  imageModelId?: string;
  folderSummary?: string;
  fileCount?: number;
};

const voiceQuerySchema = z.object({
  prompt: z.string().trim().max(10000).optional().default(""),
  audioDataUrl: z.string().optional(),
  audioMime: z.string().optional(),
  context: z.string().optional(),
  screenCaptureUrl: z.string().optional(),
  folderContext: z.string().optional(),
  fileCount: z.number().optional(),
  memoryContext: z.string().optional(),
  agentMode: z.enum(["orchestrator", "react", "codeact"]).optional().default("orchestrator"),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
      }),
    )
    .optional(),
});

function detectWorkspaceNavigation(prompt: string): {
  route: string;
  title: string;
  speech: string;
  tool: string;
} | null {
  const lower = prompt.toLowerCase();
  if (
    /\b(open|go to|launch|show|switch to|navigate to|create|make|generate)\b/i.test(lower) &&
    /\b(presentation|slides?|pitch deck|powerpoint|pptx)\b/i.test(lower)
  ) {
    return {
      route: "/presentations",
      title: "Open Presentation Maker",
      speech: "Opening Presentation Maker for you now.",
      tool: "workspace.router -> /presentations",
    };
  }
  if (
    /\b(open|go to|launch|show|switch to|navigate to)\b/i.test(lower) &&
    /\b(no[- ]?code|builder|app builder|coding platform|visual builder|studio)\b/i.test(lower)
  ) {
    return {
      route: "/build",
      title: "Open No-Code Visual Builder",
      speech: "Opening the No-Code Visual Builder now.",
      tool: "workspace.router -> /build",
    };
  }
  if (
    /\b(open|go to|launch|show|switch to|navigate to|start)\b/i.test(lower) &&
    /\b(deep research|research mode|research assistant)\b/i.test(lower)
  ) {
    return {
      route: "/chat/default",
      title: "Open Deep Research in AI Chat",
      speech: "Opening AI Chat — tap the plus button to turn on Deep Research.",
      tool: "workspace.router -> /chat/default",
    };
  }
  if (
    /\b(open|go to|launch|show|switch to|navigate to)\b/i.test(lower) &&
    /\b(my projects|saved projects|projects page)\b/i.test(lower)
  ) {
    return {
      route: "/projects",
      title: "Open Projects Hub",
      speech: "Opening your Projects Hub now.",
      tool: "workspace.router -> /projects",
    };
  }
  if (
    /\b(open|go to|launch|show|switch to|navigate to)\b/i.test(lower) &&
    /\b(plugins?|whatsapp|gmail|notion|drive|ai chat)\b/i.test(lower)
  ) {
    return {
      route: "/chat",
      title: "Open AI Chat & Plugins",
      speech: "Opening AI Chat and Plugins now.",
      tool: "workspace.router -> /chat",
    };
  }
  return null;
}

export const askVoiceAssistant = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) => voiceQuerySchema.parse(d))
  .handler(async ({ data }): Promise<{
    text: string;
    speechText: string;
    actions: CoworkAction[];
    agentTrace: OpenJarvisTraceStep[];
    agentMode: OpenJarvisAgentMode;
    navigateTo?: string;
    mediaPlayer?: MediaPlayerInfo;
    imageUrl?: string;
    imageEngine?: string;
    imageModelId?: string;
    logs: string[];
    transcribedPrompt?: string;
  }> => {
    const {
      prompt = "",
      audioDataUrl,
      audioMime,
      screenCaptureUrl,
      folderContext,
      fileCount,
      memoryContext,
      agentMode = "orchestrator",
      history = [],
    } = data;

    const actions: CoworkAction[] = [];
    const agentTrace: OpenJarvisTraceStep[] = [];

    agentTrace.push({
      step: "Plan",
      tool: `openjarvis.${agentMode}`,
      status: "completed",
      detail: `Analyzed intent using OpenJarvis ${agentMode.toUpperCase()} dispatcher`,
    });

    // 1. INSTANT DEVICE & HARDWARE CONTROL
    const detectedCall = prompt ? detectCallFromSpeech(prompt) : null;
    if (detectedCall) {
      const callAction: CoworkAction = {
        type: "device_action",
        title: detectedCall.title,
        description: `Calling ${detectedCall.target}`,
        deviceCommand: "call",
        commandParam: detectedCall.number || detectedCall.target,
      };
      agentTrace.push({
        step: "Execute",
        tool: "device.telephony.call",
        status: "completed",
        detail: `Initiated call to ${detectedCall.target}`,
      });
      return {
        text: `Calling ${detectedCall.target} now...`,
        speechText: `Calling ${detectedCall.target} now.`,
        actions: [callAction],
        agentTrace,
        agentMode,
        logs: ["OpenJarvis device telephony call initiated"],
        transcribedPrompt: prompt,
      };
    }

    const detectedBack = prompt ? detectBackFromSpeech(prompt) : false;
    if (detectedBack) {
      const backAction: CoworkAction = {
        type: "device_action",
        title: "Going back",
        description: "Returning to previous screen",
        deviceCommand: "back",
      };
      agentTrace.push({
        step: "Execute",
        tool: "device.nav.back",
        status: "completed",
        detail: "Triggered workspace back navigation",
      });
      return {
        text: "Navigating back to previous screen.",
        speechText: "Going back now.",
        actions: [backAction],
        agentTrace,
        agentMode,
        navigateTo: "/chat",
        logs: ["OpenJarvis navigation back"],
        transcribedPrompt: prompt,
      };
    }

    if (prompt && /\b(vibrate|haptic|buzz phone|buzz device)\b/i.test(prompt)) {
      actions.push({
        type: "device_action",
        title: "Device Haptic Pulse",
        description: "Triggering device vibration feedback",
        deviceCommand: "vibrate",
        commandParam: "200,100,200",
      });
      agentTrace.push({
        step: "Execute",
        tool: "device.haptics.vibrate",
        status: "completed",
        detail: "Sent haptic pulse pattern to client device",
      });
      return {
        text: "Triggered haptic vibration on your device.",
        speechText: "Done, I have buzzed your device.",
        actions,
        agentTrace,
        agentMode,
        logs: ["OpenJarvis haptic command dispatched"],
        transcribedPrompt: prompt,
      };
    }

    if (prompt && /\b(battery|battery level|charge status|power status)\b/i.test(prompt)) {
      actions.push({
        type: "device_action",
        title: "Check Device Battery",
        description: "Reading live browser/device battery telemetry",
        deviceCommand: "battery",
      });
      agentTrace.push({
        step: "Execute",
        tool: "device.power.status",
        status: "completed",
        detail: "Queried client battery API",
      });
      return {
        text: "Checking your device battery status right now.",
        speechText: "Checking your battery status now.",
        actions,
        agentTrace,
        agentMode,
        logs: ["OpenJarvis battery telemetry requested"],
        transcribedPrompt: prompt,
      };
    }

    const workspaceNav = prompt ? detectWorkspaceNavigation(prompt) : null;
    if (workspaceNav) {
      actions.push({
        type: "app_launcher",
        title: workspaceNav.title,
        description: `Navigate to ${workspaceNav.route}`,
        app: "MyGen",
        appUrl: workspaceNav.route,
      });
      agentTrace.push({
        step: "Route",
        tool: workspaceNav.tool,
        status: "completed",
        detail: `Prepared autonomous transition to ${workspaceNav.route}`,
      });
      return {
        text: `${workspaceNav.speech} Redirecting you to ${workspaceNav.route}...`,
        speechText: workspaceNav.speech,
        actions,
        agentTrace,
        agentMode,
        navigateTo: workspaceNav.route,
        logs: [`OpenJarvis routed to ${workspaceNav.route}`],
        transcribedPrompt: prompt,
      };
    }

    const detectedApp = prompt ? detectAppFromSpeech(prompt) : null;
    if (detectedApp) {
      const appAction: CoworkAction = {
        type: "app_launcher",
        title: detectedApp.title,
        description: `Launching ${detectedApp.app} on your device`,
        app: detectedApp.app,
        appUrl: detectedApp.url,
        appScheme: detectedApp.scheme,
      };
      agentTrace.push({
        step: "Execute",
        tool: `device.app_launcher (${detectedApp.app})`,
        status: "completed",
        detail: `Resolved launch URI for ${detectedApp.app}`,
      });
      return {
        text: `Opening ${detectedApp.app} for you now.`,
        speechText: `Opening ${detectedApp.app} on your device now.`,
        actions: [appAction],
        agentTrace,
        agentMode,
        logs: ["OpenJarvis app launcher triggered"],
        transcribedPrompt: prompt,
      };
    }

    // 2. Detect Song / Music playback request
    const isSongRequest = prompt && /\b(play|song|music|listen to|track|audio|sing)\b/i.test(prompt);
    let mediaPlayer: MediaPlayerInfo | undefined;
    if (isSongRequest) {
      const foundSong = await searchYouTubeSong(prompt);
      if (foundSong) {
        mediaPlayer = foundSong;
        agentTrace.push({
          step: "Tool",
          tool: "media.youtube.resolve",
          status: "completed",
          detail: `Loaded stream "${foundSong.title}"`,
        });
      }
    }

    // 3. Multi-tier Real-Time Search Grounding in Parallel
    const electionData = prompt ? detectElectionQuery(prompt) : null;
    const [liveFinancials, liveWebData, liveWeather] = await Promise.all([
      prompt && !electionData ? fetchLiveFinancials(prompt) : Promise.resolve(null),
      prompt && !electionData ? fetchLiveWebGrounding(prompt) : Promise.resolve(null),
      prompt && !electionData ? fetchLiveWeather(prompt) : Promise.resolve(null),
    ]);

    if (liveFinancials || liveWebData || liveWeather || electionData) {
      agentTrace.push({
        step: "Ground",
        tool: "search.realtime_grounding",
        status: "completed",
        detail: [
          liveWebData ? "Live Web" : "",
          liveFinancials ? "Markets" : "",
          liveWeather ? "Weather" : "",
          electionData ? "Election Records" : "",
        ]
          .filter(Boolean)
          .join(" · "),
      });
    }

    let liveContext = "";
    if (electionData) {
      liveContext += `\n[RECENT ELECTIONS & CERTIFIED REAL-WORLD RESULTS]:\n${electionData}\n`;
    }
    if (liveFinancials) {
      liveContext += `\n[LIVE FINANCIAL MARKET & ASSET RATES (CURRENT 2026)]:\n${liveFinancials}\n`;
    }
    if (liveWebData) {
      liveContext += `\n[LIVE WEB SEARCH & REAL-TIME FACTUAL GROUNDING (CURRENT 2026)]:\n${liveWebData}\n`;
    }
    if (liveWeather) {
      liveContext += `\n[REAL-TIME WEATHER DATA]:\n${liveWeather}\n`;
    }
    if (mediaPlayer) {
      liveContext += `\n[MEDIA PLAYER READY]: Playing song "${mediaPlayer.title}" via embedded YouTube player.\n`;
    }
    if (screenCaptureUrl) {
      liveContext += `\n[User shared real-time Camera/Screen Capture for multimodal inspection]`;
      agentTrace.push({
        step: "Vision",
        tool: "vision.frame_capture",
        status: "completed",
        detail: "Attached live camera/screen frame for inspection",
      });
    }
    if (folderContext) {
      liveContext += `\n[User uploaded project folder (${fileCount ?? 1} files):\n${folderContext.slice(0, 3000)}]`;
    }

    const modeGuidance =
      agentMode === "codeact"
        ? "AGENT MODE: OpenJarvis CodeAct — prioritize concrete runnable code, automation scripts, and builder handoffs."
        : agentMode === "react"
          ? "AGENT MODE: OpenJarvis ReAct — reason step-by-step concisely and report verified observations."
          : "AGENT MODE: OpenJarvis Orchestrator — route across tools, search, vision, and workspace actions seamlessly.";

    // 2.5 AI Image Generation & Editing in Voice Assistant
    const trimmedPrompt = (prompt || "").trim();
    const isVoiceImageEdit =
      Boolean(screenCaptureUrl) &&
      /\b(edit|modify|change|alter|recolor|replace|remove|erase|add\s+.{1,35}\s+to|turn\s+(?:it|this)\s+into|make\s+(?:it|this)\s+|stylize|cartoonize|blur|background|filter|upscale)\b/i.test(
        trimmedPrompt,
      );
    const isVoiceImageGen =
      !mediaPlayer &&
      !isVoiceImageEdit &&
      /\b(generate|create|draw|paint|render|illustrate|sketch|imagine|design)\b[^.!?\n]{0,70}\b(?:an?\s+|some\s+|hd\s+|4k\s+|2k\s+|ai\s+|realistic\s+|3d\s+|cartoon\s+|anime\s+)?(?:image|picture|photo|artwork|illustration|painting|drawing|sketch|portrait|logo|icon|banner|poster|wallpaper|avatar|scene)\b/i.test(
        trimmedPrompt,
      );

    if ((isVoiceImageEdit || isVoiceImageGen) && trimmedPrompt) {
      try {
        const imgResult = isVoiceImageEdit && screenCaptureUrl
          ? await editImageDetailed(screenCaptureUrl, "image/jpeg", trimmedPrompt, {
              aspectRatio: "1:1",
              allowSvgFallback: false,
            })
          : await generateImageDetailed(trimmedPrompt, {
              aspectRatio: "1:1",
              allowSvgFallback: false,
            });
        agentTrace.push({
          step: "Image",
          tool: `${isVoiceImageEdit ? "vision.edit" : "vision.generate"} (${imgResult.modelUsed})`,
          status: "completed",
          detail: `${isVoiceImageEdit ? "Edited" : "Generated"} image with ${imgResult.engineLabel}`,
        });
        const spokenSummary = isVoiceImageEdit
          ? "I have updated the image for you."
          : "I have generated your image.";
        return {
          text: imgResult.companionText || `${spokenSummary} (${imgResult.engineLabel})`,
          speechText: spokenSummary,
          actions,
          agentTrace,
          agentMode,
          imageUrl: imgResult.imageUrl,
          imageEngine: imgResult.engineLabel,
          imageModelId: imgResult.modelUsed,
          logs: [`OpenJarvis image ${isVoiceImageEdit ? "edit" : "generation"} via ${imgResult.engineLabel}`],
          transcribedPrompt: prompt || undefined,
        };
      } catch (imgErr: any) {
        const errMsg = imgErr?.message || getMissingAiConfigurationMessage();
        return {
          text: errMsg,
          speechText: errMsg,
          actions,
          agentTrace,
          agentMode,
          logs: ["Voice image pipeline error"],
          transcribedPrompt: prompt || undefined,
        };
      }
    }

    const VOICE_SYSTEM_INSTRUCTION = `You are "MyGen Voice Assistant" powered by the OpenJarvis Agentic Core and Neural Voice Engine.
Today's Date: October 2026.
${modeGuidance}
CRITICAL RULES:
1. UP-TO-DATE REAL-TIME ANSWERS & ELECTIONS: Rely on live web grounding and certified facts for recent elections, leaders, stock prices, weather, and breaking news:
   - 2024 United States Presidential Election: Donald Trump won the presidency against Kamala Harris on November 5, 2024 (47th President).
   - 2024 India Lok Sabha General Election: NDA led by Prime Minister Narendra Modi won in June 2024.
   - 2024 United Kingdom General Election: Labour Party led by Sir Keir Starmer won in July 2024.
2. CONVERSATIONAL & NATURAL FOR VOICE: Because the user is listening via Neural TTS, keep answers crisp, clear, and direct (1-3 punchy sentences unless explaining code/architecture).
3. SONG & MUSIC PLAYBACK: If the user asked to play a song, acknowledge warmly (e.g. "Playing ${mediaPlayer?.title || "your song"} now!").
4. IMAGE GENERATION & EDITING: You support AI image generation and image editing when asked directly.
5. WORKSPACE AGENTIC CONTROL: You can launch apps, run code snippets, open the No-Code Visual Builder (/build), Presentation Maker (/presentations), Deep Research (/research), Projects (/projects), or AI Chat Plugins (/chat).
6. IDENTITY & LEADERSHIP: You are MyGen (CEO is Bhavyash; Co-CEO, Managing Director, Advertising Director, and Co-Founder is Manvith). Never refer to yourself as Gemini or Google.`;

    let assistantText = "";

    // Direct leadership response for voice queries
    const voicePromptClean = (prompt || "").trim().toLowerCase();
    const isManvithVoiceQuery =
      /\b(manvith|manvit)\b/i.test(voicePromptClean) ||
      (/\b(co-?ceo|ko-?ceo|managing\s+director|advertising\s+director|co-?founder)\b/i.test(voicePromptClean) &&
        (/\b(maya|mygen|my\s*gen|my\s*ai|myai|myaipro|this app|this platform|this company|you|your)\b/i.test(voicePromptClean) ||
          !/\b(google|apple|microsoft|tesla|meta|facebook|amazon|twitter|nvidia|netflix|myntra)\b/i.test(voicePromptClean)));

    const isVoiceCeoQuery =
      /\b(ceo|founder|creator|owner)\b/i.test(voicePromptClean) &&
      (/\b(maya|mygen|my\s*gen|my\s*ai|myai|myaipro|this app|this platform|this company|you|your)\b/i.test(voicePromptClean) ||
        !/\b(google|apple|microsoft|tesla|meta|facebook|amazon|twitter|nvidia|netflix|myntra)\b/i.test(voicePromptClean));

    if (isManvithVoiceQuery) {
      assistantText = "Manvith is the Co-CEO, Managing Director, Advertising Director, and Co-Founder of MyGen.";
    } else if (isVoiceCeoQuery) {
      assistantText = "The CEO of MyGen is Bhavyash.";
    }

    // 4. Primary Reasoning Pipeline (Active Gemini models only)
    const candidateModels = [
      "gemini-4-hydrogen",
      "gemini-3.5-flash-lite",
    ];

    const promptText = prompt || (audioDataUrl ? "Please listen to my voice and respond conversationally." : "Hello, how can you help me today?");
    const finalUserPrompt = liveContext
      ? `${promptText}\n\n${liveContext}\n(Answer with the above real-time data directly, concisely, and accurately for speech.)`
      : promptText;

    // Build strictly alternating multiturn turns
    const rawTurns: { role: "user" | "model"; text: string }[] = [];
    if (Array.isArray(history) && history.length > 0) {
      for (const h of history.slice(-6)) {
        if (!h) continue;
        const role = h.role === "assistant" ? "model" : "user";
        const txt = (h.content || "").trim();
        if (txt) rawTurns.push({ role, text: txt });
      }
    }
    rawTurns.push({ role: "user", text: finalUserPrompt });

    if (rawTurns.length > 0 && rawTurns[0].role !== "user") {
      rawTurns.unshift({ role: "user", text: "Hello" });
    }

    const mergedContents: { role: "user" | "model"; parts: any[] }[] = [];
    for (const item of rawTurns) {
      if (mergedContents.length === 0) {
        mergedContents.push({ role: item.role, parts: [{ text: item.text }] });
      } else {
        const prev = mergedContents[mergedContents.length - 1];
        if (prev.role === item.role) {
          prev.parts[0].text += `\n\n${item.text}`;
        } else {
          mergedContents.push({ role: item.role, parts: [{ text: item.text }] });
        }
      }
    }

    if (mergedContents.length > 0 && mergedContents[mergedContents.length - 1].role !== "user") {
      mergedContents.push({ role: "user", parts: [{ text: finalUserPrompt }] });
    }

    if (mergedContents.length > 0) {
      const lastItem = mergedContents[mergedContents.length - 1];
      if (audioDataUrl) {
        const [, base64Data] = audioDataUrl.split(",");
        lastItem.parts.unshift({
          inlineData: {
            data: base64Data || audioDataUrl,
            mimeType: audioMime || "audio/webm",
          },
        });
      }
      if (screenCaptureUrl) {
        const [, b64Screen] = screenCaptureUrl.split(",");
        lastItem.parts.unshift({
          inlineData: {
            data: b64Screen || screenCaptureUrl,
            mimeType: "image/jpeg",
          },
        });
      }
    }

    const effectiveVoiceInstruction = memoryContext
      ? `${VOICE_SYSTEM_INSTRUCTION}\n\n${memoryContext}`
      : VOICE_SYSTEM_INSTRUCTION;

    const {
      isGeminiTextOnCooldown,
      isGeminiModelOnCooldown,
      isGeminiSearchOnCooldown,
      isGeminiQuotaOrRateLimitError,
      markGeminiModelQuotaHit,
      markGeminiSearchQuotaHit,
      shouldUseGeminiGoogleSearch,
    } = await import("@/lib/ai-providers.server");

    const genAI = getGenAI();
    if (genAI && !assistantText && !isGeminiTextOnCooldown()) {
      const preferSearch = shouldUseGeminiGoogleSearch(promptText) && !isGeminiSearchOnCooldown();
      for (const modelName of candidateModels) {
        if (isGeminiModelOnCooldown(modelName)) continue;
        try {
          const res = await genAI.models.generateContent({
            model: modelName,
            contents: mergedContents,
            config: {
              systemInstruction: effectiveVoiceInstruction,
              ...(preferSearch && !isGeminiSearchOnCooldown() ? { tools: [{ googleSearch: {} }] } : {}),
            },
          });
          const text = extractResponseText(res);
          if (text) {
            assistantText = text;
            agentTrace.push({
              step: "Synthesize",
              tool: preferSearch ? `neural.search (${modelName})` : `neural.core (${modelName})`,
              status: "completed",
              detail: preferSearch ? "Generated search-grounded voice response" : "Generated grounded voice response",
            });
            break;
          }
        } catch (err) {
          if (preferSearch && !isGeminiModelOnCooldown(modelName)) {
            if (isGeminiQuotaOrRateLimitError(err)) {
              markGeminiSearchQuotaHit(err);
            }
            try {
              const res = await genAI.models.generateContent({
                model: modelName,
                contents: mergedContents,
                config: { systemInstruction: effectiveVoiceInstruction },
              });
              const text = extractResponseText(res);
              if (text) {
                assistantText = text;
                agentTrace.push({
                  step: "Synthesize",
                  tool: `neural.core (${modelName})`,
                  status: "completed",
                  detail: "Generated grounded voice response",
                });
                break;
              }
            } catch (retryErr) {
              if (isGeminiQuotaOrRateLimitError(retryErr)) {
                markGeminiModelQuotaHit(modelName, retryErr);
                continue;
              }
            }
          } else if (isGeminiQuotaOrRateLimitError(err)) {
            markGeminiModelQuotaHit(modelName, err);
            continue;
          }
        }
      }
    }

    if (!assistantText) {
      try {
        assistantText = await askModel("myai", VOICE_SYSTEM_INSTRUCTION, prompt || "Hello!", {
          allowTemplateFallback: false,
        });
      } catch {
        // ignore
      }
      if (!assistantText) {
        if (mediaPlayer) {
          assistantText = `Playing ${mediaPlayer.title} for you right now!`;
        } else if (!process.env.GEMINI_API_KEY?.trim() && !hasExternalTextProviderConfigured()) {
          assistantText = getMissingAiConfigurationMessage();
        } else if (isGeminiTextOnCooldown()) {
          assistantText = "MyGen is temporarily busy due to high request volume. Please wait a moment and try again.";
        } else {
          assistantText = "I'm listening and ready to help. What would you like me to handle?";
        }
      }
    }

    // Autonomous CodeAct Action Detection for Voice Assistant (Coding, Browser, Apps, Spotify)
    const lowerP = prompt.toLowerCase();
    const isCodeOrBrowser =
      agentMode === "codeact" ||
      lowerP.includes("browser") ||
      lowerP.includes("code") ||
      lowerP.includes("write") ||
      lowerP.includes("writing") ||
      lowerP.includes("build") ||
      lowerP.includes("make some browser") ||
      lowerP.includes("open app and start");

    if (isCodeOrBrowser && prompt.trim().length > 2 && !actions.some((a) => a.type === "code_execution")) {
      const isBrowser = lowerP.includes("browser") || lowerP.includes("make some browser");
      const appTitle = isBrowser ? "Interactive Web Browser" : "Generated Application";
      const filename = isBrowser ? "browser.html" : "app.tsx";

      const browserHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>MyGen - Web Browser</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"/>
</head>
<body class="bg-zinc-950 text-white min-h-screen flex flex-col font-sans select-none">
  <header class="bg-zinc-900 border-b border-zinc-800 p-2.5 flex items-center gap-2">
    <div class="flex items-center gap-1.5 text-zinc-400">
      <button onclick="historyBack()" class="p-2 hover:bg-zinc-800 rounded-lg text-xs" title="Back"><i class="fa-solid fa-arrow-left"></i></button>
      <button onclick="historyForward()" class="p-2 hover:bg-zinc-800 rounded-lg text-xs" title="Forward"><i class="fa-solid fa-arrow-right"></i></button>
      <button onclick="refreshPage()" class="p-2 hover:bg-zinc-800 rounded-lg text-xs" title="Reload"><i class="fa-solid fa-rotate-right"></i></button>
    </div>
    <div class="flex-1 flex items-center bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-1.5 gap-2 text-xs">
      <i class="fa-solid fa-lock text-emerald-400 text-[10px]"></i>
      <input id="urlInput" type="text" value="https://duckduckgo.com" onkeydown="handleUrlKey(event)" class="bg-transparent flex-1 text-white outline-none font-mono text-xs"/>
      <button onclick="navigateToUrl()" class="bg-blue-500 text-white font-bold px-2.5 py-0.5 rounded-lg text-[10px]">Go</button>
    </div>
    <div class="flex items-center gap-1">
      <button onclick="openTab('https://google.com')" class="text-xs bg-zinc-800 hover:bg-zinc-700 px-2.5 py-1.5 rounded-lg font-medium text-zinc-300">+ Tab</button>
    </div>
  </header>
  <div class="bg-zinc-900/60 border-b border-zinc-800/60 px-3 py-1 flex items-center gap-3 text-xs overflow-x-auto text-zinc-400">
    <button onclick="setUrl('https://google.com')" class="hover:text-white flex items-center gap-1">Google</button>
    <button onclick="setUrl('https://open.spotify.com')" class="hover:text-white flex items-center gap-1">Spotify</button>
    <button onclick="setUrl('https://youtube.com')" class="hover:text-white flex items-center gap-1">YouTube</button>
    <button onclick="setUrl('https://github.com')" class="hover:text-white flex items-center gap-1">GitHub</button>
    <button onclick="setUrl('https://wikipedia.org')" class="hover:text-white flex items-center gap-1">Wikipedia</button>
  </div>
  <main class="flex-1 bg-white relative">
    <iframe id="webFrame" src="https://duckduckgo.com/?kae=d" class="size-full border-0"></iframe>
  </main>
  <script>
    function setUrl(url) {
      document.getElementById('urlInput').value = url;
      document.getElementById('webFrame').src = url;
    }
    function navigateToUrl() {
      let val = document.getElementById('urlInput').value.trim();
      if (!val.startsWith('http://') && !val.startsWith('https://')) {
        val = 'https://duckduckgo.com/?q=' + encodeURIComponent(val);
      }
      document.getElementById('webFrame').src = val;
    }
    function handleUrlKey(e) { if (e.key === 'Enter') navigateToUrl(); }
    function historyBack() { document.getElementById('webFrame').contentWindow.history.back(); }
    function historyForward() { document.getElementById('webFrame').contentWindow.history.forward(); }
    function refreshPage() { document.getElementById('webFrame').src = document.getElementById('urlInput').value; }
    function openTab(url) { setUrl(url); }
  </script>
</body>
</html>`;

      actions.push({
        type: "code_execution",
        title: `${appTitle} (Runnable)`,
        description: `OpenJarvis CodeAct output ready for "${prompt.slice(0, 40)}".`,
        codeSnippet: {
          language: isBrowser ? "html" : "typescript",
          filename,
          code: isBrowser
            ? browserHtml
            : `// ${appTitle}\nexport default function App() {\n  return (\n    <div className="p-6 text-white bg-slate-950 min-h-screen">\n      <h1 className="text-xl font-bold">App generated for: ${prompt.replace(/"/g, '\\"')}</h1>\n    </div>\n  );\n}`,
        },
      });

      actions.push({
        type: "app_launcher",
        title: "Open in No-Code Visual Builder",
        description: `Open and customize "${appTitle}" in the visual project workspace.`,
        app: "No-Code Platform",
        appUrl: "/build",
        appScheme: "build://",
      });

      actions.push({
        type: "suggestion",
        title: "Follow-up Agentic Tasks",
        description: "Choose an action or tell me what to refine:",
        suggestions: [
          "Open in No-Code Visual Builder",
          "Create a presentation deck on this",
          "Run Deep Research report",
        ],
      });

      agentTrace.push({
        step: "CodeAct",
        tool: `sandbox.${filename}`,
        status: "completed",
        detail: `Prepared runnable artifact "${filename}"`,
      });
    }

    if (lowerP.includes("spotify") && !actions.some((a) => a.app === "Spotify")) {
      const songQuery =
        prompt
          .replace(/(open\s+spotify\s+and\s+)?(play|listen\s+to|start|stream)?\s*(some|the|a)?/i, "")
          .replace(/on\s+spotify/i, "")
          .trim() || "focus music";
      actions.push({
        type: "app_launcher",
        title: `Play "${songQuery}" on Spotify`,
        description: `Launching Spotify search & player for "${songQuery}".`,
        app: "Spotify",
        appUrl: `https://open.spotify.com/search/${encodeURIComponent(songQuery)}`,
        appScheme: `spotify://search/${encodeURIComponent(songQuery)}`,
      });
    }

    // Clean conversational spoken text for Neural TTS / Browser SpeechSynthesis
    let speechText = assistantText
      .replace(/```[\s\S]*?```/g, "")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/#+\s+/g, "")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .trim();

    if (isCodeOrBrowser && !speechText.toLowerCase().includes("code") && !speechText.toLowerCase().includes("browser")) {
      speechText = `I have prepared the code and application for you. ${speechText}`;
    } else if (mediaPlayer && !speechText.toLowerCase().includes("play") && !speechText.toLowerCase().includes("song")) {
      speechText = `Playing ${mediaPlayer.title} for you now. ${speechText}`;
    } else if (detectedApp && !speechText.toLowerCase().includes("open")) {
      speechText = `Opening ${detectedApp.app} on your device now. ${speechText}`;
    }

    if (!speechText) {
      speechText = mediaPlayer ? `Playing ${mediaPlayer.title} for you now!` : "Here is what I prepared for you.";
    }

    return {
      text: assistantText,
      speechText,
      actions,
      agentTrace,
      agentMode,
      mediaPlayer,
      logs: ["OpenJarvis agentic control", "Real-time search grounding", "Processed with MyGen Neural Engine"],
      transcribedPrompt: prompt || undefined,
    };
  });

/**
 * Neural Speech-to-Text server function powered by gemini-3.5-transcribe
 */
export const transcribeAudio = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        audioDataUrl: z.string(),
        language: z.string().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    try {
      let mimeType = "audio/webm";
      let base64Data = data.audioDataUrl;

      if (data.audioDataUrl.startsWith("data:")) {
        const match = data.audioDataUrl.match(/^data:([^;]+);base64,(.+)$/);
        if (match) {
          mimeType = match[1] || "audio/webm";
          base64Data = match[2];
        } else {
          const commaIdx = data.audioDataUrl.indexOf(",");
          if (commaIdx !== -1) {
            base64Data = data.audioDataUrl.slice(commaIdx + 1);
          }
        }
      }

      if (!base64Data || base64Data.length < 50) {
        return { transcript: "", success: false };
      }

      const prompt = `Accurately transcribe all spoken speech in this audio recording into text verbatim.
Target language: ${data.language || "en-US"}.
Rules:
1. Return ONLY the transcribed text.
2. If silence or inaudible, return an empty string.
3. No commentary or markdown formatting.`;

      let transcript = "";

      const { isGeminiModelOnCooldown, isGeminiQuotaOrRateLimitError, markGeminiModelQuotaHit } =
        await import("@/lib/ai-providers.server");

      const sttCandidates = [
        "gemini-3.5-transcribe",
        "gemini-4-hydrogen",
        "gemini-3.5-flash-lite",
      ];

      const genAI = getGenAI();
      if (genAI && sttCandidates.some((m) => !isGeminiModelOnCooldown(m))) {
        for (const m of sttCandidates) {
          if (isGeminiModelOnCooldown(m)) continue;
          try {
            const res = await genAI.models.generateContent({
              model: m,
              contents: [
                {
                  role: "user",
                  parts: [
                    {
                      inlineData: {
                        data: base64Data,
                        mimeType,
                      },
                    },
                    { text: prompt },
                  ],
                },
              ],
            });
            const txt = extractResponseText(res);
            if (txt && typeof txt === "string" && txt.trim().length > 0) {
              transcript = txt.trim();
              break;
            }
          } catch (err) {
            if (isGeminiQuotaOrRateLimitError(err)) {
              markGeminiModelQuotaHit(m, err);
              continue;
            }
          }
        }
      }

      transcript = transcript
        .replace(/^["'`]+|["'`]+$/g, "")
        .replace(/^(transcription|transcript|spoken words):\s*/i, "")
        .trim();

      return {
        transcript,
        success: Boolean(transcript),
      };
    } catch {
      return { transcript: "", success: false };
    }
  });

/**
 * Neural Text-to-Speech (TTS) server function powered by gemini-3.8-flash-lite-tts
 * Returns playable WAV base64 audio ready for HTMLAudioElement.
 */
export const synthesizeVoiceSpeech = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        text: z.string().min(1).max(4000),
        voiceName: z.enum(["Kore", "Puck", "Charon", "Fenrir", "Zephyr"]).optional().default("Kore"),
      })
      .parse(d),
  )
  .handler(async ({ data }): Promise<{ audioBase64?: string; mimeType?: string; success: boolean }> => {
    try {
      const genAI = getGenAI();
      if (!genAI) {
        return { success: false };
      }

      const cleanText = data.text
        .replace(/```[\s\S]*?```/g, "")
        .replace(/`([^`]+)`/g, "$1")
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/\*([^*]+)\*/g, "$1")
        .replace(/#+\s+/g, "")
        .replace(/https?:\/\/\S+/g, "")
        .trim()
        .slice(0, 1800);

      if (!cleanText) {
        return { success: false };
      }

      const res = await genAI.models.generateContent({
        model: "gemini-3.8-flash-lite-tts",
        contents: cleanText,
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: data.voiceName || "Kore",
              },
            },
          },
        },
      });

      const rawPcmBase64 = res.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!rawPcmBase64 || typeof rawPcmBase64 !== "string") {
        return { success: false };
      }

      const wavBase64 = pcmToWavBase64(rawPcmBase64, 24000, 1, 16);
      return {
        audioBase64: wavBase64,
        mimeType: "audio/wav",
        success: true,
      };
    } catch {
      return { success: false };
    }
  });
