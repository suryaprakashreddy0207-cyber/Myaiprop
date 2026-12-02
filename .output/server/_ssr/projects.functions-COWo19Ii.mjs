import { t as createServerRpc } from "./createServerRpc-D5qfioa2.mjs";
import { r as createServerFn } from "./server-C6qdhPml.mjs";
import { a as askModel } from "./ai-providers.server-DZeog35Z.mjs";
import { i as enumType, l as stringType, n as arrayType, s as objectType } from "../_libs/zod.mjs";
import { i as fetchLiveWebGrounding, r as fetchLiveFinancials } from "./live-search-DxIyv3fK.mjs";
import { t as GoogleGenAI } from "../_libs/@google/genai.mjs";
// node_modules/.nitro/vite/services/ssr/assets/projects.functions-COWo19Ii.js
var ai = new GoogleGenAI({
	apiKey: process.env.GEMINI_API_KEY,
	httpOptions: { headers: { "User-Agent": "aistudio-build" } }
});
var askProjectSchema = objectType({
	projectId: stringType(),
	projectTitle: stringType(),
	projectInstructions: stringType().optional(),
	sourcesContext: stringType().optional(),
	userMessage: stringType(),
	conversationHistory: arrayType(objectType({
		role: enumType(["user", "assistant"]),
		content: stringType()
	})).optional()
});
var sendProjectChatMessage_createServerFn_handler = createServerRpc({
	id: "483bb4de0b5db2817f8212c251cc9a8f720c34245a4acd3f4c44c63c18f4047c",
	name: "sendProjectChatMessage",
	filename: "src/lib/projects.functions.ts"
}, (opts) => sendProjectChatMessage.__executeServer(opts));
var sendProjectChatMessage = createServerFn({ method: "POST" }).validator((d) => askProjectSchema.parse(d)).handler(sendProjectChatMessage_createServerFn_handler, async ({ data }) => {
	const { projectTitle, projectInstructions, sourcesContext, userMessage, conversationHistory = [] } = data;
	let systemPrompt = `You are My AI, personal intelligence assistant for project "${projectTitle}".
Today's Date: ${(/* @__PURE__ */ new Date()).toLocaleDateString("en-US", {
		month: "long",
		day: "numeric",
		year: "numeric"
	})}.
Powered by the My AI Neural Engine. When asked which model or AI you are using, always state that you are powered by the My AI Neural Engine developed by My AI Pro. Never refer to yourself as Gemini or Google.
You provide clear, accurate, insightful analysis, code writing, and direct answers grounded in live real-world data and connected sources.`;
	if (projectInstructions && projectInstructions.trim()) systemPrompt += `\n\nProject Guidelines & Custom Instructions:\n${projectInstructions.trim()}`;
	if (sourcesContext && sourcesContext.trim()) {
		systemPrompt += `\n\nConnected Project Sources (Google Drive, Google Sheets, Gmail, Files):\n${sourcesContext.trim()}`;
		systemPrompt += `\nAlways use and reference these connected sources when relevant to answer the user's questions accurately.`;
	}
	const needsSearch = /\b(search|google|news|today|current price|stock|crypto|bitcoin|weather|exchange rate|live rate)\b/i.test(userMessage);
	let liveGrounding = "";
	if (needsSearch) try {
		const isFinancial = /\b(rupee|inr|dollar|usd|rate|price|value|stock|crypto|bitcoin)\b/i.test(userMessage);
		const [liveSearch, liveFinancials] = await Promise.all([fetchLiveWebGrounding(userMessage).catch(() => null), isFinancial ? fetchLiveFinancials(userMessage).catch(() => null) : Promise.resolve(null)]);
		if (liveSearch) liveGrounding += `\n[LIVE SEARCH RESULTS]:\n${liveSearch}`;
		if (liveFinancials) liveGrounding += `\n[FINANCIAL DATA]:\n${liveFinancials}`;
	} catch {}
	const effectiveUserPrompt = liveGrounding ? `${userMessage}\n\n${liveGrounding}\n(Answer the user accurately using the above live info.)` : userMessage;
	const turns = [];
	if (conversationHistory.length > 0) for (const m of conversationHistory.slice(-8)) {
		if (!m?.content) continue;
		turns.push({
			role: m.role === "assistant" ? "model" : "user",
			parts: [{ text: m.content }]
		});
	}
	turns.push({
		role: "user",
		parts: [{ text: effectiveUserPrompt }]
	});
	const sanitizedTurns = [];
	for (const t of turns) if (sanitizedTurns.length === 0) {
		if (t.role !== "user") sanitizedTurns.push({
			role: "user",
			parts: [{ text: "Hello" }]
		});
		sanitizedTurns.push(t);
	} else {
		const prev = sanitizedTurns[sanitizedTurns.length - 1];
		if (prev.role === t.role) prev.parts[0].text += `\n\n${t.parts[0].text}`;
		else sanitizedTurns.push(t);
	}
	const { GEMINI_TEXT_MODELS, isGeminiTextOnCooldown, isGeminiModelOnCooldown, isGeminiQuotaOrRateLimitError, markGeminiModelQuotaHit, formatGeminiQuotaErrorMessage } = await import("./ai-providers.server-DZeog35Z.mjs").then((n) => n.n).then((n) => n.n);
	let quotaHit = isGeminiTextOnCooldown();
	let lastQuotaErr = null;
	if (!quotaHit) for (const model of GEMINI_TEXT_MODELS) {
		if (isGeminiModelOnCooldown(model)) {
			quotaHit = true;
			continue;
		}
		try {
			const res = await ai.models.generateContent({
				model,
				contents: sanitizedTurns,
				config: { systemInstruction: systemPrompt }
			});
			if (res.text && res.text.trim()) return { reply: res.text.trim() };
		} catch (err) {
			if (isGeminiQuotaOrRateLimitError(err)) {
				quotaHit = true;
				lastQuotaErr = err;
				markGeminiModelQuotaHit(model, err);
				continue;
			}
		}
	}
	try {
		const reply = await askModel("myai", systemPrompt, userMessage, { allowTemplateFallback: false });
		if (reply && reply.trim()) return { reply: reply.trim() };
	} catch {}
	if (quotaHit || isGeminiTextOnCooldown()) throw new Error(formatGeminiQuotaErrorMessage(lastQuotaErr));
	throw new Error("Project assistant is temporarily unavailable. Please try again shortly.");
});
export { sendProjectChatMessage_createServerFn_handler };
