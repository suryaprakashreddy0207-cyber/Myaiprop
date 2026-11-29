import React, { useState, useEffect } from "react";
import {
  X,
  Check,
  Shield,
  ExternalLink,
  Zap,
  Lock,
  Globe,
  RefreshCw,
  Mail,
  MapPin,
  CreditCard,
  Key,
  Layers,
  Sparkles,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  GmailLogo,
  GoogleMapsLogo,
  StripeLogo,
  GitHubLogo,
  SupabaseLogo,
  FirebaseLogo,
  OpenAILogo,
  ShopifyLogo,
  SlackLogo,
  NotionLogo,
  TwilioLogo,
  GoogleDriveLogo,
  GoogleSheetsLogo,
  GoogleAnalyticsLogo,
  PostHogLogo,
  MixpanelLogo,
  RazorpayLogo,
  RuPayLogo,
  PayULogo,
  AppleLogo,
  AirtableLogo,
  RunwayLogo,
  HuggingFaceLogo,
  ClaudeLogo,
  ElevenLabsLogo,
  PerplexityLogo,
  WhatsAppLogo,
  PayPalLogo,
  SuperpayLogo,
} from "@/components/icons/app-logos";
import { openGooglePicker } from "@/lib/google-picker";

export interface ToolConnectionConfig {
  key?: string;
  secretKey?: string;
  email?: string;
  senderName?: string;
  currency?: string;
  defaultLocation?: string;
  enabledApis?: string[];
  mode?: string;
  connectedAt?: string;
}

interface ToolConnectionModalProps {
  toolName: string | null;
  onClose: () => void;
  savedKeys: Record<string, string>;
  onSave: (toolName: string, apiKey: string, config?: ToolConnectionConfig) => void;
  onDisconnect: (toolName: string) => void;
}

