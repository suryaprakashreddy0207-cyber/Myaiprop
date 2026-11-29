import { useState, useMemo } from "react";
import {
  ChevronLeft,
  X,
  Search,
  Check,
  Plus,
  Sparkles,
  Bot,
  LogIn,
  CreditCard,
  MessageSquare,
  Bell,
  Mail,
  Phone,
  ShieldCheck,
  DollarSign,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  OpenAILogo,
  StripeLogo,
  GitHubLogo,
  SupabaseLogo,
  FirebaseLogo,
  SlackLogo,
  NotionLogo,
  ShopifyLogo,
  GoogleDriveLogo,
  GoogleSheetsLogo,
  GoogleMapsLogo,
  GoogleAnalyticsLogo,
  PostHogLogo,
  MixpanelLogo,
  TwilioLogo,
  GmailLogo,
  SpotifyLogo,
  ZoomLogo,
  AppleLogo,
  ApplePayLogo,
  AppleCarLogo,
  PayPalLogo,
  RunwayLogo,
  AirtableLogo,
  LinearLogo,
  RazorpayLogo,
  RuPayLogo,
  PayULogo,
  HuggingFaceLogo,
  GeminiLogo,
  ElevenLabsLogo,
  ClaudeLogo,
  PerplexityLogo,
  WhatsAppLogo,
  SuperpayLogo,
} from "@/components/icons/app-logos";

export interface ConnectorItem {
  id: string;
  name: string;
  category:
    | "Payments"
    | "AI"
    | "Login"
    | "Database"
    | "Development"
    | "Communication"
    | "Productivity"
    | "Analytics"
    | "Maps & Location";
  description: string;
  iconBg?: string;
  iconType: string;
  questions: {
    question: string;
    placeholder: string;
    help?: string;
    options?: string[];
    isSecret?: boolean;
    defaultValue?: string;
  }[];
}

