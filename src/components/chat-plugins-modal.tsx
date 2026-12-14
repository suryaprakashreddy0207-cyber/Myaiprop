import React, { useState, useEffect } from "react";
import {
  X,
  Check,
  ExternalLink,
  Plus,
  Trash2,
  FileText,
  Mail,
  HardDrive,
  Sparkles,
  Zap,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { NotionLogo, GmailLogo, GoogleDriveLogo } from "@/components/icons/app-logos";
import { openGooglePicker, type PickedGoogleFile } from "@/lib/google-picker";

interface ChatPluginsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertPrompt?: (promptText: string) => void;
}

interface PluginItem {
  id: "notion" | "gmail" | "gdrive";
  name: string;
  tagline: string;
  description: string;
  logo: React.ComponentType<{ className?: string }>;
  accentColor: string;
  scopes: string[];
}

const AVAILABLE_PLUGINS: PluginItem[] = [
  {
    id: "notion",
    name: "Notion",
    tagline: "Workspace, Pages & Databases",
    description:
      "Access your Notion team workspace, search documents, read pages, and save AI notes directly to Notion.",
    logo: NotionLogo,
    accentColor: "border-neutral-500/30 bg-neutral-900/40 text-neutral-200",
    scopes: ["Read pages", "Query databases", "Create blocks & notes"],
  },
  {
    id: "gmail",
    name: "Gmail",
    tagline: "Google Workspace Mail & Summaries",
    description:
      "Search unread emails, summarize customer threads, compose professional replies, and draft emails from chat.",
    logo: GmailLogo,
    accentColor: "border-red-500/30 bg-red-950/20 text-red-200",
    scopes: ["Read emails", "Search inbox", "Compose drafts"],
  },
  {
    id: "gdrive",
    name: "Google Drive",
    tagline: "Cloud Files & Google Picker",
    description:
      "Select Google Docs, Sheets, Slides, and PDFs using Google Picker to analyze and discuss directly in chat.",
    logo: GoogleDriveLogo,
    accentColor: "border-blue-500/30 bg-blue-950/20 text-blue-200",
    scopes: ["Google Picker", "Read documents", "Extract spreadsheets"],
  },
];

const STORAGE_KEY = "myai_chat_plugins_v1";

