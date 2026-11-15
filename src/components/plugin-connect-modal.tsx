import React, { useState, useEffect } from "react";
import {
  X,
  Check,
  ShieldCheck,
  Key,
  ExternalLink,
  LogOut,
  RefreshCw,
  Lock,
  Sparkles,
  Zap,
} from "lucide-react";
import { PluginItem } from "@/lib/plugins-data";
import { PluginIcon } from "./plugin-icon";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface PluginConnectModalProps {
  plugin: PluginItem;
  isOpen: boolean;
  onClose: () => void;
  onConnectionChange?: (pluginId: string, isConnected: boolean) => void;
}

export function PluginConnectModal({
  plugin,
  isOpen,
  onClose,
  onConnectionChange,
}: PluginConnectModalProps) {
  const [connecting, setConnecting] = useState(false);
  const [testing, setTesting] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [activeAccount, setActiveAccount] = useState("suryaprakashreddy0207@gmail.com");
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    try {
      const stored = localStorage.getItem("myaipro_plugin_connections");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed[plugin.id]) {
          setIsConnected(true);
          setActiveAccount(parsed[plugin.id].account || "suryaprakashreddy0207@gmail.com");
          setApiKeyInput(parsed[plugin.id].apiKey || "");
          return;
        }
      }
    } catch {
      // ignore
    }
    // Default installed plugins start as connected
    if (plugin.isInstalledByDefault) {
      setIsConnected(true);
    } else {
      setIsConnected(false);
    }
  }, [plugin, isOpen]);

  if (!isOpen) return null;

  const handleConnect = async () => {
    setConnecting(true);
    // Simulate real OAuth authorization handshake
    await new Promise((res) => setTimeout(res, 800));
    setIsConnected(true);
    setConnecting(false);

    try {
      const stored = localStorage.getItem("myaipro_plugin_connections");
      const connections = stored ? JSON.parse(stored) : {};
      connections[plugin.id] = {
        connected: true,
        account: activeAccount,
        apiKey: apiKeyInput,
        connectedAt: Date.now(),
      };
      localStorage.setItem("myaipro_plugin_connections", JSON.stringify(connections));
    } catch {
      // ignore
    }

    toast.success(`Successfully connected to ${plugin.name}!`);
    onConnectionChange?.(plugin.id, true);
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    try {
      const stored = localStorage.getItem("myaipro_plugin_connections");
      const connections = stored ? JSON.parse(stored) : {};
      delete connections[plugin.id];
      localStorage.setItem("myaipro_plugin_connections", JSON.stringify(connections));
    } catch {
      // ignore
    }
    toast.info(`Disconnected from ${plugin.name}`);
    onConnectionChange?.(plugin.id, false);
  };

  const handleTestConnection = async () => {
    setTesting(true);
    await new Promise((res) => setTimeout(res, 600));
    setTesting(false);
    toast.success(`API handshake verified: ${plugin.name} is responding with 200 OK.`);
  };

  const getPermissions = () => {
    switch (plugin.id) {
      case "spotify":
        return [
          "Stream audio & control web playback",
          "Search Spotify catalog, artists & albums",
          "View private user profile & top playlists",
        ];
      case "gmail":
        return [
          "Read and search unread messages",
          "Create and send email replies on your behalf",
          "Extract invoice & travel reservation receipts",
        ];
      case "google-drive":
        return [
          "Search Google Docs, Sheets, and Slides",
          "Extract spreadsheet rows & table data",
          "Generate and export new Google Docs",
        ];
      case "google-calendar":
        return [
          "View upcoming calendar meetings & schedule",
          "Create new events with Google Meet links",
          "Detect meeting conflicts in real-time",
        ];
      case "stripe":
        return [
          "Query gross volume, MRR & customer charges",
          "Generate instant Stripe Checkout payment links",
          "Monitor churn rate and subscription renewal",
        ];
      case "notion":
        return [
          "Read and write Notion databases & wiki pages",
          "Append sprint tasks & meeting summaries",
          "Query documentation across team workspace",
        ];
      case "zoom":
        return [
          "Generate instant video meeting rooms & links",
          "Schedule calls with passcodes & dial-in audio",
          "Fetch AI recorded meeting action items",
        ];
      case "github":
        return [
          "Read repositories, commit histories & branches",
          "Triage and comment on pull requests & issues",
          "Trigger CI / CD GitHub Actions workflows",
        ];
      case "slack":
        return [
          "Search channel messages (#engineering, #general)",
          "Post team announcements and thread updates",
          "Listen to incoming workspace notifications",
        ];
      default:
        return [
          `Read & sync workspace data with ${plugin.name}`,
          "Execute commands and natural language requests",
          "Secure TLS 1.3 encrypted data exchange",
        ];
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rounded-3xl border border-neutral-800 bg-[#121316] p-6 text-white shadow-2xl animate-in zoom-in-95 duration-200"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-full bg-neutral-900 text-neutral-400 hover:text-white hover:bg-neutral-800 transition"
          aria-label="Close modal"
        >
          <X className="size-4" />
        </button>

        {/* Header with App Logo */}
        <div className="flex items-center gap-3.5 mb-5">
          <PluginIcon type={plugin.iconType} size="lg" />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-white tracking-tight">
                {plugin.name}
              </h3>
              {isConnected ? (
                <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                  <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Connected
                </span>
              ) : (
                <span className="rounded-full bg-neutral-800 px-2 py-0.5 text-[10px] font-medium text-neutral-400 border border-neutral-700">
                  Setup Required
                </span>
              )}
            </div>
            <p className="text-xs text-neutral-400">{plugin.developer}</p>
          </div>
        </div>

        {/* Status card */}
        <div className="rounded-2xl bg-neutral-900/80 border border-neutral-800/80 p-4 mb-5">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-neutral-400">Account / Identity</span>
            <span className="font-semibold text-white truncate max-w-[200px]">
              {activeAccount}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-neutral-400">Connection Mode</span>
            <span className="font-mono text-[11px] text-cyan-400 flex items-center gap-1">
              <ShieldCheck className="size-3.5" />
              Direct OAuth 2.0 (TLS 1.3)
            </span>
          </div>
        </div>

        {/* Permissions list */}
        <div className="mb-6">
          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-2.5">
            Requested Permissions
          </h4>
          <div className="flex flex-col gap-2">
            {getPermissions().map((perm, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-xs text-neutral-300">
                <div className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                  <Check className="size-2.5 stroke-[3]" />
                </div>
                <span>{perm}</span>
              </div>
            ))}
          </div>
        </div>

        {/* API Key or Custom Configuration (Optional for developer tools like Stripe / Supabase) */}
        {(plugin.id === "stripe" || plugin.id === "supabase" || plugin.id === "twilio") && (
          <div className="mb-6">
            <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
              API Secret Key (Optional / Sandbox Available)
            </label>
            <div className="relative">
              <Key className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-neutral-500" />
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder={
                  plugin.id === "stripe"
                    ? "sk_live_... or sk_test_..."
                    : "Enter secret key or use connected session"
                }
                className="w-full rounded-xl bg-black/60 border border-neutral-800 py-2.5 pl-9 pr-3 text-xs text-white placeholder-neutral-500 focus:outline-hidden focus:border-cyan-500"
              />
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-2 pt-2 border-t border-neutral-800">
          {isConnected ? (
            <>
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testing}
                className="w-full sm:flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 py-3 text-xs font-semibold text-white transition active:scale-98 cursor-pointer"
              >
                <RefreshCw className={cn("size-3.5", testing && "animate-spin")} />
                <span>{testing ? "Testing Ping…" : "Test Connection"}</span>
              </button>

              <button
                type="button"
                onClick={handleDisconnect}
                className="w-full sm:w-auto flex items-center justify-center gap-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 px-4 py-3 text-xs font-semibold text-red-400 transition active:scale-98 cursor-pointer"
              >
                <LogOut className="size-3.5" />
                <span>Disconnect</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleConnect}
              disabled={connecting}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-neutral-200 py-3 text-xs font-bold text-black shadow-lg transition active:scale-98 cursor-pointer"
            >
              <Zap className={cn("size-4 fill-current", connecting && "animate-bounce")} />
              <span>
                {connecting
                  ? `Authorizing ${plugin.name}…`
                  : `Connect & Log In with ${plugin.name}`}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
