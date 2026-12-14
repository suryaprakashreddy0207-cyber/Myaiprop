import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  Check,
  X,
  ExternalLink,
  Zap,
  Lock,
  RefreshCw,
  LogOut,
  Search,
  SlidersHorizontal,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import {
  SpotifyLogo,
  GmailLogo,
  GoogleDriveLogo,
  StripeLogo,
  NotionLogo,
  ZoomLogo,
  ChatGPTLogo,
  GeminiLogo,
  ElevenLabsLogo,
  ClaudeLogo,
  PerplexityLogo,
} from "@/components/icons/app-logos";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface IntegrationItem {
  id: string;
  name: string;
  descriptiveName: string;
  category: "Core Apps" | "AI Models" | "Payments" | "Productivity" | "Communication";
  description: string;
  logoComponent: React.ComponentType<{ className?: string }>;
  logoBg?: string;
  scopes: string[];
  accountPlaceholder?: string;
  authType: "OAuth 2.0" | "API Key / OAuth" | "Bearer Token";
}

export const INTEGRATIONS_LIST: IntegrationItem[] = [
  {
    id: "spotify",
    name: "Spotify",
    descriptiveName: "Spotify Audio & Music Streaming",
    category: "Core Apps",
    description: "Stream high-fidelity music, search artists, and control playback directly in chat",
    logoComponent: SpotifyLogo,
    logoBg: "bg-black",
    scopes: [
      "user-read-playback-state",
      "user-modify-playback-state",
      "playlist-read-private",
      "streaming",
    ],
    accountPlaceholder: "suryaprakashreddy0207@gmail.com",
    authType: "OAuth 2.0",
  },
  {
    id: "gmail",
    name: "Gmail",
    descriptiveName: "Google Workspace Gmail",
    category: "Communication",
    description: "Read, search, summarize unread emails, and draft professional replies",
    logoComponent: GmailLogo,
    logoBg: "bg-white",
    scopes: [
      "https://www.googleapis.com/auth/gmail.readonly",
      "https://www.googleapis.com/auth/gmail.send",
      "https://www.googleapis.com/auth/gmail.compose",
    ],
    accountPlaceholder: "suryaprakashreddy0207@gmail.com",
    authType: "OAuth 2.0",
  },
  {
    id: "google-drive",
    name: "Google Drive",
    descriptiveName: "Google Drive Cloud Workspace",
    category: "Productivity",
    description: "Search Google Docs, Sheets, Slides, and extract structured spreadsheet data",
    logoComponent: GoogleDriveLogo,
    logoBg: "bg-white",
    scopes: [
      "https://www.googleapis.com/auth/drive.file",
      "https://www.googleapis.com/auth/drive.readonly",
      "https://www.googleapis.com/auth/spreadsheets.readonly",
    ],
    accountPlaceholder: "suryaprakashreddy0207@gmail.com",
    authType: "OAuth 2.0",
  },
  {
    id: "stripe",
    name: "Stripe",
    descriptiveName: "Stripe Payments & Checkout",
    category: "Payments",
    description: "Process payments, create instant Checkout links, and view MRR metrics",
    logoComponent: StripeLogo,
    logoBg: "bg-[#635bff]",
    scopes: [
      "read_write",
      "checkout.sessions.create",
      "charges.read",
      "invoices.read",
    ],
    accountPlaceholder: "acct_1MyaiproEnterprise",
    authType: "API Key / OAuth",
  },
  {
    id: "notion",
    name: "Notion",
    descriptiveName: "Notion Workspace & Databases",
    category: "Productivity",
    description: "Sync team notes, create sprint roadmaps, and manage database records",
    logoComponent: NotionLogo,
    logoBg: "bg-white",
    scopes: [
      "pages.read",
      "databases.read_write",
      "blocks.create",
      "workspace.read",
    ],
    accountPlaceholder: "MyGen Workspace (Pro Plan)",
    authType: "OAuth 2.0",
  },
  {
    id: "zoom",
    name: "Zoom",
    descriptiveName: "Zoom Video Communications",
    category: "Communication",
    description: "Schedule instant video calls, generate meeting passcodes, and fetch summaries",
    logoComponent: ZoomLogo,
    logoBg: "bg-[#2D8CFF]",
    scopes: [
      "meeting:write",
      "user:read",
      "recording:read",
    ],
    accountPlaceholder: "suryaprakashreddy0207@gmail.com",
    authType: "OAuth 2.0",
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    descriptiveName: "OpenAI ChatGPT & GPT-4o",
    category: "AI Models",
    description: "Access OpenAI reasoning, vision models, structured JSON outputs, and functions",
    logoComponent: ChatGPTLogo,
    logoBg: "bg-black",
    scopes: [
      "chat.completions.create",
      "embeddings.create",
      "vision.analyze",
    ],
    accountPlaceholder: "OpenAI Connected (Tier 4)",
    authType: "API Key / OAuth",
  },
  {
    id: "gemini",
    name: "Google Gemini",
    descriptiveName: "Google Gemini Multimodal AI",
    category: "AI Models",
    description: "Ultra-fast Gemini 2.5 / Flash models with Google Search grounding & 1M context",
    logoComponent: GeminiLogo,
    logoBg: "bg-white",
    scopes: [
      "models.generate_content",
      "grounding.google_search",
      "multimodal.vision",
    ],
    accountPlaceholder: "Google Cloud Gemini Enterprise",
    authType: "API Key / OAuth",
  },
  {
    id: "elevenlabs",
    name: "ElevenLabs",
    descriptiveName: "ElevenLabs Voice & Audio AI",
    category: "AI Models",
    description: "Lifelike speech synthesis, custom voice cloning, and audio isolation",
    logoComponent: ElevenLabsLogo,
    logoBg: "bg-black",
    scopes: [
      "text_to_speech",
      "voice_cloning",
      "sound_effects.generate",
    ],
    accountPlaceholder: "ElevenLabs Creator Suite",
    authType: "API Key / OAuth",
  },
  {
    id: "claude",
    name: "Claude",
    descriptiveName: "Anthropic Claude 3.7",
    category: "AI Models",
    description: "High-precision code generation, deep architectural reasoning, and artifacts",
    logoComponent: ClaudeLogo,
    logoBg: "bg-[#fbf5eb]",
    scopes: [
      "messages.create",
      "tools.computer_use",
      "extended_thinking",
    ],
    accountPlaceholder: "Anthropic Workspace Organization",
    authType: "API Key / OAuth",
  },
  {
    id: "perplexity",
    name: "Perplexity AI",
    descriptiveName: "Perplexity Real-Time Search",
    category: "AI Models",
    description: "Real-time web search citations, factual grounding, and research summaries",
    logoComponent: PerplexityLogo,
    logoBg: "bg-black",
    scopes: [
      "search.web_citations",
      "grounding.academic_sources",
    ],
    accountPlaceholder: "Perplexity Pro API",
    authType: "API Key / OAuth",
  },
];

