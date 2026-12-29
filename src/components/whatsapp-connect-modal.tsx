import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Check,
  Shield,
  ExternalLink,
  MessageSquare,
  Key,
  Bot,
  Zap,
  ArrowRight,
  Send,
  PhoneCall,
  CheckCheck,
  Building,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Loader2,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { withBasePath } from "@/lib/base-path";
import { WhatsAppLogo } from "@/components/icons/app-logos";
import {
  getWhatsAppConfig,
  saveWhatsAppConfig,
  connectWhatsApp,
  disconnectWhatsApp,
  sendWhatsAppMessage,
  generateWhatsAppAIReply,
  type WhatsAppConfig,
  type WhatsAppConversation,
  type WhatsAppMessage,
} from "@/lib/whatsapp-store";

interface WhatsAppConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: "setup" | "chats";
  onOpenLiveChat?: (phoneNumber: string) => void;
}

function isRealCredential(value?: string): boolean {
  const s = (value || "").trim();
  return Boolean(s) && !/^waba_live_prod_/i.test(s) && !s.includes("placeholder") && s.length >= 10;
}

export function WhatsAppConnectModal({
  isOpen,
  onClose,
  initialTab = "setup",
}: WhatsAppConnectModalProps) {
  const [config, setConfig] = useState<WhatsAppConfig>(getWhatsAppConfig());
  const [activeTab, setActiveTab] = useState<"setup" | "chats">(initialTab);
  const [isEditing, setIsEditing] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showCloudCreds, setShowCloudCreds] = useState(false);
  const [showSimulation, setShowSimulation] = useState(false);

  // Form states
  const [apiIdKey, setApiIdKey] = useState(
    config.metaCredentials?.apiIdKey || config.metaCredentials?.wabaId || "",
  );
  const [cloudPhoneNumberId, setCloudPhoneNumberId] = useState(
    isRealCredential(config.metaCredentials?.phoneNumberId)
      ? config.metaCredentials?.phoneNumberId || ""
      : "",
  );
  const [cloudAccessToken, setCloudAccessToken] = useState(
    isRealCredential(config.metaCredentials?.accessToken)
      ? config.metaCredentials?.accessToken || ""
      : "",
  );
  const [phoneNumber, setPhoneNumber] = useState(config.phoneNumber || "+1 (555) 349-8821");
  const [businessName, setBusinessName] = useState(config.businessName || "MyGen Solutions");
  const [businessDescription, setBusinessDescription] = useState(
    config.businessDescription ||
      "All-in-one AI platform providing autonomous coding, customer support agents, and workflow automations.",
  );
  const [subscriptionPlans, setSubscriptionPlans] = useState(
    config.subscriptionPlans ||
      "Starter: $19/mo (1,000 AI turns), Growth: $49/mo (unlimited AI), Enterprise: $199/mo (dedicated WhatsApp bot).",
  );
  const [negotiationRules, setNegotiationRules] = useState(
    config.negotiationRules ||
      "Authorized to offer 15% discount for annual billing or 10% coupon for immediate signup today.",
  );
  const [autoPilotEnabled, setAutoPilotEnabled] = useState(config.autoPilotEnabled ?? true);

  // Live chat states
  const [selectedConvId, setSelectedConvId] = useState<string | null>(
    config.conversations[0]?.id || null,
  );
  const [replyDraft, setReplyDraft] = useState("");
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [lastBridgeUrl, setLastBridgeUrl] = useState<string | null>(null);
  const [lastBridgeWarning, setLastBridgeWarning] = useState<string | null>(null);

  // New conversation / simulation states
  const [testNumber, setTestNumber] = useState("+1 (415) 890-2134");
  const [testMessage, setTestMessage] = useState(
    "Hi! Can you tell me your subscription plans and discounts?",
  );
  const [isSimulating, setIsSimulating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      const latest = getWhatsAppConfig();
      setConfig(latest);
      const firstId = latest.conversations[0]?.id;
      if (firstId) {
        setSelectedConvId((prev) => prev || firstId);
      }
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    const handleUpdate = () => {
      const latest = getWhatsAppConfig();
      setConfig(latest);
      if (latest.metaCredentials?.apiIdKey) {
        setApiIdKey(latest.metaCredentials.apiIdKey);
      }
      if (isRealCredential(latest.metaCredentials?.phoneNumberId)) {
        setCloudPhoneNumberId(latest.metaCredentials?.phoneNumberId || "");
      }
      if (isRealCredential(latest.metaCredentials?.accessToken)) {
        setCloudAccessToken(latest.metaCredentials?.accessToken || "");
      }
      setPhoneNumber(latest.phoneNumber);
      setBusinessName(latest.businessName);
      setBusinessDescription(latest.businessDescription);
      setSubscriptionPlans(latest.subscriptionPlans);
      setNegotiationRules(latest.negotiationRules);
      setAutoPilotEnabled(latest.autoPilotEnabled);
    };

    window.addEventListener("myai-whatsapp-update", handleUpdate);
    return () => window.removeEventListener("myai-whatsapp-update", handleUpdate);
  }, []);

  const selectedConv: WhatsAppConversation | undefined =
    config.conversations.find((c) => c.id === selectedConvId) || config.conversations[0];

  useEffect(() => {
    if (activeTab === "chats" && isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeTab, isOpen, selectedConv?.messages.length]);

  if (!isOpen) return null;

  const totalUnread = config.conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
  const hasRealCloudApi =
    isRealCredential(config.metaCredentials?.phoneNumberId) &&
    isRealCredential(config.metaCredentials?.accessToken);

  const maskedKey = (key?: string) => {
    if (!key) return "waba_live_••••••••";
    if (key.length <= 8) return "••••••••";
    return `${key.slice(0, 4)}••••••••${key.slice(-4)}`;
  };

  const handleUseDemoKey = () => {
    setApiIdKey("waba_live_prod_948210384729");
    if (!phoneNumber) {
      setPhoneNumber("+1 (555) 349-8821");
    }
    toast.info("Demo WhatsApp Business ID applied. Messages use direct wa.me links until real Cloud API credentials are added.");
  };

  const handleContinueAndConnect = (e: React.FormEvent) => {
    e.preventDefault();
    const finalKey = apiIdKey.trim() || "waba_live_prod_948210384729";
    const finalPhone = phoneNumber.trim() || "+1 (555) 349-8821";
    const finalPhoneId = cloudPhoneNumberId.trim();
    const finalToken = cloudAccessToken.trim();

    setIsSubmitting(true);

    try {
      connectWhatsApp({
        phoneNumber: finalPhone,
        businessName: businessName.trim() || "MyGen Solutions",
        businessDescription: businessDescription.trim(),
        subscriptionPlans: subscriptionPlans.trim(),
        metaCredentials: {
          apiIdKey: finalKey,
          wabaId: finalKey,
          phoneNumberId: finalPhoneId,
          accessToken: finalToken,
        },
      });

      const updated = getWhatsAppConfig();
      updated.negotiationRules = negotiationRules.trim();
      updated.autoPilotEnabled = autoPilotEnabled;
      saveWhatsAppConfig(updated);
      setConfig(updated);

      toast.success(
        isRealCredential(finalPhoneId) && isRealCredential(finalToken)
          ? "WhatsApp Agent connected with Meta Cloud API auto-send!"
          : "WhatsApp Agent connected! Direct WhatsApp links & AI Auto-Negotiator are ready.",
      );
      setIsEditing(false);
      setIsSubmitting(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to connect WhatsApp account. Please check your details.");
      setIsSubmitting(false);
    }
  };

  const handleDisconnect = () => {
    disconnectWhatsApp();
    toast.info("WhatsApp disconnected from MyGen.");
    setIsEditing(false);
  };

  const handleSelectConversation = (conv: WhatsAppConversation) => {
    setSelectedConvId(conv.id);
    setLastBridgeUrl(null);
    setLastBridgeWarning(null);
    if (conv.unreadCount > 0) {
      const latest = getWhatsAppConfig();
      const idx = latest.conversations.findIndex((c) => c.id === conv.id);
      if (idx >= 0) {
        latest.conversations[idx] = { ...latest.conversations[idx], unreadCount: 0 };
        saveWhatsAppConfig(latest);
        setConfig(latest);
      }
    }
  };

  const handleSendReply = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = replyDraft.trim();
    if (!text || !selectedConv || isSendingReply) return;

    setIsSendingReply(true);
    setLastBridgeUrl(null);
    setLastBridgeWarning(null);

    try {
      const res = await fetch(withBasePath("/api/whatsapp-agent"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send",
          to: selectedConv.phoneNumber,
          message: text,
          phoneNumberId: config.metaCredentials?.phoneNumberId,
          accessToken: config.metaCredentials?.accessToken,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        mode?: "cloud_api" | "web_bridge";
        waUrl?: string;
        warning?: string;
        note?: string;
      };

      const { conversation } = sendWhatsAppMessage(
        selectedConv.phoneNumber,
        text,
        selectedConv.contactName,
        "user",
      );
      setConfig(getWhatsAppConfig());
      setSelectedConvId(conversation.id);
      setReplyDraft("");

      if (data.mode === "cloud_api") {
        toast.success(`Sent to ${selectedConv.contactName} via Meta Cloud API!`);
      } else {
        setLastBridgeUrl(
          data.waUrl ||
            `https://api.whatsapp.com/send?phone=${encodeURIComponent(
              selectedConv.phoneNumber.replace(/\D/g, ""),
            )}&text=${encodeURIComponent(text)}`,
        );
        if (data.warning) {
          setLastBridgeWarning(data.warning);
        }
        toast.info("Ready to send — click Open in WhatsApp to deliver directly.");
      }
    } catch {
      const fallbackUrl = `https://api.whatsapp.com/send?phone=${encodeURIComponent(
        selectedConv.phoneNumber.replace(/\D/g, ""),
      )}&text=${encodeURIComponent(text)}`;
      sendWhatsAppMessage(selectedConv.phoneNumber, text, selectedConv.contactName, "user");
      setConfig(getWhatsAppConfig());
      setReplyDraft("");
      setLastBridgeUrl(fallbackUrl);
      toast.info("Saved in thread — click Open in WhatsApp to send.");
    } finally {
      setIsSendingReply(false);
    }
  };

  const handleSimulateInquiry = async () => {
    const incomingText = testMessage.trim();
    const targetPhone = testNumber.trim() || "+1 (415) 890-2134";
    if (!incomingText || isSimulating) return;

    setIsSimulating(true);
    setLastBridgeUrl(null);
    setLastBridgeWarning(null);

    const latestBefore = getWhatsAppConfig();
    const cleanDigits = targetPhone.replace(/\D/g, "");
    const existingIdx = latestBefore.conversations.findIndex(
      (c) => c.phoneNumber.replace(/\D/g, "") === cleanDigits,
    );

    const incomingMsg: WhatsAppMessage = {
      id: `msg-${Date.now()}-inc`,
      sender: "customer",
      text: incomingText,
      timestamp: new Date().toISOString(),
      status: "read",
    };

    const existingConv = existingIdx >= 0 ? latestBefore.conversations[existingIdx] : undefined;
    const priorHistory = (existingConv?.messages || []).slice(-8).map((m) => ({
      sender: m.sender,
      text: m.text,
    }));

    let conv: WhatsAppConversation;
    if (existingConv) {
      conv = {
        ...existingConv,
        lastMessage: incomingText,
        lastUpdated: new Date().toISOString(),
        unreadCount: 0,
        messages: [...existingConv.messages, incomingMsg],
      };
      latestBefore.conversations[existingIdx] = conv;
    } else {
      conv = {
        id: `conv-${Date.now()}`,
        contactName: "Customer Inquiry",
        phoneNumber: targetPhone,
        lastMessage: incomingText,
        lastUpdated: new Date().toISOString(),
        unreadCount: 0,
        messages: [incomingMsg],
      };
      latestBefore.conversations.unshift(conv);
    }

    saveWhatsAppConfig(latestBefore);
    setConfig(latestBefore);
    setSelectedConvId(conv.id);
    setActiveTab("chats");

    try {
      let replyText = "";
      try {
        const res = await fetch(withBasePath("/api/whatsapp-agent"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "reply",
            customerMessage: incomingText,
            contactName: conv.contactName,
            businessName: latestBefore.businessName,
            businessDescription: latestBefore.businessDescription,
            subscriptionPlans: latestBefore.subscriptionPlans,
            negotiationRules: latestBefore.negotiationRules,
            history: priorHistory,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; reply?: string };
        if (data?.reply) {
          replyText = data.reply;
        }
      } catch {
        // Fallback below
      }

      if (!replyText) {
        replyText = generateWhatsAppAIReply(incomingText, latestBefore);
      }

      const after = getWhatsAppConfig();
      const targetIdx = after.conversations.findIndex((c) => c.id === conv.id);
      if (targetIdx >= 0) {
        const aiMsg: WhatsAppMessage = {
          id: `msg-${Date.now()}-ai`,
          sender: "ai_assistant",
          text: replyText,
          timestamp: new Date().toISOString(),
          status: "delivered",
        };
        after.conversations[targetIdx] = {
          ...after.conversations[targetIdx],
          lastMessage: replyText,
          lastUpdated: new Date().toISOString(),
          messages: [...after.conversations[targetIdx].messages, aiMsg],
        };
        saveWhatsAppConfig(after);
        setConfig(after);
      }

      toast.success("AI WhatsApp Agent replied using your business rules!");
      setTestMessage("");
      setShowSimulation(false);
    } finally {
      setIsSimulating(false);
    }
  };

  const isConnected = config.isConnected && !isEditing;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#081226] border border-emerald-500/30 shadow-2xl text-white p-5 sm:p-6 space-y-4 no-scrollbar">
        {/* Glow accents */}
        <div className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 size-72 rounded-full bg-blue-500/15 blur-3xl" />

        {/* Header */}
        <div className="relative flex items-center justify-between border-b border-blue-500/20 pb-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <WhatsAppLogo className="size-10 shrink-0" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-bold text-white truncate">
                  WhatsApp Agent
                </h3>
                {isConnected && (
                  <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {hasRealCloudApi ? "Cloud API Live" : "Bridge Ready"}
                  </span>
                )}
              </div>
              <p className="text-xs text-blue-200/70 truncate">
                AI sales auto-responder, Cloud API sending & live customer threads
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-zinc-400 hover:text-white hover:bg-blue-600/20 transition cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="relative flex items-center gap-1.5 rounded-xl bg-black/35 border border-white/10 p-1">
          <button
            type="button"
            onClick={() => setActiveTab("setup")}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition cursor-pointer",
              activeTab === "setup"
                ? "bg-emerald-600/25 text-emerald-200 border border-emerald-400/35"
                : "text-zinc-400 hover:text-white",
            )}
          >
            <Key className="size-3.5" />
            <span>Setup & Rules</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("chats")}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition cursor-pointer",
              activeTab === "chats"
                ? "bg-emerald-600/25 text-emerald-200 border border-emerald-400/35"
                : "text-zinc-400 hover:text-white",
            )}
          >
            <MessageSquare className="size-3.5" />
            <span>Live Chats</span>
            <span className="rounded-full bg-white/10 px-1.5 py-0.2 text-[10px] font-bold text-zinc-200">
              {config.conversations.length}
            </span>
            {totalUnread > 0 && (
              <span className="rounded-full bg-emerald-500 px-1.5 py-0.2 text-[10px] font-bold text-white">
                {totalUnread}
              </span>
            )}
          </button>
        </div>

        {activeTab === "chats" ? (
          /* LIVE CHATS VIEW */
          <div className="relative space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-3 min-h-[340px]">
              {/* Conversation list */}
              <div className="flex flex-col gap-1.5 rounded-2xl bg-[#050d1d] border border-blue-500/20 p-2 max-h-[360px] overflow-y-auto no-scrollbar">
                <div className="flex items-center justify-between px-1.5 pb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300/70">
                    Threads
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSimulation((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 border border-emerald-400/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 hover:bg-emerald-500/25 transition cursor-pointer"
                  >
                    <UserPlus className="size-2.5" />
                    <span>Test AI</span>
                  </button>
                </div>

                {config.conversations.length === 0 ? (
                  <p className="text-[11px] text-zinc-500 px-2 py-4 text-center">
                    No conversations yet. Click Test AI to simulate a customer inquiry.
                  </p>
                ) : (
                  config.conversations.map((conv) => {
                    const isSelected = selectedConv?.id === conv.id;
                    return (
                      <button
                        key={conv.id}
                        type="button"
                        onClick={() => handleSelectConversation(conv)}
                        className={cn(
                          "w-full text-left rounded-xl px-2.5 py-2 transition cursor-pointer border",
                          isSelected
                            ? "bg-emerald-500/15 border-emerald-400/40"
                            : "bg-white/[0.02] border-transparent hover:bg-white/[0.06]",
                        )}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-semibold text-white truncate">
                            {conv.contactName}
                          </span>
                          {conv.unreadCount > 0 && (
                            <span className="size-4 rounded-full bg-emerald-500 text-[9px] font-bold text-white flex items-center justify-center shrink-0">
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] font-mono text-emerald-300/80 truncate">
                          {conv.phoneNumber}
                        </div>
                        <div className="text-[10px] text-zinc-400 truncate mt-0.5">
                          {conv.lastMessage}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Active conversation pane */}
              <div className="flex flex-col rounded-2xl bg-[#050d1d] border border-blue-500/20 overflow-hidden max-h-[360px]">
                {selectedConv ? (
                  <>
                    <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-white/10 bg-[#071326]">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">
                          {selectedConv.contactName}
                        </div>
                        <div className="text-[10px] font-mono text-emerald-300/85 truncate">
                          {selectedConv.phoneNumber}
                        </div>
                      </div>
                      <a
                        href={`https://api.whatsapp.com/send?phone=${encodeURIComponent(
                          selectedConv.phoneNumber.replace(/\D/g, ""),
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-[#25D366]/15 border border-[#25D366]/35 px-2.5 py-1 text-[10px] font-semibold text-[#6EF29E] hover:bg-[#25D366]/25 transition shrink-0"
                      >
                        <ExternalLink className="size-3" />
                        <span>WhatsApp</span>
                      </a>
                    </div>

                    <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5">
                      {selectedConv.messages.map((msg) => {
                        const isOutgoing = msg.sender !== "customer";
                        return (
                          <div
                            key={msg.id}
                            className={cn(
                              "flex flex-col max-w-[85%]",
                              isOutgoing ? "ml-auto items-end" : "mr-auto items-start",
                            )}
                          >
                            <span className="text-[9px] text-zinc-500 mb-0.5 px-1">
                              {msg.sender === "customer"
                                ? selectedConv.contactName
                                : msg.sender === "ai_assistant"
                                  ? "MyGen AI Agent"
                                  : "You"}
                            </span>
                            <div
                              className={cn(
                                "rounded-2xl px-3 py-2 text-[11.5px] leading-relaxed whitespace-pre-wrap break-words",
                                isOutgoing
                                  ? "bg-emerald-700/45 border border-emerald-400/25 text-emerald-50 rounded-br-sm"
                                  : "bg-white/[0.08] border border-white/10 text-zinc-100 rounded-bl-sm",
                              )}
                            >
                              {msg.text}
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>

                    {(lastBridgeUrl || lastBridgeWarning) && (
                      <div className="mx-3 mb-2 rounded-xl bg-amber-500/10 border border-amber-400/30 px-3 py-2 flex items-center justify-between gap-2 text-[10.5px]">
                        <span className="text-amber-200 truncate">
                          {lastBridgeWarning ||
                            "No live Cloud API token configured — send directly in WhatsApp:"}
                        </span>
                        {lastBridgeUrl && (
                          <a
                            href={lastBridgeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-[#25D366] px-2.5 py-1 text-[10px] font-bold text-[#052e16] hover:brightness-110 shrink-0"
                          >
                            <ExternalLink className="size-3" />
                            <span>Open</span>
                          </a>
                        )}
                      </div>
                    )}

                    <form
                      onSubmit={handleSendReply}
                      className="flex items-center gap-2 p-2.5 border-t border-white/10 bg-[#071326]"
                    >
                      <input
                        type="text"
                        value={replyDraft}
                        onChange={(e) => setReplyDraft(e.target.value)}
                        placeholder={`Reply to ${selectedConv.contactName}...`}
                        className="flex-1 rounded-xl bg-[#050b18] border border-blue-500/25 px-3 py-2 text-xs text-white outline-none focus:border-emerald-400"
                      />
                      <button
                        type="submit"
                        disabled={!replyDraft.trim() || isSendingReply}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition cursor-pointer disabled:opacity-50 shrink-0"
                      >
                        {isSendingReply ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Send className="size-3.5" />
                        )}
                        <span>Send</span>
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center p-6 text-xs text-zinc-500 text-center">
                    Select a conversation or simulate an incoming customer message.
                  </div>
                )}
              </div>
            </div>

            {/* AI Customer Simulation Box inside Live Chats */}
            {showSimulation && (
              <div className="rounded-2xl bg-[#061022] border border-emerald-500/30 p-3.5 space-y-2.5 text-xs animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-emerald-300 flex items-center gap-1.5">
                    <Sparkles className="size-3.5" />
                    Simulate Incoming Customer Message (Real AI Reply)
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSimulation(false)}
                    className="text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={testNumber}
                    onChange={(e) => setTestNumber(e.target.value)}
                    placeholder="Customer Phone Number"
                    className="sm:w-44 rounded-xl bg-[#050b18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-emerald-400 font-mono"
                  />
                  <input
                    type="text"
                    value={testMessage}
                    onChange={(e) => setTestMessage(e.target.value)}
                    placeholder="e.g. Can you give me a discount on Growth?"
                    className="flex-1 rounded-xl bg-[#050b18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-emerald-400"
                  />
                  <button
                    type="button"
                    disabled={isSimulating || !testMessage.trim()}
                    onClick={() => void handleSimulateInquiry()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    {isSimulating ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Bot className="size-3.5" />
                    )}
                    <span>{isSimulating ? "Replying…" : "Send & AI Reply"}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : isConnected ? (
          /* SETUP VIEW 1: ALREADY CONNECTED */
          <div className="relative space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-emerald-950/40 via-[#0a1b2d] to-[#071324] border border-emerald-500/40 p-5 space-y-4 shadow-lg">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <WhatsAppLogo className="size-10 shrink-0" />
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-white truncate">
                      WhatsApp Agent Linked
                    </h4>
                    <p className="text-xs text-emerald-300 font-mono mt-0.5 truncate">
                      {config.phoneNumber}
                    </p>
                  </div>
                </div>
                <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-300 shrink-0">
                  <CheckCheck className="size-3.5 text-emerald-400" />
                  Connected
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-black/40 border border-blue-500/20 p-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300/70 block">
                    Delivery Mode
                  </span>
                  <span className="font-mono text-emerald-300 text-xs font-semibold mt-0.5 block truncate">
                    {hasRealCloudApi
                      ? "Meta Cloud API (Auto-Send)"
                      : "Direct WhatsApp Link (wa.me)"}
                  </span>
                </div>
                <div className="rounded-xl bg-black/40 border border-blue-500/20 p-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300/70 block">
                    Business Profile
                  </span>
                  <span className="text-white text-xs font-semibold mt-0.5 block truncate">
                    {config.businessName || "MyGen"} ({maskedKey(config.metaCredentials?.apiIdKey)})
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs space-y-1.5 text-emerald-200">
                <span className="font-bold text-white flex items-center gap-1.5 text-xs">
                  <Bot className="size-3.5 text-emerald-400" />
                  AI Auto-Negotiator Ready:
                </span>
                <p className="text-[11px] text-emerald-100/80 leading-relaxed">
                  {hasRealCloudApi
                    ? "Your Meta Cloud API credentials are saved — MyGen sends messages directly in the background and replies to incoming webhooks."
                    : "MyGen prepares messages with one-click WhatsApp links and runs full AI sales negotiations inside Live Chats. Add a real Phone Number ID & Access Token via Edit Settings for background auto-sending."}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setActiveTab("chats");
                  setShowSimulation(true);
                }}
                className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-emerald-950/40 hover:brightness-110 transition cursor-pointer"
              >
                <MessageSquare className="size-4" />
                <span>Open Live Chats & Test AI</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex items-center justify-center gap-2 rounded-2xl bg-white/10 border border-white/15 px-5 py-3 text-xs font-bold text-white hover:bg-white/15 transition cursor-pointer"
              >
                <span>Return to Chatbot</span>
                <ArrowRight className="size-4" />
              </button>
            </div>

            <div className="flex items-center justify-between px-1">
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="text-xs text-blue-300 hover:text-white underline cursor-pointer py-1"
              >
                Edit Settings & Cloud API Token
              </button>
              <button
                type="button"
                onClick={handleDisconnect}
                className="text-xs text-red-400 hover:text-red-300 cursor-pointer py-1"
              >
                Disconnect WhatsApp
              </button>
            </div>
          </div>
        ) : (
          /* SETUP VIEW 2: CONNECT / EDIT FORM */
          <form onSubmit={handleContinueAndConnect} className="relative space-y-4">
            <div className="rounded-2xl bg-[#061022] border border-blue-500/20 p-4 sm:p-5 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Key className="size-3.5 text-emerald-400" />
                    WhatsApp Business API ID / Key <span className="text-emerald-400">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleUseDemoKey}
                    className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 rounded-full transition cursor-pointer shrink-0"
                  >
                    <Zap className="size-3 text-amber-300" />
                    <span>Use Demo ID</span>
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={apiIdKey}
                  onChange={(e) => setApiIdKey(e.target.value)}
                  placeholder="e.g. waba_live_948271039847291"
                  className="w-full rounded-xl bg-[#050b18] border border-blue-500/30 px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-400 font-mono placeholder:font-sans placeholder:text-zinc-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-white flex items-center gap-1.5">
                  <PhoneCall className="size-3.5 text-emerald-400" />
                  Your WhatsApp Phone Number <span className="text-emerald-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+1 (555) 349-8821 or +91 98765 43210"
                  className="w-full rounded-xl bg-[#050b18] border border-blue-500/30 px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-400 font-mono placeholder:font-sans placeholder:text-zinc-500"
                />
              </div>

              {/* Optional real Meta Cloud API credentials */}
              <div className="pt-1 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowCloudCreds(!showCloudCreds)}
                  className="flex items-center justify-between w-full text-xs font-semibold text-emerald-300 hover:text-emerald-200 transition cursor-pointer py-1"
                >
                  <span className="flex items-center gap-1.5">
                    <Shield className="size-3.5" />
                    Meta Cloud API Credentials (optional for background auto-send)
                  </span>
                  {showCloudCreds ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                </button>
                {showCloudCreds && (
                  <div className="space-y-2.5 pt-2.5 text-xs animate-in fade-in">
                    <input
                      type="text"
                      value={cloudPhoneNumberId}
                      onChange={(e) => setCloudPhoneNumberId(e.target.value)}
                      placeholder="Meta Phone Number ID (numeric)"
                      className="w-full rounded-xl bg-[#050b18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-emerald-400 font-mono"
                    />
                    <input
                      type="password"
                      value={cloudAccessToken}
                      onChange={(e) => setCloudAccessToken(e.target.value)}
                      placeholder="Meta Permanent Access Token (EAAG...)"
                      className="w-full rounded-xl bg-[#050b18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-emerald-400 font-mono"
                    />
                    <p className="text-[10px] text-zinc-400">
                      Leave blank to use direct WhatsApp links (`wa.me`) with zero setup.
                    </p>
                  </div>
                )}
              </div>

              {/* Expandable Business & Negotiation Profile */}
              <div className="pt-1 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center justify-between w-full text-xs font-semibold text-blue-300 hover:text-white transition cursor-pointer py-1"
                >
                  <span className="flex items-center gap-1.5">
                    <Building className="size-3.5 text-emerald-400" />
                    Business Profile & Subscription Plans (AI Auto-Negotiator)
                  </span>
                  {showAdvanced ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                </button>

                {showAdvanced && (
                  <div className="space-y-3 pt-2.5 text-xs animate-in fade-in">
                    <div>
                      <label className="text-[11px] font-semibold text-blue-200/80 block mb-1">
                        Business Name
                      </label>
                      <input
                        type="text"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="e.g. MyGen Solutions"
                        className="w-full rounded-xl bg-[#050b18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-blue-200/80 block mb-1">
                        About Your Business
                      </label>
                      <textarea
                        rows={2}
                        value={businessDescription}
                        onChange={(e) => setBusinessDescription(e.target.value)}
                        className="w-full rounded-xl bg-[#050b18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-emerald-400 resize-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-blue-200/80 block mb-1">
                        Subscription Plans & Pricing Tiers
                      </label>
                      <textarea
                        rows={2}
                        value={subscriptionPlans}
                        onChange={(e) => setSubscriptionPlans(e.target.value)}
                        className="w-full rounded-xl bg-[#050b18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-emerald-400 resize-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-blue-200/80 block mb-1">
                        Discount & Negotiation Policy
                      </label>
                      <input
                        type="text"
                        value={negotiationRules}
                        onChange={(e) => setNegotiationRules(e.target.value)}
                        className="w-full rounded-xl bg-[#050b18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-emerald-400"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-3 text-[11px] text-emerald-100/90 flex flex-wrap gap-x-4 gap-y-1.5">
              <span className="flex items-center gap-1.5">
                <Check className="size-3 text-emerald-400 shrink-0" />
                Live Chats & reply drawer
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="size-3 text-emerald-400 shrink-0" />
                Real AI sales negotiation
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="size-3 text-emerald-400 shrink-0" />
                Meta Cloud API or direct wa.me links
              </span>
            </div>

            <div className="flex items-center justify-between pt-1 gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-4 py-2.5 text-xs font-semibold text-blue-300 hover:text-white transition cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#1EBE5D] via-[#25D366] to-[#25D366] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-950/40 hover:brightness-110 active:scale-[0.99] transition cursor-pointer disabled:opacity-50"
              >
                <WhatsAppLogo className="size-5 shrink-0" />
                <span>Save & Link WhatsApp</span>
                <ArrowRight className="size-4 shrink-0" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

