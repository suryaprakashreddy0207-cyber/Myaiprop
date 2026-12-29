import { createFileRoute } from "@tanstack/react-router";
import {
  GEMINI_TEXT_MODELS,
  getGeminiClient,
  isGeminiModelOnCooldown,
  isGeminiQuotaOrRateLimitError,
  markGeminiModelQuotaHit,
} from "@/lib/ai-providers.server";

const GRAPH_VERSION = "v21.0";

type WhatsAppAgentRequest =
  | {
      action: "reply";
      customerMessage: string;
      contactName?: string;
      businessName?: string;
      businessDescription?: string;
      subscriptionPlans?: string;
      negotiationRules?: string;
      history?: Array<{ sender: string; text: string }>;
    }
  | {
      action: "send";
      to: string;
      message: string;
      phoneNumberId?: string;
      accessToken?: string;
    };

function isDemoCredential(val?: string): boolean {
  const s = (val || "").trim();
  if (!s) return true;
  return /^waba_live_prod_/i.test(s) || s.includes("placeholder") || s.length < 10;
}

function buildFallbackReply(params: {
  customerMessage: string;
  businessName: string;
  businessDescription: string;
  subscriptionPlans: string;
  negotiationRules: string;
}): string {
  const q = params.customerMessage.toLowerCase();
  if (/(price|pricing|plan|subscription|cost|discount|rate|how much)/i.test(q)) {
    return `Hi! Thanks for asking about ${params.businessName}. Here are our plans:\n${params.subscriptionPlans}\n\n${params.negotiationRules ? `Special offer: ${params.negotiationRules}` : ""}\nWould you like me to help you get started?`;
  }
  if (/(expensive|too high|cheaper|deal|offer|budget)/i.test(q)) {
    return `I understand budget matters! ${params.negotiationRules || "I can share our best available starter or annual savings option."} Which plan fits you best?`;
  }
  return `Hello! Thanks for messaging ${params.businessName}. ${params.businessDescription ? `${params.businessDescription} ` : ""}How can I help you today?`;
}

export const Route = createFileRoute("/api/whatsapp-agent")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as WhatsAppAgentRequest;
          if (!body || !("action" in body)) {
            return new Response(
              JSON.stringify({ ok: false, error: "Missing action" }),
              { status: 400, headers: { "content-type": "application/json" } },
            );
          }

          if (body.action === "send") {
            const rawTo = String(body.to || "").trim();
            const message = String(body.message || "").trim();
            if (!rawTo || !message) {
              return new Response(
                JSON.stringify({ ok: false, error: "Recipient phone number and message are required." }),
                { status: 400, headers: { "content-type": "application/json" } },
              );
            }

            const digits = rawTo.replace(/\D/g, "");
            const waUrl = digits
              ? `https://api.whatsapp.com/send?phone=${encodeURIComponent(digits)}&text=${encodeURIComponent(message)}`
              : `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;

            const clientToken = (body.accessToken || "").trim();
            const clientPhoneId = (body.phoneNumberId || "").trim();
            const token = !isDemoCredential(clientToken)
              ? clientToken
              : (process.env.WHATSAPP_ACCESS_TOKEN || "").trim();
            const phoneId = !isDemoCredential(clientPhoneId)
              ? clientPhoneId
              : (process.env.WHATSAPP_PHONE_NUMBER_ID || "").trim();

            if (token && phoneId && digits.length >= 7) {
              try {
                const graphRes = await fetch(
                  `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(phoneId)}/messages`,
                  {
                    method: "POST",
                    signal: AbortSignal.timeout(10000),
                    headers: {
                      Authorization: `Bearer ${token}`,
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                      messaging_product: "whatsapp",
                      to: digits,
                      type: "text",
                      text: { body: message.slice(0, 4000) },
                    }),
                  },
                );
                if (graphRes.ok) {
                  const data = (await graphRes.json().catch(() => ({}))) as {
                    messages?: Array<{ id?: string }>;
                  };
                  return new Response(
                    JSON.stringify({
                      ok: true,
                      mode: "cloud_api",
                      messageId: data?.messages?.[0]?.id || undefined,
                      waUrl,
                    }),
                    { status: 200, headers: { "content-type": "application/json" } },
                  );
                }
                const errText = await graphRes.text().catch(() => `HTTP ${graphRes.status}`);
                return new Response(
                  JSON.stringify({
                    ok: true,
                    mode: "web_bridge",
                    waUrl,
                    warning: `Cloud API returned ${graphRes.status}: ${errText.slice(0, 160)}. Open WhatsApp to send directly.`,
                  }),
                  { status: 200, headers: { "content-type": "application/json" } },
                );
              } catch (err) {
                return new Response(
                  JSON.stringify({
                    ok: true,
                    mode: "web_bridge",
                    waUrl,
                    warning:
                      err instanceof Error
                        ? `Cloud API unreachable (${err.message}). Open WhatsApp to send directly.`
                        : "Cloud API unreachable. Open WhatsApp to send directly.",
                  }),
                  { status: 200, headers: { "content-type": "application/json" } },
                );
              }
            }

            return new Response(
              JSON.stringify({
                ok: true,
                mode: "web_bridge",
                waUrl,
                note: "Direct WhatsApp link ready — add your real Meta Cloud API Access Token & Phone Number ID for automated background sending.",
              }),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          if (body.action === "reply") {
            const customerMessage = String(body.customerMessage || "").trim();
            if (!customerMessage) {
              return new Response(
                JSON.stringify({ ok: false, error: "Customer message is required." }),
                { status: 400, headers: { "content-type": "application/json" } },
              );
            }

            const businessName = (body.businessName || "MyGen Solutions").trim();
            const businessDescription = (body.businessDescription || "").trim();
            const subscriptionPlans = (body.subscriptionPlans || "").trim();
            const negotiationRules = (body.negotiationRules || "").trim();
            const historyLines = Array.isArray(body.history)
              ? body.history
                  .slice(-8)
                  .map((h) => `${h.sender === "customer" ? "Customer" : "Agent"}: ${h.text}`)
                  .join("\n")
              : "";

            const fallback = buildFallbackReply({
              customerMessage,
              businessName,
              businessDescription,
              subscriptionPlans,
              negotiationRules,
            });

            const ai = await getGeminiClient();
            if (!ai) {
              return new Response(
                JSON.stringify({ ok: true, reply: fallback, provider: "fallback" }),
                { status: 200, headers: { "content-type": "application/json" } },
              );
            }

            const systemInstruction = `You are the live WhatsApp AI sales & customer support agent for "${businessName}".