export const AVAILABLE_CONNECTORS: ConnectorItem[] = [
  {
    id: "google-login",
    name: "Google Login",
    category: "Login",
    description: "One-tap Google authentication for web and mobile",
    iconType: "google",
    iconBg: "bg-white",
    questions: [
      {
        question: "Configure Google Sign-In for your application:",
        placeholder: "Enter optional Google OAuth Client ID (or leave blank to use managed zero-config login)",
        help: "Users can click 'Sign in with Google' seamlessly on web and mobile.",
        options: ["Use Managed Zero-Config Google Login", "Provide Custom Google Client ID"],
      },
    ],
  },
  {
    id: "apple-signin",
    name: "Apple Sign-in",
    category: "Login",
    description: "Seamless sign-in via Apple for your apps",
    iconType: "apple",
    iconBg: "bg-zinc-100 dark:bg-zinc-800",
    questions: [
      {
        question: "Enter your Apple Services ID / Client ID:",
        placeholder: "com.example.app.service",
        help: "Allows one-tap Apple authentication with Face ID / Touch ID.",
      },
    ],
  },
  {
    id: "apple-car",
    name: "Apple Car / CarPlay",
    category: "Maps & Location",
    description: "In-vehicle dashboard HUD, CarPlay navigation, audio controls & EV telemetry",
    iconType: "applecar",
    iconBg: "bg-blue-950",
    questions: [
      {
        question: "Configure Apple Car / CarPlay integration:",
        placeholder: "com.example.carplay.app",
        help: "Adds CarPlay scene routing, turn-by-turn vehicle UI, and media playback cards.",
        options: ["Navigation & EV Dashboard UI", "Audio & Voice Assistant Mode"],
      },
    ],
  },
  {
    id: "apple-pay",
    name: "Apple Pay",
    category: "Payments",
    description: "One-tap Face ID & Touch ID checkout via Apple Wallet on web and mobile",
    iconType: "applepay",
    iconBg: "bg-zinc-950",
    questions: [
      {
        question: "Enter your Apple Merchant ID:",
        placeholder: "merchant.com.yourapp",
        help: "Enables native Apple Pay sheets and tokenized express checkout.",
      },
    ],
  },
  {
    id: "gemini-ai",
    name: "Gemini AI Models",
    category: "AI",
    description: "Enable AI in your applications using Gemini",
    iconType: "gemini",
    iconBg: "bg-indigo-50 dark:bg-indigo-950/60",
    questions: [
      {
        question: "Enter your Google Gemini API Key:",
        placeholder: "AIzaSy...",
        help: "Powers real-time reasoning, vision multimodal analysis, and generation.",
        isSecret: true,
      },
      {
        question: "Select default Gemini model capability tier:",
        placeholder: "gemini-4-hydrogen or gemini-4-neon",
        options: ["Gemini 4 Hydrogen (Ultra-fast)", "Gemini 4 Neon (Deep reasoning)", "Gemini 3.1 Flash Lite"],
      },
    ],
  },
  {
    id: "elevenlabs",
    name: "ElevenLabs",
    category: "AI",
    description: "Read text aloud in a cloned voice, or transcribe audio",
    iconType: "elevenlabs",
    iconBg: "bg-zinc-100 dark:bg-zinc-800",
    questions: [
      {
        question: "Enter your ElevenLabs API Key:",
        placeholder: "sk_...",
        help: "Enables ultra-realistic text-to-speech audio and voice cloning.",
        isSecret: true,
      },
    ],
  },
  {
    id: "claude-ai",
    name: "Claude AI Models",
    category: "AI",
    description: "Enable AI in your applications using Claude",
    iconType: "claude",
    iconBg: "bg-amber-100/80 dark:bg-amber-950/50",
    questions: [
      {
        question: "Enter your Anthropic Claude API Key:",
        placeholder: "sk-ant-...",
        help: "Access Claude 3.5 Sonnet, Claude 3.7 Sonnet, and Haiku models.",
        isSecret: true,
      },
    ],
  },
  {
    id: "chatgpt-ai",
    name: "ChatGPT AI Models",
    category: "AI",
    description: "Enable AI in your applications using ChatGPT",
    iconType: "openai",
    iconBg: "bg-zinc-100 dark:bg-zinc-850",
    questions: [
      {
        question: "Enter your OpenAI ChatGPT API Key:",
        placeholder: "sk-proj-...",
        help: "Connects GPT-4o, GPT-4o mini, and OpenAI embeddings.",
        isSecret: true,
      },
    ],
  },
  {
    id: "perplexity",
    name: "Perplexity",
    category: "AI",
    description: "Search the web and get sourced answers in your app",
    iconType: "perplexity",
    iconBg: "bg-zinc-900 text-white",
    questions: [
      {
        question: "Enter your Perplexity API Key:",
        placeholder: "pplx-...",
        help: "Live web search and cited answers powered by Sonar models.",
        isSecret: true,
      },
    ],
  },
  {
    id: "huggingface",
    name: "Hugging Face",
    category: "AI",
    description: "Import AI spaces, Transformers models & datasets directly into your app",
    iconType: "huggingface",
    iconBg: "bg-[#FFD21E]",
    questions: [
      {
        question: "Enter your Hugging Face User Access Token (Optional):",
        placeholder: "hf_...",
        help: "Allows importing private Spaces and executing inference with high rate limits.",
        isSecret: true,
      },
      {
        question: "Default Hugging Face Space or Model URL:",
        placeholder: "https://huggingface.co/spaces/owner/name or owner/model",
      },
    ],
  },
  {
    id: "razorpay",
    name: "Razorpay",
    category: "Payments",
    description: "Accept payments via UPI, cards and net-banking in India",
    iconType: "razorpay",
    iconBg: "bg-blue-50 dark:bg-blue-950/50",
    questions: [
      {
        question: "Enter your Razorpay Key ID:",
        placeholder: "rzp_live_... or rzp_test_...",
        help: "Enables instant checkout with Google Pay, PhonePe, Paytm & cards.",
      },
      {
        question: "Enter your Razorpay Key Secret:",
        placeholder: "Key Secret",
        help: "Used on the backend to verify webhook signatures.",
        isSecret: true,
      },
    ],
  },
  {
    id: "rupay",
    name: "RuPay",
    category: "Payments",
    description: "Accept RuPay cards & debit payments",
    iconType: "rupay",
    iconBg: "bg-blue-900",
    questions: [
      {
        question: "Enter your RuPay / Gateway Merchant ID:",
        placeholder: "RUPAY_MERCHANT_...",
        help: "Accept national RuPay credit and debit cards across India.",
      },
    ],
  },
  {
    id: "payu",
    name: "PayU",
    category: "Payments",
    description: "Accept cards, UPI & NetBanking via PayU India & Global",
    iconType: "payu",
    iconBg: "bg-[#002D38]",
    questions: [
      {
        question: "Enter your PayU Merchant Key:",
        placeholder: "PayU Merchant Key",
        help: "Found in your PayU Dashboard under Account Settings.",
      },
      {
        question: "Enter your PayU Merchant Salt:",
        placeholder: "PayU Merchant Salt",
        help: "Used for hash generation and payment verification.",
        isSecret: true,
      },
    ],
  },
  {
    id: "paypal",
    name: "PayPal",
    category: "Payments",
    description: "Accept payments",
    iconType: "paypal",
    iconBg: "bg-blue-50 dark:bg-blue-950/50",
    questions: [
      {
        question: "Enter your PayPal Client ID:",
        placeholder: "AeA2X...",
        help: "Provides global PayPal checkout and debit/credit card processing.",
      },
    ],
  },
  {
    id: "superpay",
    name: "Superpay",
    category: "Payments",
    description: "Next-gen instant checkout, card processing, and smart payment routing",
    iconType: "superpay",
    iconBg: "bg-zinc-950",
    questions: [
      {
        question: "Enter your Superpay Merchant Key:",
        placeholder: "sp_live_...",
        help: "Powers ultra-fast one-click checkout and seamless payment verification.",
        isSecret: true,
      },
    ],
  },
  {
    id: "revenuecat",
    name: "RevenueCat",
    category: "Payments",
    description: "In-app subscriptions for mobile apps",
    iconType: "revenuecat",
    iconBg: "bg-rose-50 dark:bg-rose-950/50",
    questions: [
      {
        question: "Enter your RevenueCat Public API Key:",
        placeholder: "appl_... or goog_...",
        help: "Seamless in-app purchases and subscription entitlement tracking.",
      },
    ],
  },
  {
    id: "whatsapp",
    name: "WhatsApp Business",
    category: "Communication",
    description: "24/7 AI messaging, customer auto-replies, and sales negotiations",
    iconType: "whatsapp",
    iconBg: "bg-emerald-50 dark:bg-emerald-950/50",
    questions: [
      {
        question: "Enter your WhatsApp Phone Number or Phone Number ID:",
        placeholder: "+1 (555) 349-8821 or 106543987123456",
        help: "Powers real-time WhatsApp customer replies, catalog questions, and auto-negotiation.",
      },
      {
        question: "Enter your Meta WhatsApp Access Token (Optional):",
        placeholder: "EAAK... (or leave blank to use managed zero-config WhatsApp Cloud Sandbox)",
        isSecret: true,
      },
    ],
  },
  {
    id: "twilio",
    name: "Twilio",
    category: "Communication",
    description: "Send text messages and verify phone numbers",
    iconType: "twilio",
    iconBg: "bg-red-50 dark:bg-red-950/50",
    questions: [
      {
        question: "Enter your Twilio Account SID:",
        placeholder: "AC...",
        help: "Found in your Twilio Console dashboard.",
      },
      {
        question: "Enter your Twilio Auth Token:",
        placeholder: "Auth Token",
        isSecret: true,
      },
      {
        question: "Enter your Twilio Phone Number:",
        placeholder: "+1 555 123 4567",
      },
    ],
  },
  {
    id: "sendgrid",
    name: "SendGrid",
    category: "Communication",
    description: "Send emails from your own SendGrid account",
    iconType: "sendgrid",
    iconBg: "bg-blue-50 dark:bg-blue-950/50",
    questions: [
      {
        question: "Enter your SendGrid API Key:",
        placeholder: "SG....",
        help: "Transactional emails, receipts, and user notifications.",
        isSecret: true,
      },
      {
        question: "Enter your Verified Sender Email address:",
        placeholder: "noreply@yourdomain.com",
      },
    ],
  },
  {
    id: "spotify",
    name: "Spotify",
    category: "Communication",
    description: "Stream high-fidelity music, search artists, and control audio playback",
    iconType: "spotify",
    iconBg: "bg-black",
    questions: [
      {
        question: "Configure Spotify Web Playback authorization:",
        placeholder: "OAuth 2.0 managed connection active",
        help: "Allows playing audio tracks, searching albums, and managing playlists.",
        options: ["Use Managed One-Tap Spotify Login", "Provide Custom Spotify Client ID"],
      },
    ],
  },
  {
    id: "zoom",
    name: "Zoom",
    category: "Communication",
    description: "Schedule instant video calls, generate meeting passcodes, and fetch summaries",
    iconType: "zoom",
    iconBg: "bg-blue-500",
    questions: [
      {
        question: "Configure Zoom Video API authorization:",
        placeholder: "OAuth 2.0 Client credentials",
        help: "Creates instant video call rooms and calendar invites.",
      },
    ],
  },
  {
    id: "stripe",
    name: "Stripe",
    category: "Payments",
    description: "Accept card payments, Apple Pay, Google Pay, and subscription billing",
    iconType: "stripe",
    iconBg: "bg-indigo-50 dark:bg-indigo-950/50",
    questions: [
      {
        question: "Enter your Stripe Publishable Key:",
        placeholder: "pk_live_... or pk_test_...",
        help: "Powers checkout forms and payment sheets directly in the user browser.",
      },
      {
        question: "Enter your Stripe Secret Key:",
        placeholder: "sk_live_... or sk_test_...",
        isSecret: true,
      },
    ],
  },
  {
    id: "github",
    name: "GitHub",
    category: "Development",
    description: "Push project code, commit branches, and configure auto-deployments",
    iconType: "github",
    iconBg: "bg-zinc-900 text-white",
    questions: [
      {
        question: "Enter your GitHub Personal Access Token:",
        placeholder: "ghp_...",
        help: "Allows pushing repositories, syncing branches, and committing code.",
        isSecret: true,
      },
    ],
  },
  {
    id: "supabase",
    name: "Supabase",
    category: "Database",
    description: "Postgres database, user authentication, and realtime websocket subscriptions",
    iconType: "supabase",
    iconBg: "bg-emerald-50 dark:bg-emerald-950/50",
    questions: [
      {
        question: "Enter your Supabase Project URL:",
        placeholder: "https://your-project.supabase.co",
      },
      {
        question: "Enter your Supabase Anon Key:",
        placeholder: "eyJhbGciOi...",
        isSecret: true,
      },
    ],
  },
  {
    id: "firebase",
    name: "Firebase",
    category: "Database",
    description: "Firestore NoSQL database, Google Auth, and Cloud Storage",
    iconType: "firebase",
    iconBg: "bg-amber-50 dark:bg-amber-950/50",
    questions: [
      {
        question: "Enter your Firebase Project ID:",
        placeholder: "my-applet-project",
      },
    ],
  },
  {
    id: "slack",
    name: "Slack",
    category: "Communication",
    description: "Send automated messages and alert notifications into your Slack workspace channels",
    iconType: "slack",
    iconBg: "bg-zinc-100 dark:bg-zinc-800",
    questions: [
      {
        question: "Enter your Slack Webhook URL or Bot Token:",
        placeholder: "https://hooks.slack.com/services/...",
        isSecret: true,
      },
    ],
  },
  {
    id: "notion",
    name: "Notion",
    category: "Productivity",
    description: "Read, create, and sync Notion pages, databases, and task boards",
    iconType: "notion",
    iconBg: "bg-zinc-100 dark:bg-zinc-800",
    questions: [
      {
        question: "Enter your Notion Integration Token:",
        placeholder: "secret_...",
        isSecret: true,
      },
    ],
  },
  {
    id: "shopify",
    name: "Shopify",
    category: "Payments",
    description: "Sync e-commerce catalog, products, cart checkout, and customer orders",
    iconType: "shopify",
    iconBg: "bg-emerald-50 dark:bg-emerald-950/50",
    questions: [
      {
        question: "Enter your Shopify Store Domain:",
        placeholder: "your-store.myshopify.com",
      },
      {
        question: "Enter your Storefront Access Token:",
        placeholder: "shpat_...",
        isSecret: true,
      },
    ],
  },
  {
    id: "google-drive",
    name: "Google Drive",
    category: "Productivity",
    description: "Upload, download, and manage files in Google Cloud storage",
    iconType: "gdrive",
    iconBg: "bg-blue-50 dark:bg-blue-950/50",
    questions: [
      {
        question: "Configure Google Drive access permissions:",
        placeholder: "Select read-only or read/write file access",
        options: ["Read & Write Application Files", "Read-Only Access"],
      },
    ],
  },
  {
    id: "google-sheets",
    name: "Google Sheets",
    category: "Database",
    description: "Use Google Sheets as a live database, CRM, and real-time data table",
    iconType: "gsheets",
    iconBg: "bg-emerald-50 dark:bg-emerald-950/50",
    questions: [
      {
        question: "Enter your Google Spreadsheet ID or URL:",
        placeholder: "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms",
      },
    ],
  },
  {
    id: "google-maps",
    name: "Google Maps Platform",
    category: "Maps & Location",
    description: "Interactive Maps, Geocoding, Places Autocomplete, and Directions APIs",
    iconType: "gmaps",
    iconBg: "bg-white",
    questions: [
      {
        question: "Enter your Google Maps API Key:",
        placeholder: "AIzaSy...",
        help: "Enables interactive Google Maps, markers, routing, and places lookup.",
        isSecret: true,
      },
    ],
  },
  {
    id: "gmail",
    name: "Gmail",
    category: "Communication",
    description: "Send automated emails, read user messages, and manage mail threads",
    iconType: "gmail",
    iconBg: "bg-red-50 dark:bg-red-950/50",
    questions: [
      {
        question: "Configure Gmail integration mode:",
        placeholder: "Send emails on user actions and notifications",
        options: ["Send Transactional Emails Only", "Full Gmail Access"],
      },
    ],
  },
  {
    id: "ga4",
    name: "Google Analytics (GA4)",
    category: "Analytics",
    description: "Track user traffic, events, pageviews, and retention in real-time",
    iconType: "ga4",
    iconBg: "bg-amber-50 dark:bg-amber-950/50",
    questions: [
      {
        question: "Enter your GA4 Measurement ID:",
        placeholder: "G-XXXXXXXXXX",
      },
    ],
  },
  {
    id: "posthog",
    name: "PostHog",
    category: "Analytics",
    description: "Product analytics, session replays, and feature flags",
    iconType: "posthog",
    iconBg: "bg-yellow-50 dark:bg-yellow-950/50",
    questions: [
      {
        question: "Enter your PostHog Project API Key:",
        placeholder: "phc_...",
        isSecret: true,
      },
    ],
  },
  {
    id: "mixpanel",
    name: "Mixpanel",
    category: "Analytics",
    description: "User behavioral analytics and conversion funnel analysis",
    iconType: "mixpanel",
    iconBg: "bg-purple-50 dark:bg-purple-950/50",
    questions: [
      {
        question: "Enter your Mixpanel Project Token:",
        placeholder: "Token",
        isSecret: true,
      },
    ],
  },
  {
    id: "runway-ai",
    name: "Runway AI",
    category: "AI",
    description: "Generate video motion, creative styling, and cinematic transforms",
    iconType: "runway",
    iconBg: "bg-[#ccff00]/15",
    questions: [
      {
        question: "Enter your Runway API Key:",
        placeholder: "key_...",
        isSecret: true,
      },
    ],
  },
  {
    id: "airtable",
    name: "Airtable",
    category: "Database",
    description: "Relational database, CRM tables, and spreadsheet automation",
    iconType: "airtable",
    iconBg: "bg-emerald-50 dark:bg-emerald-950/40",
    questions: [
      {
        question: "Enter your Airtable Personal Access Token:",
        placeholder: "pat...",
        isSecret: true,
      },
      {
        question: "Enter your Base ID:",
        placeholder: "app...",
      },
    ],
  },
  {
    id: "linear",
    name: "Linear",
    category: "Development",
    description: "Issue tracking, cycle management, and roadmaps",
    iconType: "linear",
    iconBg: "bg-indigo-50 dark:bg-indigo-950/40",
    questions: [
      {
        question: "Enter your Linear API Key:",
        placeholder: "lin_api_...",
        isSecret: true,
      },
    ],
  },
];