const STORAGE_KEY = "myaipro_oauth_connections";

interface PluginsDashboardProps {
  className?: string;
  onSelectIntegration?: (item: IntegrationItem) => void;
}

export function PluginsDashboard({ className, onSelectIntegration }: PluginsDashboardProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeOAuthItem, setActiveOAuthItem] = useState<IntegrationItem | null>(null);
  const [oauthModalOpen, setOauthModalOpen] = useState(false);
  const [authorizing, setAuthorizing] = useState(false);

  const [connectedMap, setConnectedMap] = useState<Record<string, boolean>>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore
    }
    return {
      spotify: true,
      gmail: true,
      "google-drive": true,
      chatgpt: true,
      gemini: true,
    };
  });

  const saveConnected = (next: Record<string, boolean>) => {
    setConnectedMap(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleOpenOAuth = (item: IntegrationItem, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setActiveOAuthItem(item);
    setOauthModalOpen(true);
    onSelectIntegration?.(item);
  };

  const handleAuthorize = async () => {
    if (!activeOAuthItem) return;
    setAuthorizing(true);
    await new Promise((res) => setTimeout(res, 750));
    const next = { ...connectedMap, [activeOAuthItem.id]: true };
    saveConnected(next);
    setAuthorizing(false);
    setOauthModalOpen(false);
    toast.success(`Successfully connected to ${activeOAuthItem.name} via OAuth 2.0!`);
  };

  const handleDisconnect = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const next = { ...connectedMap, [id]: false };
    saveConnected(next);
    toast.info(`Disconnected from ${activeOAuthItem?.name || id}`);
    setOauthModalOpen(false);
  };

  const categories = ["All", "Core Apps", "AI Models", "Payments", "Productivity", "Communication"];

  const filtered = INTEGRATIONS_LIST.filter((item) => {
    const matchesCat = selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch =
      !search.trim() ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.descriptiveName.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className={cn("w-full text-white", className)}>
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
            <Sparkles className="size-3.5" />
            <span>Integrations & OAuth Directory</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-1">
            Plugins & API Connectors
          </h2>
          <p className="text-xs text-neutral-400 mt-1 max-w-xl leading-relaxed">
            Connect Spotify, Gmail, Google Drive, Stripe, Notion, Zoom, and leading AI models (ChatGPT, Gemini, ElevenLabs, Claude, Perplexity) directly to your workspace.
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-neutral-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search integrations…"
            className="w-full rounded-full bg-neutral-900 border border-neutral-800 py-2 pl-9 pr-3 text-xs text-white placeholder-neutral-500 focus:outline-hidden focus:border-cyan-500 transition"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-5 no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition cursor-pointer",
              selectedCategory === cat
                ? "bg-white text-black shadow-md"
                : "bg-neutral-900 text-neutral-400 hover:text-white hover:bg-neutral-800 border border-neutral-800"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Integration Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.map((item) => {
          const isConnected = Boolean(connectedMap[item.id]);
          const LogoComp = item.logoComponent;

          return (
            <div
              key={item.id}
              onClick={() => handleOpenOAuth(item)}
              className="group relative flex flex-col justify-between rounded-2xl border border-neutral-800/80 bg-neutral-900/50 p-4 transition-all hover:border-neutral-700 hover:bg-neutral-900/80 hover:shadow-xl cursor-pointer"
            >
              <div>
                {/* Top Row: Logo & Status Badge */}
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div
                    className={cn(
                      "flex size-12 shrink-0 items-center justify-center rounded-2xl p-2.5 shadow-md border border-white/10 transition group-hover:scale-105",
                      item.logoBg || "bg-black"
                    )}
                  >
                    <LogoComp className="size-full object-contain" />
                  </div>

                  {isConnected ? (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400">
                      <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Connected
                    </span>
                  ) : (
                    <span className="rounded-full bg-neutral-800/80 border border-neutral-700 px-2 py-0.5 text-[10px] font-medium text-neutral-400">
                      Not Connected
                    </span>
                  )}
                </div>

                {/* Descriptive Name & Category */}
                <h3 className="text-sm font-bold text-white tracking-tight group-hover:text-cyan-300 transition">
                  {item.descriptiveName}
                </h3>
                <p className="text-[11px] text-neutral-400 mt-1 line-clamp-2 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {/* Bottom Row: Auth Type & 'Connect' Button */}
              <div className="mt-4 pt-3 border-t border-neutral-800/70 flex items-center justify-between">
                <span className="text-[10px] font-mono text-neutral-500">
                  {item.authType}
                </span>

                {isConnected ? (
                  <button
                    type="button"
                    onClick={(e) => handleOpenOAuth(item, e)}
                    className="flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition cursor-pointer"
                  >
                    <span>Manage</span>
                    <ChevronRight className="size-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => handleOpenOAuth(item, e)}
                    className="flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-xs font-bold text-black shadow-md hover:bg-neutral-200 active:scale-95 transition cursor-pointer"
                  >
                    <Zap className="size-3 fill-current" />
                    <span>Connect</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="py-12 text-center text-neutral-500 text-xs">
          No integrations found matching "{search}".
        </div>
      )}

      {/* OAUTH AUTHORIZATION MODAL */}
      {oauthModalOpen && activeOAuthItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl border border-neutral-800 bg-[#121316] p-6 text-white shadow-2xl animate-in zoom-in-95 duration-200"
          >
            {/* Close */}
            <button
              onClick={() => setOauthModalOpen(false)}
              className="absolute right-4 top-4 flex size-8 items-center justify-center rounded-full bg-neutral-900 text-neutral-400 hover:text-white hover:bg-neutral-800 transition"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>

            {/* Logo & Heading */}
            <div className="flex items-center gap-3.5 mb-4">
              <div
                className={cn(
                  "flex size-14 shrink-0 items-center justify-center rounded-2xl p-2.5 shadow-lg border border-white/10",
                  activeOAuthItem.logoBg || "bg-black"
                )}
              >
                {React.createElement(activeOAuthItem.logoComponent, {
                  className: "size-full object-contain",
                })}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  Connect {activeOAuthItem.name}
                </h3>
                <p className="text-xs text-neutral-400">
                  {activeOAuthItem.descriptiveName}
                </p>
              </div>
            </div>

            {/* Account Target */}
            <div className="rounded-2xl bg-neutral-900/80 border border-neutral-800 p-3.5 mb-4 text-xs">
              <div className="flex items-center justify-between text-neutral-400 mb-1">
                <span>Account Profile</span>
                <span className="text-cyan-400 font-mono text-[11px] flex items-center gap-1">
                  <ShieldCheck className="size-3" />
                  Verified OAuth
                </span>
              </div>
              <div className="font-semibold text-white truncate">
                {activeOAuthItem.accountPlaceholder || "suryaprakashreddy0207@gmail.com"}
              </div>
            </div>

            {/* Requested Scopes */}
            <div className="mb-5">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
                Requested Scopes & Permissions
              </h4>
              <div className="flex flex-col gap-1.5">
                {activeOAuthItem.scopes.map((scope, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 text-xs text-neutral-300"
                  >
                    <div className="mt-0.5 flex size-3.5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                      <Check className="size-2 stroke-[3]" />
                    </div>
                    <span className="font-mono text-[11px] text-neutral-300">{scope}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-3 border-t border-neutral-800">
              {connectedMap[activeOAuthItem.id] ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      toast.success(`Connection to ${activeOAuthItem.name} verified active!`);
                      setOauthModalOpen(false);
                    }}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 py-2.5 text-xs font-semibold text-white transition active:scale-98 cursor-pointer"
                  >
                    <Check className="size-3.5 text-emerald-400" />
                    <span>Active Connection</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => handleDisconnect(activeOAuthItem.id, e)}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 px-3.5 py-2.5 text-xs font-semibold text-red-400 transition active:scale-98 cursor-pointer"
                  >
                    <LogOut className="size-3.5" />
                    <span>Disconnect</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setOauthModalOpen(false)}
                    className="flex-1 rounded-xl bg-neutral-800 hover:bg-neutral-700 py-2.5 text-xs font-medium text-neutral-300 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={authorizing}
                    onClick={handleAuthorize}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 py-2.5 text-xs font-bold text-black shadow-lg transition active:scale-98 cursor-pointer"
                  >
                    <Zap className={cn("size-3.5 fill-current", authorizing && "animate-spin")} />
                    <span>{authorizing ? "Authorizing…" : "Authorize & Connect"}</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
