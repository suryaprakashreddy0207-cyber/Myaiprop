import React from "react";
import { CheckCheck, MessageSquare, Phone, ArrowUpRight, Bot, Sparkles } from "lucide-react";
import { WhatsAppLogo } from "@/components/icons/app-logos";

export interface ChatWhatsAppCardData {
  recipient: string;
  recipientName?: string;
  messageText: string;
  status: "sent" | "delivered" | "read";
  timestamp: string;
  isAiAutoResponder?: boolean;
  businessName?: string;
  conversationSnippet?: string;
}

export function ChatWhatsAppCard({
  data,
  onOpenLiveViewer,
}: {
  data: ChatWhatsAppCardData;
  onOpenLiveViewer?: () => void;
}) {
  return (
    <div className="my-2.5 max-w-lg rounded-2xl border border-emerald-500/40 bg-gradient-to-br from-[#061521] via-[#081b29] to-[#040e17] p-3.5 shadow-2xl text-white space-y-3 animate-in fade-in">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="flex size-7 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
            <WhatsAppLogo className="size-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-white">
              <span>WhatsApp {data.isAiAutoResponder ? "AI Auto-Negotiator" : "Dispatched"}</span>
              <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <div className="text-[10px] text-emerald-300/80 font-mono">
              To: {data.recipientName ? `${data.recipientName} (${data.recipient})` : data.recipient}
            </div>
          </div>
        </div>

        <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[9px] font-bold text-emerald-300">
          {data.isAiAutoResponder ? "Auto-Negotiated" : "Delivered"}
        </span>
      </div>

      {/* WhatsApp Message Bubble Look & Feel */}
      <div className="relative rounded-2xl rounded-tr-xs bg-[#005c4b] p-3 shadow-md space-y-1 text-xs text-white">
        {data.isAiAutoResponder && (
          <div className="flex items-center gap-1 text-[10px] font-semibold text-emerald-200 opacity-90">
            <Bot className="size-3 text-cyan-300" />
            <span>My AI Business Negotiator • {data.businessName || "My AI Pro"}</span>
          </div>
        )}
        <p className="text-xs leading-relaxed whitespace-pre-wrap">{data.messageText}</p>
        <div className="flex items-center justify-end gap-1 text-[9px] text-emerald-200/70 pt-0.5">
          <span>{data.timestamp || "Just now"}</span>
          <CheckCheck className="size-3.5 text-cyan-300" />
        </div>
      </div>

      {/* Footer Info & Action */}
      <div className="flex items-center justify-between text-[11px] text-blue-200/70 pt-0.5">
        <span className="flex items-center gap-1">
          <Sparkles className="size-3 text-emerald-400" />
          <span>My AI listening 24/7 for customer replies</span>
        </span>
        {onOpenLiveViewer && (
          <button
            type="button"
            onClick={onOpenLiveViewer}
            className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-semibold hover:underline cursor-pointer"
          >
            <span>Live Chats</span>
            <ArrowUpRight className="size-3" />
          </button>
        )}
      </div>
    </div>
  );
}

/** Regex parser for detecting WhatsApp dispatch in message content */
export function extractWhatsAppCardData(content: string): ChatWhatsAppCardData | null {
  if (!content) return null;
  const match = content.match(/```whatsapp-dispatch\s*([\s\S]*?)\s*```/);
  if (!match) return null;
  try {
    return JSON.parse(match[1]);
  } catch (e) {
    return null;
  }
}