Reply warmly, clearly, and concisely (2–4 short WhatsApp-friendly sentences, plain text, no heavy markdown).
${businessDescription ? `About the business: ${businessDescription}` : ""}
${subscriptionPlans ? `Plans & Pricing: ${subscriptionPlans}` : ""}
${negotiationRules ? `Negotiation & Discount Policy: ${negotiationRules}` : ""}
Never invent fake prices or promises outside the provided plans/policy. Close with a helpful next step or question.`;

            const userPrompt = `${historyLines ? `Recent conversation:\n${historyLines}\n\n` : ""}Customer${body.contactName ? ` (${body.contactName})` : ""}: ${customerMessage}`;

            for (const model of GEMINI_TEXT_MODELS) {
              if (isGeminiModelOnCooldown(model)) continue;
              try {
                const res = await Promise.race([
                  ai.models.generateContent({
                    model,
                    contents: userPrompt,
                    config: {
                      systemInstruction,
                      temperature: 0.45,
                      maxOutputTokens: 512,
                    },
                  }),
                  new Promise<never>((_, reject) =>
                    setTimeout(() => reject(new Error("WhatsApp AI reply timeout")), 9000),
                  ),
                ]);
                const text = res.text?.trim();
                if (text) {
                  return new Response(
                    JSON.stringify({ ok: true, reply: text, provider: model }),
                    { status: 200, headers: { "content-type": "application/json" } },
                  );
                }
              } catch (err) {
                if (isGeminiQuotaOrRateLimitError(err)) {
                  markGeminiModelQuotaHit(model, err);
                  continue;
                }
              }
            }

            return new Response(
              JSON.stringify({ ok: true, reply: fallback, provider: "fallback" }),
              { status: 200, headers: { "content-type": "application/json" } },
            );
          }

          return new Response(
            JSON.stringify({ ok: false, error: "Unsupported action" }),
            { status: 400, headers: { "content-type": "application/json" } },
          );
        } catch (err: any) {
          return new Response(
            JSON.stringify({ ok: false, error: err?.message || "WhatsApp agent error" }),
            { status: 500, headers: { "content-type": "application/json" } },
          );
        }
      },
    },
  },
});