interface ConnectorsModalProps {
  isOpen?: boolean;
  open?: boolean;
  onClose: () => void;
  addedConnectorIds?: string[];
  onAddConnector: (connector: ConnectorItem) => void;
}

export function ConnectorsModal({
  isOpen,
  open,
  onClose,
  addedConnectorIds = [],
  onAddConnector,
}: ConnectorsModalProps) {
  const isVisible = Boolean(isOpen ?? open);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [search, setSearch] = useState("");

  const categories = [
    "All",
    "Payments",
    "AI",
    "Login",
    "Database",
    "Development",
    "Communication",
    "Productivity",
    "Analytics",
    "Maps & Location",
  ];

  const filteredItems = useMemo(() => {
    return AVAILABLE_CONNECTORS.filter((item) => {
      if (activeCategory !== "All" && item.category !== activeCategory) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activeCategory, search]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4 animate-in fade-in duration-200">
      {/* Outer sheet container matching user screenshots */}
      <div className="relative flex flex-col w-full max-w-lg max-h-[88vh] rounded-t-[32px] sm:rounded-[32px] bg-white dark:bg-[#111625] text-zinc-900 dark:text-zinc-100 shadow-2xl overflow-hidden font-sans border border-zinc-200 dark:border-blue-900/40">
        {/* Top Header with Back arrow, title, Close button */}
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/80 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition cursor-pointer"
            aria-label="Back"
          >
            <ChevronLeft className="size-5" />
          </button>

          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            Connectors
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition cursor-pointer"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Content body with search and filter pills */}
        <div className="flex flex-col overflow-y-auto px-5 pt-4 pb-6 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
              Connectors
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Connect popular services to unlock more features for your app.
            </p>
          </div>

          {/* Search Bar */}
          <div className="relative flex items-center">
            <Search className="absolute left-3.5 size-4 text-zinc-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/70 pl-9 pr-4 py-2.5 text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition cursor-pointer",
                    active
                      ? "bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-xs"
                      : "bg-zinc-100 dark:bg-zinc-800/70 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700",
                  )}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Items List matching cards in screenshot */}
          <div className="space-y-3 pt-1">
            {filteredItems.length === 0 ? (
              <div className="py-10 text-center text-xs text-zinc-400">
                No connectors found for "{search}"
              </div>
            ) : (
              filteredItems.map((item) => {
                const isAdded = addedConnectorIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-3.5 shadow-xs hover:border-zinc-300 dark:hover:border-zinc-700 transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Icon */}
                      <div
                        className={cn(
                          "flex size-12 shrink-0 items-center justify-center rounded-2xl overflow-hidden font-bold shadow-xs p-0.5",
                          item.iconBg || "bg-zinc-100 dark:bg-zinc-800",
                        )}
                      >
                        {item.iconType === "google" && (
                          <svg className="size-6" viewBox="0 0 24 24">
                            <path
                              fill="#4285F4"
                              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            />
                            <path
                              fill="#34A853"
                              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            />
                            <path
                              fill="#FBBC05"
                              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                            />
                            <path
                              fill="#EA4335"
                              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                            />
                          </svg>
                        )}
                        {item.iconType === "apple" && <AppleLogo className="size-full" />}
                        {item.iconType === "applecar" && <AppleCarLogo className="size-full" />}
                        {item.iconType === "applepay" && <ApplePayLogo className="size-full" />}
                        {item.iconType === "bell" && <Bell className="size-6 text-white" />}
                        {item.iconType === "gemini" && <GeminiLogo className="size-full" />}
                        {item.iconType === "elevenlabs" && <ElevenLabsLogo className="size-full" />}
                        {item.iconType === "claude" && <ClaudeLogo className="size-full" />}
                        {item.iconType === "openai" && <OpenAILogo className="size-full" />}
                        {item.iconType === "perplexity" && <PerplexityLogo className="size-full" />}
                        {item.iconType === "huggingface" && <HuggingFaceLogo className="size-full" />}
                        {item.iconType === "razorpay" && <RazorpayLogo className="size-full" />}
                        {item.iconType === "rupay" && <RuPayLogo className="size-full" />}
                        {item.iconType === "payu" && <PayULogo className="size-full" />}
                        {item.iconType === "paypal" && <PayPalLogo className="size-full" />}
                        {item.iconType === "superpay" && <SuperpayLogo className="size-full" />}
                        {item.iconType === "runway" && <RunwayLogo className="size-full" />}
                        {item.iconType === "airtable" && <AirtableLogo className="size-full" />}
                        {item.iconType === "linear" && <LinearLogo className="size-full" />}
                        {item.iconType === "revenuecat" && (
                          <span className="text-red-500 font-bold text-sm">RC</span>
                        )}
                        {item.iconType === "whatsapp" && <WhatsAppLogo className="size-full" />}
                        {item.iconType === "twilio" && <TwilioLogo className="size-full" />}
                        {item.iconType === "sendgrid" && (
                          <Mail className="size-6 text-blue-600 dark:text-blue-400" />
                        )}
                        {item.iconType === "stripe" && <StripeLogo className="size-full" />}
                        {item.iconType === "github" && <GitHubLogo className="size-full text-white" />}
                        {item.iconType === "supabase" && <SupabaseLogo className="size-full" />}
                        {item.iconType === "firebase" && <FirebaseLogo className="size-full" />}
                        {item.iconType === "slack" && <SlackLogo className="size-full" />}
                        {item.iconType === "notion" && <NotionLogo className="size-full" />}
                        {item.iconType === "shopify" && <ShopifyLogo className="size-full" />}
                        {item.iconType === "gdrive" && <GoogleDriveLogo className="size-full" />}
                        {item.iconType === "gsheets" && <GoogleSheetsLogo className="size-full" />}
                        {item.iconType === "gmaps" && <GoogleMapsLogo className="size-full" />}
                        {item.iconType === "gmail" && <GmailLogo className="size-full" />}
                        {item.iconType === "ga4" && <GoogleAnalyticsLogo className="size-full" />}
                        {item.iconType === "posthog" && <PostHogLogo className="size-full" />}
                        {item.iconType === "mixpanel" && <MixpanelLogo className="size-full" />}
                        {item.iconType === "spotify" && <SpotifyLogo className="size-full" />}
                        {item.iconType === "zoom" && <ZoomLogo className="size-full" />}
                      </div>

                      {/* Text */}
                      <div className="truncate">
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                          {item.name}
                        </h4>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    {/* Add button */}
                    <button
                      type="button"
                      onClick={() => {
                        onAddConnector(item);
                        onClose();
                      }}
                      className={cn(
                        "flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold shrink-0 transition cursor-pointer",
                        isAdded
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                          : "border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-700 shadow-xs",
                      )}
                    >
                      {isAdded ? (
                        <>
                          <Check className="size-3.5" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <Plus className="size-3.5 text-zinc-500 dark:text-zinc-400" />
                          <span>Add</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