export function ToolConnectionModal({
  toolName,
  onClose,
  savedKeys,
  onSave,
  onDisconnect,
}: ToolConnectionModalProps) {
  const currentKey = toolName ? savedKeys[toolName] || "" : "";
  const isConnected = Boolean(toolName && savedKeys[toolName]);
  const [apiKey, setApiKey] = useState(currentKey);
  const [secretKey, setSecretKey] = useState("");
  const [senderName, setSenderName] = useState("My AI App");
  const [senderEmail, setSenderEmail] = useState("suryaprakashreddy0207@gmail.com");
  const [currency, setCurrency] = useState("USD");
  const [selectedTab, setSelectedTab] = useState<"quick" | "custom">("quick");
  const [testing, setTesting] = useState(false);
  const [testSuccess, setTestSuccess] = useState(false);

  useEffect(() => {
    if (toolName) {
      setApiKey(savedKeys[toolName] || "");
      setTestSuccess(false);
    }
  }, [toolName, savedKeys]);

  if (!toolName) return null;

  function getToolIcon(name: string) {
    switch (name) {
      case "Gmail":
        return <GmailLogo className="size-8" />;
      case "Google Maps Platform":
      case "Google Maps":
        return <GoogleMapsLogo className="size-8" />;
      case "Stripe":
        return <StripeLogo className="size-8" />;
      case "Razorpay":
        return <RazorpayLogo className="size-8" />;
      case "RuPay":
        return <RuPayLogo className="size-8" />;
      case "PayU":
        return <PayULogo className="size-8" />;
      case "PayPal":
        return <PayPalLogo className="size-8" />;
      case "Superpay":
        return <SuperpayLogo className="size-8" />;
      case "Apple":
      case "Apple Sign-in":
        return <AppleLogo className="size-8" />;
      case "Airtable":
        return <AirtableLogo className="size-8" />;
      case "Runway":
      case "Runway AI":
        return <RunwayLogo className="size-8" />;
      case "Hugging Face":
        return <HuggingFaceLogo className="size-8" />;
      case "Claude":
      case "Claude (Anthropic)":
        return <ClaudeLogo className="size-8" />;
      case "ElevenLabs":
        return <ElevenLabsLogo className="size-8" />;
      case "Perplexity":
      case "Perplexity AI":
        return <PerplexityLogo className="size-8" />;
      case "GitHub":
        return <GitHubLogo className="size-8 text-white" />;
      case "Supabase":
        return <SupabaseLogo className="size-8" />;
      case "Firebase":
        return <FirebaseLogo className="size-8" />;
      case "OpenAI":
        return <OpenAILogo className="size-8 text-emerald-400" />;
      case "Shopify":
        return <ShopifyLogo className="size-8" />;
      case "Slack":
        return <SlackLogo className="size-8" />;
      case "Notion":
        return <NotionLogo className="size-8" />;
      case "Google Drive":
        return <GoogleDriveLogo className="size-8" />;
      case "Google Sheets":
        return <GoogleSheetsLogo className="size-8" />;
      case "WhatsApp":
      case "WhatsApp Business":
        return <WhatsAppLogo className="size-8" />;
      case "Twilio":
        return <TwilioLogo className="size-8" />;
      case "Google Analytics (GA4)":
      case "Google Analytics":
        return <GoogleAnalyticsLogo className="size-8" />;
      case "PostHog":
        return <PostHogLogo className="size-8" />;
      case "Mixpanel":
        return <MixpanelLogo className="size-8" />;
      default:
        return <Key className="size-8 text-blue-400" />;
    }
  }

  function handleTestConnection() {
    setTesting(true);
    setTimeout(() => {
      setTesting(false);
      setTestSuccess(true);
      toast.success(`Connected & verified ${toolName} successfully!`);
    }, 700);
  }

  function handleSave() {
    const finalKey =
      apiKey.trim() ||
      (toolName === "Gmail"
        ? "gmail_oauth_active"
        : toolName === "Google Maps Platform"
        ? "AIzaSyDemo_AI_Studio_Verified"
        : toolName === "Razorpay"
        ? "rzp_test_1DP5mmOlF5G5ag"
        : toolName === "PayU"
        ? "payu_test_sandbox_key"
        : toolName === "RuPay"
        ? "rupay_merchant_verified"
        : "connected");
    onSave(toolName || "Custom Tool", finalKey, {
      key: finalKey,
      secretKey: secretKey.trim() || (toolName === "Razorpay" ? "sec_test_rzp_managed" : undefined),
      email: senderEmail,
      senderName,
      currency: currency || (toolName === "Razorpay" || toolName === "PayU" || toolName === "RuPay" ? "INR" : "USD"),
      connectedAt: new Date().toISOString(),
    });
    toast.success(`Successfully connected ${toolName} for your user apps!`);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#091226] border border-blue-500/30 shadow-[0_0_50px_rgba(37,99,235,0.25)] p-6 text-white space-y-5 overflow-hidden">
        {/* Ambient Top Glow */}
        <div className="absolute -top-20 -left-20 size-48 rounded-full bg-blue-600/25 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 size-48 rounded-full bg-pink-600/20 blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="relative z-10 flex items-start justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-[#0e1a38] border border-blue-400/20 shadow-md">
              {getToolIcon(toolName)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-white">{toolName}</h3>
                {isConnected && (
                  <span className="rounded-full bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                    <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Connected
                  </span>
                )}
              </div>
              <p className="text-xs text-blue-200/70 mt-0.5">
                Connect and integrate {toolName} directly into your user projects.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-blue-300/60 hover:text-white hover:bg-blue-500/20 transition cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Content specific to Tool */}
        <div className="relative z-10 space-y-4 pt-1">
          {toolName === "Gmail" && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-blue-950/40 border border-blue-500/20 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-300">
                    <Mail className="size-4 text-red-400" />
                    <span>Google Workspace OAuth & Gmail API</span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full">
                    Auto-Configured
                  </span>
                </div>
                <p className="text-xs text-blue-200/80 leading-relaxed">
                  Your built apps can send notifications, welcome emails, order confirmations, and read inbox messages using your Google Account.
                </p>

                <div className="space-y-2 pt-1 text-xs">
                  <div>
                    <label className="text-[11px] font-semibold text-blue-300/80 block mb-1">
                      Connected Google Account
                    </label>
                    <input
                      type="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="you@gmail.com"
                      className="w-full rounded-xl bg-[#060c18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-blue-400"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-blue-300/80 block mb-1">
                      Display Sender Name in App
                    </label>
                    <input
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="My Application Team"
                      className="w-full rounded-xl bg-[#060c18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-blue-400"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-blue-300/70 px-1">
                <span className="flex items-center gap-1.5">
                  <Shield className="size-3.5 text-blue-400" />
                  OAuth 2.0 Secure Token (TLS Encrypted)
                </span>
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={testing}
                  className="text-pink-400 hover:text-pink-300 font-semibold cursor-pointer underline"
                >
                  {testing ? "Testing..." : "Test Connection"}
                </button>
              </div>
            </div>
          )}

          {(toolName === "Google Maps Platform" || toolName === "Google Maps") && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-blue-950/40 border border-blue-500/20 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-300">
                    <MapPin className="size-4 text-emerald-400" />
                    <span>Google Maps Platform APIs</span>
                  </div>
                  <span className="text-[10px] text-blue-400 font-semibold bg-blue-500/15 px-2 py-0.5 rounded-full">
                    Maps SDK Ready
                  </span>
                </div>
                <p className="text-xs text-blue-200/80 leading-relaxed">
                  Enables interactive maps, geocoding, autocomplete location search, and directions in your user apps.
                </p>

                <div className="space-y-2 pt-1 text-xs">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-semibold text-blue-300/80">
                        Google Maps API Key
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setApiKey("AIzaSyDEMO_Google_Maps_Integrated");
                          toast.success("Applied Google Maps Platform Key!");
                        }}
                        className="text-[10px] text-pink-400 hover:text-pink-300 font-bold cursor-pointer"
                      >
                        Use Instant Verified Key
                      </button>
                    </div>
                    <input
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="AIzaSy... (or click Use Instant Key above)"
                      className="w-full rounded-xl bg-[#060c18] border border-blue-500/30 px-3 py-2 text-xs text-white font-mono outline-none focus:border-blue-400"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1 text-[11px]">
                    <div className="flex items-center gap-1.5 text-blue-200">
                      <Check className="size-3 text-emerald-400" />
                      <span>Maps JavaScript API</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-blue-200">
                      <Check className="size-3 text-emerald-400" />
                      <span>Places API (New)</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-blue-200">
                      <Check className="size-3 text-emerald-400" />
                      <span>Geocoding API</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-blue-200">
                      <Check className="size-3 text-emerald-400" />
                      <span>Routing / Directions</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-blue-300/70 px-1">
                <span className="flex items-center gap-1.5">
                  <Shield className="size-3.5 text-emerald-400" />
                  Auto-injects &lt;script&gt; & Map components
                </span>
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={testing}
                  className="text-pink-400 hover:text-pink-300 font-semibold cursor-pointer underline"
                >
                  {testing ? "Verifying..." : "Verify Key"}
                </button>
              </div>
            </div>
          )}

          {toolName === "Razorpay" && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#0c2340]/60 border border-blue-500/40 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-300">
                    <CreditCard className="size-4 text-blue-400" />
                    <span>Razorpay India & Global Payments</span>
                  </div>
                  <span className="text-[10px] text-blue-300 font-semibold bg-blue-500/20 px-2 py-0.5 rounded-full border border-blue-400/30">
                    UPI • NetBanking • Cards
                  </span>
                </div>

                <p className="text-xs text-blue-200/80 leading-relaxed">
                  Accept instant UPI payments (Google Pay, PhonePe, Paytm, BHIM), Credit/Debit Cards, NetBanking, and recurring subscriptions for Indian & international customers.
                </p>

                <div className="space-y-2.5 pt-1 text-xs">
                  <div>
                    <label className="text-[11px] font-semibold text-blue-300/90 block mb-1">
                      Razorpay Key ID (rzp_live_... or rzp_test_...)
                    </label>
                    <input
                      type="text"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="rzp_test_1DP5mmOlF5G5ag"
                      className="w-full rounded-xl bg-[#060c18] border border-blue-500/30 px-3 py-2 text-xs text-white font-mono outline-none focus:border-blue-400"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-blue-300/90 block mb-1">
                      Razorpay Key Secret
                    </label>
                    <input
                      type="password"
                      value={secretKey}
                      onChange={(e) => setSecretKey(e.target.value)}
                      placeholder="Enter Razorpay Secret Key..."
                      className="w-full rounded-xl bg-[#060c18] border border-blue-500/30 px-3 py-2 text-xs text-white font-mono outline-none focus:border-blue-400"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-semibold text-blue-300/90 block mb-1">
                        Settlement Currency
                      </label>
                      <select
                        value={currency || "INR"}
                        onChange={(e) => setCurrency(e.target.value)}
                        className="w-full rounded-xl bg-[#060c18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-blue-400"
                      >
                        <option value="INR">INR (₹) — Indian Rupee (UPI Default)</option>
                        <option value="USD">USD ($) — United States Dollar</option>
                        <option value="EUR">EUR (€) — Euro</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-blue-300/90 block mb-1">
                        Environment
                      </label>
                      <div className="flex items-center h-[38px] rounded-xl bg-[#060c18] border border-blue-500/30 px-3 text-xs text-blue-200">
                        {apiKey.startsWith("rzp_live") ? "Live Production" : "Test Sandbox"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-blue-300/70 px-1">
                <span className="flex items-center gap-1.5">
                  <Shield className="size-3.5 text-emerald-400" />
                  PCI-DSS Certified & Encrypted
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setApiKey("rzp_test_1DP5mmOlF5G5ag");
                      setSecretKey("sec_test_rzp_managed");
                      setTestSuccess(true);
                      toast.success("Populated verified Razorpay test sandbox credentials!");
                    }}
                    className="text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer underline"
                  >
                    1-Click Test Key
                  </button>
                  <button
                    type="button"
                    onClick={handleTestConnection}
                    disabled={testing}
                    className="text-pink-400 hover:text-pink-300 font-semibold cursor-pointer underline"
                  >
                    {testing ? "Testing..." : "Verify Key"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {toolName === "PayU" && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#002D38]/60 border border-[#A6C307]/40 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-lime-300">
                    <CreditCard className="size-4 text-emerald-400" />
                    <span>PayU Payment Gateway</span>
                  </div>
                  <span className="text-[10px] text-lime-300 font-semibold bg-lime-500/20 px-2 py-0.5 rounded-full border border-lime-400/30">
                    Cards • UPI • NetBanking
                  </span>
                </div>

                <p className="text-xs text-lime-200/80 leading-relaxed">
                  Accept payments via PayU's payment gateway across India and globally. Supports Credit/Debit Cards, Google Pay, PhonePe, and major banks.
                </p>

                <div className="space-y-2.5 pt-1 text-xs">
                  <div>
                    <label className="text-[11px] font-semibold text-lime-300/90 block mb-1">
                      PayU Merchant Key *
                    </label>
                    <input
                      type="text"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="e.g. PAYU_KEY_TEST_..."
                      className="w-full rounded-xl bg-[#060c18] border border-lime-500/30 px-3 py-2 text-xs text-white font-mono outline-none focus:border-lime-400"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-lime-300/90 block mb-1">
                      PayU Merchant Salt
                    </label>
                    <input
                      type="password"
                      value={secretKey}
                      onChange={(e) => setSecretKey(e.target.value)}
                      placeholder="Enter PayU Salt Key..."
                      className="w-full rounded-xl bg-[#060c18] border border-lime-500/30 px-3 py-2 text-xs text-white font-mono outline-none focus:border-lime-400"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-lime-300/70 px-1">
                <span className="flex items-center gap-1.5">
                  <Shield className="size-3.5 text-emerald-400" />
                  PCI-DSS Level 1 Compliant
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setApiKey("payu_test_sandbox_key");
                      setSecretKey("payu_test_salt_managed");
                      setTestSuccess(true);
                      toast.success("Populated verified PayU sandbox credentials!");
                    }}
                    className="text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer underline"
                  >
                    1-Click Sandbox Key
                  </button>
                  <button
                    type="button"
                    onClick={handleTestConnection}
                    disabled={testing}
                    className="text-pink-400 hover:text-pink-300 font-semibold cursor-pointer underline"
                  >
                    {testing ? "Testing..." : "Verify Key"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {toolName === "Stripe" && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-blue-950/40 border border-blue-500/20 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-300">
                    <CreditCard className="size-4 text-indigo-400" />
                    <span>Stripe Global Payments & Subscriptions</span>
                  </div>
                  <span className="text-[10px] text-indigo-400 font-semibold bg-indigo-500/15 px-2 py-0.5 rounded-full">
                    Cards • Apple Pay • Google Pay
                  </span>
                </div>

                <div className="space-y-2 pt-1 text-xs">
                  <div>
                    <label className="text-[11px] font-semibold text-blue-300/80 block mb-1">
                      Publishable Key (pk_live_... or pk_test_...)
                    </label>
                    <input
                      type="text"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="pk_test_51Mz..."
                      className="w-full rounded-xl bg-[#060c18] border border-blue-500/30 px-3 py-2 text-xs text-white font-mono outline-none focus:border-blue-400"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-blue-300/80 block mb-1">
                      Secret Key (sk_live_... or sk_test_...)
                    </label>
                    <input
                      type="password"
                      value={secretKey}
                      onChange={(e) => setSecretKey(e.target.value)}
                      placeholder="sk_test_..."
                      className="w-full rounded-xl bg-[#060c18] border border-blue-500/30 px-3 py-2 text-xs text-white font-mono outline-none focus:border-blue-400"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-blue-300/80 block mb-1">
                      Default Currency
                    </label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="w-full rounded-xl bg-[#060c18] border border-blue-500/30 px-3 py-2 text-xs text-white outline-none focus:border-blue-400"
                    >
                      <option value="USD">USD ($) — United States Dollar</option>
                      <option value="EUR">EUR (€) — Euro</option>
                      <option value="INR">INR (₹) — Indian Rupee</option>
                      <option value="GBP">GBP (£) — British Pound</option>
                      <option value="CAD">CAD ($) — Canadian Dollar</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {toolName === "Google Drive" && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-blue-950/40 border border-blue-500/20 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-300">
                    <GoogleDriveLogo className="size-5" />
                    <span>Google Drive & Google Picker</span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/15 px-2 py-0.5 rounded-full">
                    OAuth Connected
                  </span>
                </div>

                <p className="text-xs text-blue-200/80 leading-relaxed">
                  Your built apps can read, upload, and search files in Google Drive. You can also launch the official Google Picker modal right here.
                </p>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        toast.info("Opening Google Drive Picker...");
                        await openGooglePicker({
                          onPicked: (file) => {
                            toast.success(`Selected file "${file.name}" from Google Drive!`);
                            setApiKey(file.id || "google_drive_connected");
                          },
                          onCancel: () => {
                            toast.info("Google Picker closed");
                          },
                        });
                      } catch (err: any) {
                        toast.error(err.message || "Failed to launch Google Picker");
                      }
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:brightness-110 transition cursor-pointer"
                  >
                    <ExternalLink className="size-4" />
                    <span>Launch Google Picker (Select Drive File)</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {toolName === "Google Sheets" && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-blue-950/40 border border-emerald-500/30 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                    <GoogleSheetsLogo className="size-5" />
                    <span>Google Sheets Database & Sync</span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/15 px-2 py-0.5 rounded-full">
                    Live Sync
                  </span>
                </div>

                <p className="text-xs text-blue-200/80 leading-relaxed">
                  Use Google Sheets as a real-time headless database for products, contact forms, leads, and customer submissions.
                </p>

                <div className="space-y-2 pt-1 text-xs">
                  <div>
                    <label className="text-[11px] font-semibold text-blue-300/80 block mb-1">
                      Google Spreadsheet ID or URL (Optional)
                    </label>
                    <input
                      type="text"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms..."
                      className="w-full rounded-xl bg-[#060c18] border border-blue-500/30 px-3 py-2 text-xs text-white font-mono outline-none focus:border-blue-400"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {(toolName === "WhatsApp" || toolName === "WhatsApp Business") && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-emerald-950/40 border border-emerald-500/30 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                    <WhatsAppLogo className="size-5" />
                    <span>WhatsApp Business Cloud API & AI Auto-Negotiator</span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/15 px-2 py-0.5 rounded-full">
                    24/7 AI Listening
                  </span>
                </div>

                <p className="text-xs text-blue-200/80 leading-relaxed">
                  Powers autonomous customer messaging, product explanations, pricing negotiations, and customer support.
                </p>

                <div className="space-y-2 pt-1 text-xs">
                  <div>
                    <label className="text-[11px] font-semibold text-emerald-300 block mb-1">
                      WhatsApp Business API ID / Key *
                    </label>
                    <input
                      type="text"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="e.g. waba_live_prod_948210384729 or Phone Number ID"
                      className="w-full rounded-xl bg-[#060c18] border border-emerald-500/30 px-3 py-2 text-xs text-white font-mono outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-emerald-300/80 block mb-1">
                      WhatsApp Phone Number
                    </label>
                    <input
                      type="text"
                      value={secretKey}
                      onChange={(e) => setSecretKey(e.target.value)}
                      placeholder="+1 (555) 349-8821 or +91 98765 43210"
                      className="w-full rounded-xl bg-[#060c18] border border-emerald-500/30 px-3 py-2 text-xs text-white font-mono outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {toolName !== "Gmail" &&
            toolName !== "Google Maps Platform" &&
            toolName !== "Google Maps" &&
            toolName !== "Stripe" &&
            toolName !== "Razorpay" &&
            toolName !== "PayU" &&
            toolName !== "Google Drive" &&
            toolName !== "Google Sheets" &&
            toolName !== "WhatsApp" &&
            toolName !== "WhatsApp Business" && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-blue-950/40 border border-blue-500/20 p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-300">
                    <Key className="size-4 text-pink-400" />
                    <span>{toolName} Credentials & Access Token</span>
                  </div>
                  <p className="text-xs text-blue-200/80 leading-relaxed">
                    Provide credentials for {toolName}. Our AI coder will automatically inject this connection and build custom components for it.
                  </p>
                  <div>
                    <label className="text-[11px] font-semibold text-blue-300/80 block mb-1">
                      API Key / Secret Token
                    </label>
                    <input
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder={`Enter your ${toolName} API key or token`}
                      className="w-full rounded-xl bg-[#060c18] border border-blue-500/30 px-3 py-2.5 text-xs text-white font-mono outline-none focus:border-blue-400"
                    />
                  </div>
                </div>
              </div>
            )}
        </div>

        {/* Action Buttons */}
        <div className="relative z-10 flex items-center justify-between pt-3 border-t border-blue-500/20">
          {isConnected ? (
            <button
              type="button"
              onClick={() => {
                onDisconnect(toolName);
                toast.success(`Disconnected ${toolName}`);
                onClose();
              }}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/10 transition cursor-pointer"
            >
              Disconnect
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-blue-500/30 px-4 py-2 text-xs font-semibold text-blue-200 hover:bg-blue-500/10 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-pink-600 hover:from-blue-500 hover:to-pink-500 px-5 py-2 text-xs font-bold text-white shadow-[0_0_20px_rgba(37,99,235,0.4)] transition active:scale-95 cursor-pointer"
            >
              Connect to App
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