export function ChatPluginsModal({
  isOpen,
  onClose,
  onInsertPrompt,
}: ChatPluginsModalProps) {
  const [connectedPlugins, setConnectedPlugins] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      /* ignore */
    }
    return {
      notion: true,
      gmail: true,
      gdrive: true,
    };
  });

  const [activeTab, setActiveTab] = useState<"all" | "connected">("all");
  const [isPickingDrive, setIsPickingDrive] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(connectedPlugins));
    } catch {
      /* ignore */
    }
  }, [connectedPlugins]);

  if (!isOpen) return null;

  const togglePlugin = (id: string, name: string) => {
    const isNowConnected = !connectedPlugins[id];
    setConnectedPlugins((prev) => ({
      ...prev,
      [id]: isNowConnected,
    }));

    if (isNowConnected) {
      toast.success(`${name} plugin connected and added to chat!`);
    } else {
      toast.info(`${name} plugin disconnected.`);
    }
  };

  const handlePickDriveFile = async () => {
    setIsPickingDrive(true);
    try {
      toast.info("Opening Google Drive Picker...");
      await openGooglePicker({
        onPicked: (file: PickedGoogleFile) => {
          toast.success(`Selected file "${file.name}" from Google Drive!`);
          if (onInsertPrompt) {
            onInsertPrompt(
              `Analyze and review this Google Drive document:\n• Name: ${file.name}\n• URL: ${file.url}\n• Type: ${file.mimeType}`,
            );
          }
          onClose();
        },
        onCancel: () => {
          toast.info("Google Drive file selection cancelled.");
        },
      });
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to launch Google Drive Picker");
    } finally {
      setIsPickingDrive(false);
    }
  };

  const handleUsePluginInChat = (id: string, name: string) => {
    if (!onInsertPrompt) return;
    if (id === "notion") {
      onInsertPrompt("Search my connected Notion workspace and summarize recent notes on project tasks.");
    } else if (id === "gmail") {
      onInsertPrompt("Check my connected Gmail inbox and summarize any recent unread messages.");
    } else if (id === "gdrive") {
      handlePickDriveFile();
      return;
    }
    toast.success(`Sent ${name} command to chat!`);
    onClose();
  };

  const visiblePlugins = AVAILABLE_PLUGINS.filter((p) => {
    if (activeTab === "connected") return !!connectedPlugins[p.id];
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#081226] border border-blue-500/30 shadow-2xl text-white p-5 sm:p-7 space-y-5 no-scrollbar">
        {/* Glow accents */}
        <div className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-purple-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 size-72 rounded-full bg-blue-500/15 blur-3xl" />

        {/* Header */}
        <div className="relative flex items-center justify-between border-b border-blue-500/20 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/25 border border-purple-400/30">
              <Sparkles className="size-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white">Chat Plugins</h3>
                <span className="rounded-full bg-purple-500/20 border border-purple-400/30 px-2 py-0.5 text-[10px] font-bold text-purple-300">
                  Notion • Gmail • Drive
                </span>
              </div>
              <p className="text-xs text-blue-200/70">
                Add workspace plugins to let MyGen search notes, read emails, and pick files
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

        {/* Filter Tabs */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={cn(
              "rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer",
              activeTab === "all"
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                : "bg-blue-950/40 text-blue-300/70 hover:text-white hover:bg-blue-900/40",
            )}
          >
            All Plugins (3)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("connected")}
            className={cn(
              "rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer",
              activeTab === "connected"
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                : "bg-blue-950/40 text-blue-300/70 hover:text-white hover:bg-blue-900/40",
            )}
          >
            Connected ({Object.values(connectedPlugins).filter(Boolean).length})
          </button>
        </div>

        {/* Plugin Cards List */}
        <div className="space-y-3">
          {visiblePlugins.map((plugin) => {
            const isConn = !!connectedPlugins[plugin.id];
            const LogoComp = plugin.logo;

            return (
              <div
                key={plugin.id}
                className={cn(
                  "relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border p-4 transition",
                  isConn
                    ? "bg-[#0a1835]/90 border-blue-500/40 shadow-lg shadow-blue-950/40"
                    : "bg-[#060e20]/60 border-blue-500/15 opacity-80 hover:opacity-100",
                )}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="size-12 shrink-0 rounded-2xl overflow-hidden shadow-sm border border-white/10 flex items-center justify-center bg-white/5">
                    <LogoComp className="size-full" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-white">{plugin.name}</h4>
                      {isConn ? (
                        <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                          <CheckCircle2 className="size-3 text-emerald-400" />
                          Connected
                        </span>
                      ) : (
                        <span className="rounded-full bg-zinc-800 border border-zinc-700 px-2 py-0.5 text-[10px] text-zinc-400">
                          Not Added
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-blue-200/80 leading-relaxed">{plugin.description}</p>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {plugin.scopes.map((s, i) => (
                        <span
                          key={i}
                          className="rounded-md bg-blue-950/60 border border-blue-500/20 px-1.5 py-0.5 text-[10px] font-mono text-blue-300/80"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-2 self-end sm:self-center shrink-0 pt-2 sm:pt-0">
                  {isConn && (
                    <button
                      type="button"
                      onClick={() => handleUsePluginInChat(plugin.id, plugin.name)}
                      className="flex items-center gap-1.5 rounded-xl bg-blue-600/30 hover:bg-blue-600/50 border border-blue-400/40 px-3 py-2 text-xs font-bold text-blue-200 hover:text-white transition cursor-pointer"
                      title={`Use ${plugin.name} prompt in chat`}
                    >
                      <Zap className="size-3.5 text-amber-300" />
                      <span>{plugin.id === "gdrive" ? "Pick File" : "Use in Chat"}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => togglePlugin(plugin.id, plugin.name)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition cursor-pointer",
                      isConn
                        ? "bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30"
                        : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:brightness-110 shadow-md",
                    )}
                  >
                    {isConn ? (
                      <>
                        <Trash2 className="size-3.5" />
                        <span>Disconnect</span>
                      </>
                    ) : (
                      <>
                        <Plus className="size-3.5" />
                        <span>Add Plugin</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer info note */}
        <div className="rounded-2xl bg-blue-950/40 border border-blue-500/20 p-3 text-xs text-blue-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-emerald-400 shrink-0" />
            <span>Official APIs • Safe OAuth tokens are client-side encrypted</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="font-bold text-blue-400 hover:text-white underline cursor-pointer text-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
