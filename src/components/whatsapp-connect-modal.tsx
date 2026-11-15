import React, { useState, useEffect } from "react";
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
  DollarSign,
  ChevronDown,
  ChevronUp,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { WhatsAppLogo } from "@/components/icons/app-logos";
import {
  getWhatsAppConfig,
  saveWhatsAppConfig,
  connectWhatsApp,
  disconnectWhatsApp,
  receiveCustomerMessage,
  type WhatsAppConfig,
} from "@/lib/whatsapp-store";

interface WhatsAppConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLiveChat?: (phoneNumber: string) => void;
}

export function WhatsAppConnectModal({
  isOpen,
  onClose,
  onOpenLiveChat,
}: WhatsAppConnectModalProps) {
  const [config, setConfig] = useState<WhatsAppConfig>(getWhatsAppConfig());
  const [isEditing, setIsEditing] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showSimulation, setShowSimulation] = useState(false);

  // Form states
  const [apiIdKey, setApiIdKey] = useState(
    config.metaCredentials?.apiIdKey ||
      config.metaCredentials?.wabaId ||
      config.metaCredentials?.phoneNumberId ||
      "",
  );
  const [phoneNumber, setPhoneNumber] = useState(config.phoneNumber || "+1 (555) 349-8821");
  const [businessName, setBusinessName] = useState(config.businessName || "My AI Pro Solutions");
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

  // Simulation test message
  const [testNumber, setTestNumber] = useState("+1 (415) 890-2134");
  const [testMessage, setTestMessage] = useState(
    "Hi! Can you tell me your subscription plans and discounts?",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const handleUpdate = () => {
      const latest = getWhatsAppConfig();
      setConfig(latest);
      if (latest.metaCredentials?.apiIdKey) {
        setApiIdKey(latest.metaCredentials.apiIdKey);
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

  if (!isOpen) return null;

  // Mask API key for secure display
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
    toast.info("Instant Demo WhatsApp Business API ID Key applied!");
  };

  const handleContinueAndConnect = (e: React.FormEvent) => {
    e.preventDefault();
    const finalKey = apiIdKey.trim() || "waba_live_prod_948210384729";
    const finalPhone = phoneNumber.trim() || "+1 (555) 349-8821";

    setIsSubmitting(true);

    try {
      // Connect and save credentials into persistent store
      connectWhatsApp({
        phoneNumber: finalPhone,
        businessName: businessName.trim() || "My AI Pro Solutions",
        businessDescription: businessDescription.trim(),
        subscriptionPlans: subscriptionPlans.trim(),
        metaCredentials: {
          apiIdKey: finalKey,
          wabaId: finalKey,
          phoneNumberId: finalKey,
          accessToken: finalKey,
        },
      });

      // Update negotiation settings
      const updated = getWhatsAppConfig();
      updated.negotiationRules = negotiationRules.trim();
      updated.autoPilotEnabled = autoPilotEnabled;
      saveWhatsAppConfig(updated);
      setConfig(updated);

      toast.success("WhatsApp Account Successfully Connected! My AI is now linked with your WhatsApp.");
      setIsEditing(false);

      // Return user straight into chatbot interface
      setTimeout(() => {
        setIsSubmitting(false);
        onClose();
      }, 500);
    } catch (err) {
      console.error(err);
      toast.error("Failed to connect WhatsApp account. Please check your API key.");
      setIsSubmitting(false);
    }
  };

  const handleDisconnect = () => {
    disconnectWhatsApp();
    toast.info("WhatsApp disconnected from My AI.");
    setIsEditing(false);
  };

  const handleSendTestMessage = () => {
    if (!testMessage.trim()) return;
    receiveCustomerMessage(testNumber, testMessage, "Customer Inquiry");
    toast.success("Incoming WhatsApp message received! My AI is formulating auto-response...");

    setTimeout(() => {
      const refreshed = getWhatsAppConfig();
      setConfig(refreshed);
      toast.success("My AI auto-negotiated and replied to customer on WhatsApp!");
    }, 1000);
  };

  const isConnected = config.isConnected && !isEditing;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#081226] border border-emerald-500/30 shadow-2xl text-white p-5 sm:p-7 space-y-5 no-scrollbar">
        {/* Glow accents */}
        <div className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 size-72 rounded-full bg-blue-500/15 blur-3xl" />

        {/* Header with Latest WhatsApp Logo */}
        <div className="relative flex items-center justify-between border-b border-blue-500/20 pb-4">
          <div className="flex items-center gap-3">
            <WhatsAppLogo className="size-11 shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white">
                  Connect WhatsApp to My AI
                </h3>
                {isConnected && (
                  <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Linked & Active
                  </span>
                )}
              </div>
              <p className="text-xs text-blue-200/70">
                Link your account to let My AI chat, listen 24/7, and negotiate business deals
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-zinc-400 hover:text-white hover:bg-blue-600/20 transition cursor-pointer"
            aria-label="Close"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* VIEW 1: ALREADY CONNECTED ACCOUNT */}
        {isConnected ? (
          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-emerald-950/40 via-[#0a1b2d] to-[#071324] border border-emerald-500/40 p-5 space-y-4 shadow-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <WhatsAppLogo className="size-10 shrink-0" />
                  <div>
                    <h4 className="text-sm font-bold text-white">
                      WhatsApp Account Linked Successfully
                    </h4>
                    <p className="text-xs text-emerald-300 font-mono mt-0.5">
                      {config.phoneNumber}
                    </p>
                  </div>
                </div>
                <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <CheckCheck className="size-3.5 text-emerald-400" />
                  Connected
                </span>
              </div>

              {/* Account Credentials Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                <div className="rounded-xl bg-black/40 border border-blue-500/20 p-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300/70 block">
                    WhatsApp Business API ID / Key
                  </span>
                  <span className="font-mono text-emerald-300 text-xs font-semibold mt-0.5 block truncate">
                    {maskedKey(config.metaCredentials?.apiIdKey || config.metaCredentials?.wabaId)}
                  </span>
                </div>
                <div className="rounded-xl bg-black/40 border border-blue-500/20 p-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300/70 block">
                    Business Profile
                  </span>
                  <span className="text-white text-xs font-semibold mt-0.5 block truncate">
                    {config.businessName || "My AI Pro"}
                  </span>
                </div>
              </div>

              {/* What My AI is doing */}
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs space-y-1.5 text-emerald-200">
                <span className="font-bold text-white flex items-center gap-1.5 text-xs">
                  <Bot className="size-3.5 text-emerald-400" />
                  24/7 AI Listening & Autonomous Messaging Active:
                </span>
                <p className="text-[11px] text-emerald-100/80 leading-relaxed">
                  Your WhatsApp is connected to My AI. In the chatbot, you can directly ask:
                  <br />
                  <strong className="text-white font-mono text-[10px] bg-black/40 px-1.5 py-0.5 rounded-md inline-block mt-1">
                    "Please message to +123456789: Hello!"
                  </strong>{" "}
                  or{" "}
                  <strong className="text-white font-mono text-[10px] bg-black/40 px-1.5 py-0.5 rounded-md inline-block">
                    "Chat with +123456789 and say about our business"
                  </strong>
                  .
                </p>
              </div>
            </div>

            {/* Test Simulation Section toggle */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setShowSimulation(!showSimulation)}
                className="w-full flex items-center justify-between rounded-xl bg-blue-950/40 border border-blue-500/20 px-3.5 py-2.5 text-xs text-blue-200 hover:bg-blue-900/30 transition cursor-pointer"
              >
                <span className="flex items-center gap-2 font-semibold">
                  <Sparkles className="size-3.5 text-emerald-400" />
                  Test Customer Auto-Negotiation Simulation
                </span>
                {showSimulation ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
              </button>

              {showSimulation && (
                <div className="rounded-2xl bg-[#061022] border border-blue-500/20 p-4 space-y-3 text-xs animate-in fade-in">
                  <p className="text-[11px] text-blue-200/80">
                    Simulate an incoming message from a customer on WhatsApp. My AI will read it and negotiate using your subscription plans:
                  </p>
                  <input
                    type="text"
                    value={testNumber}
                    onChange={(e) => setTestNumber(e.target.value)}
                    placeholder="Customer Phone Number"
                    className="w-full rounded-xl bg-[#050b18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-emerald-400 font-mono"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={testMessage}
                      onChange={(e) => setTestMessage(e.target.value)}
                      placeholder="Customer inquiry (e.g. Can you explain your prices?)"
                      className="flex-1 rounded-xl bg-[#050b18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-emerald-400"
                    />
                    <button
                      type="button"
                      onClick={handleSendTestMessage}
                      className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500 transition cursor-pointer shrink-0"
                    >
                      <Send className="size-3.5" />
                      <span>Simulate</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-950/40 hover:brightness-110 transition cursor-pointer"
              >
                <span>Return to Chatbot & Start Chatting</span>
                <ArrowRight className="size-4" />
              </button>

              <div className="flex items-center justify-between px-1">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="text-xs text-blue-300 hover:text-white underline cursor-pointer py-1"
                >
                  Edit API Key or Phone Number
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
          </div>
        ) : (
          /* VIEW 2: DIRECT API KEY INPUT & CONTINUE (Primary User Flow) */
          <form onSubmit={handleContinueAndConnect} className="space-y-4">
            <div className="rounded-2xl bg-[#061022] border border-blue-500/20 p-4 sm:p-5 space-y-4">
              {/* WhatsApp Business API ID Key Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Key className="size-3.5 text-emerald-400" />
                    WhatsApp Business API ID / Key <span className="text-emerald-400">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleUseDemoKey}
                    className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 rounded-full transition cursor-pointer"
                  >
                    <Zap className="size-3 text-amber-300" />
                    <span>Use Instant Demo API Key</span>
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={apiIdKey}
                  onChange={(e) => setApiIdKey(e.target.value)}
                  placeholder="e.g. waba_live_948271039847291 or Phone Number ID"
                  className="w-full rounded-xl bg-[#050b18] border border-blue-500/30 px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-400 font-mono tracking-wide placeholder:font-sans placeholder:text-zinc-500"
                />
                <p className="text-[10px] text-blue-300/70">
                  Enter your Meta WhatsApp Business API ID Key to link your WhatsApp directly with My AI.
                </p>
              </div>

              {/* WhatsApp Phone Number */}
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

              {/* Expandable Business & Negotiation Profile */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center justify-between w-full text-xs font-semibold text-blue-300 hover:text-white transition cursor-pointer py-1"
                >
                  <span className="flex items-center gap-1.5">
                    <Building className="size-3.5 text-emerald-400" />
                    Business Profile & Subscription Plans (For AI Auto-Negotiator)
                  </span>
                  {showAdvanced ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
                </button>

                {showAdvanced && (
                  <div className="space-y-3 pt-3 border-t border-blue-500/20 mt-2 text-xs animate-in fade-in">
                    <div>
                      <label className="text-[11px] font-semibold text-blue-200/80 block mb-1">
                        Business Name
                      </label>
                      <input
                        type="text"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="e.g. My AI Pro Solutions"
                        className="w-full rounded-xl bg-[#050b18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-emerald-400"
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
                        placeholder="e.g. Starter: $19/mo, Growth: $49/mo, Enterprise: $199/mo"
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
                        placeholder="e.g. Authorized to offer 15% discount for yearly billing"
                        className="w-full rounded-xl bg-[#050b18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-emerald-400"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Permissions Summary Banner */}
            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-3.5 space-y-2 text-xs text-emerald-200">
              <span className="font-bold text-white flex items-center gap-1.5 text-xs">
                <Shield className="size-3.5 text-emerald-400" />
                Once Connected to My AI:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-emerald-100/90">
                <div className="flex items-center gap-1.5">
                  <Check className="size-3 text-emerald-400 shrink-0" />
                  <span>My AI listens to customer messages 24/7</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="size-3 text-emerald-400 shrink-0" />
                  <span>Send messages via prompt in chatbot</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="size-3 text-emerald-400 shrink-0" />
                  <span>Auto-negotiates pricing & subscription plans</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="size-3 text-emerald-400 shrink-0" />
                  <span>Reaches out to new customer numbers</span>
                </div>
              </div>
            </div>

            {/* Primary Action Button: CONTINUE */}
            <div className="flex items-center justify-between pt-2 gap-3">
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
                className="flex-1 sm:flex-initial flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#1EBE5D] via-[#25D366] to-[#25D366] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-950/40 hover:brightness-110 active:scale-[0.99] transition cursor-pointer disabled:opacity-50"
              >
                <WhatsAppLogo className="size-5 shrink-0" />
                <span>Continue & Link WhatsApp</span>
                <ArrowRight className="size-4 shrink-0" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
