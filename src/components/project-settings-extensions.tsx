import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Code2,
  Copy,
  CreditCard,
  Crown,
  Download,
  Eye,
  EyeOff,
  Gift,
  Globe,
  Mail,
  Plug,
  RefreshCw,
  Send,
  Sparkles,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { addUserCredits, getUserCredits, MAX_PLAN_CREDITS, openProUpgradeModal } from "@/lib/subscription";
import { getActiveUserSession } from "@/lib/user-session";
import { cn } from "@/lib/utils";
import type { BuiltFile } from "@/lib/builder.functions";

export type ExtendedControlView =
  | "ai"
  | "payments"
  | "emails"
  | "domains"
  | "connectors"
  | "security"
  | "usage"
  | "app-settings"
  | "developer"
  | "get-credits";

export interface ExtendedProjectSettingsState {
  aiModel: "terra-2.0" | "fast-1.1" | "reasoning";
  aiSystemPrompt: string;
  aiStreaming: boolean;
  aiAutoFix: boolean;
  paymentProvider: "stripe" | "razorpay" | "paddle";
  paymentMode: "test" | "live";
  paymentCurrency: "USD" | "INR" | "EUR" | "GBP";
  paymentPlanType: "subscription" | "one_time" | "freemium";
  paymentPrice: string;
  paymentPublishableKey: string;
  emailSenderName: string;
  emailReplyTo: string;
  emailLoginWelcome: boolean;
  emailReceipts: boolean;
  emailFooterNote: string;
  customDomain: string;
  domainVerified: boolean;
  enabledConnectors: string[];
  enforceHttps: boolean;
  rateLimitEnabled: boolean;
  corsOrigins: string;
  seoTitle: string;
  seoDescription: string;
  appTimezone: string;
  appVisibility: "public" | "private";
  webhookSecret: string;
  debugMode: boolean;
}

function getDefaultExtendedState(projectName: string, projectDescription: string): ExtendedProjectSettingsState {
  return {
    aiModel: "terra-2.0",
    aiSystemPrompt: `You are the AI assistant for ${projectName}. Be concise, helpful, and accurate.`,
    aiStreaming: true,
    aiAutoFix: true,
    paymentProvider: "stripe",
    paymentMode: "test",
    paymentCurrency: "USD",
    paymentPlanType: "subscription",
    paymentPrice: "19",
    paymentPublishableKey: "",
    emailSenderName: projectName || "MyGen App",
    emailReplyTo: "",
    emailLoginWelcome: true,
    emailReceipts: true,
    emailFooterNote: "Sent via MyGen App Platform",
    customDomain: "",
    domainVerified: false,
    enabledConnectors: ["firebase", "google-auth"],
    enforceHttps: true,
    rateLimitEnabled: true,
    corsOrigins: "*",
    seoTitle: projectName || "MyGen App",
    seoDescription: projectDescription || "Built with MyGen No-Code Platform",
    appTimezone: "UTC",
    appVisibility: "public",
    webhookSecret: `whsec_${Math.random().toString(36).slice(2, 18)}`,
    debugMode: false,
  };
}

export interface ProjectSettingsExtensionsProps {
  view: ExtendedControlView;
  projectId: string;
  projectName: string;
  projectDescription: string;
  files: BuiltFile[];
  dbInfo: {
    dbId: string;
    endpoint: string;
    apiKeyPrefix: string;
    collections: string[];
    settings: {
      authMode: "mygen-google" | "custom" | "none";
      allowSignups: boolean;
      maintenanceMode: boolean;
      analyticsEnabled: boolean;
      allowedOrigin?: string;
    };
  } | null;
  dbRequestsTotal: number;
  creditsLeft: number;
  creditsTotal: number;
  savingSettings: boolean;
  onSaveAuthSettings: (patch: {
    authMode?: "mygen-google" | "custom" | "none";
    allowSignups?: boolean;
    maintenanceMode?: boolean;
    analyticsEnabled?: boolean;
    allowedOrigin?: string;
  }) => Promise<void>;
  onRenameProject: (newName: string, newDesc?: string) => void;
  onAskMyGenPrompt?: (prompt: string) => void;
  onOpenPublish: () => void;
  onOpenConnectorsModal?: () => void;
  onOpenCodeExplorer?: () => void;
  onClose: () => void;
  onCreditsUpdated?: (nextCredits: number) => void;
}

const DAILY_BONUS_CLAIMED_KEY = "mygen_daily_bonus_claimed_date_v1";

export function ProjectSettingsExtensions({
  view,
  projectId,
  projectName,
  projectDescription,
  files,
  dbInfo,
  dbRequestsTotal,
  creditsLeft,
  creditsTotal,
  savingSettings,
  onSaveAuthSettings,
  onRenameProject,
  onAskMyGenPrompt,
  onOpenPublish,
  onOpenConnectorsModal,
  onOpenCodeExplorer,
  onClose,
  onCreditsUpdated,
}: ProjectSettingsExtensionsProps) {
  const storageKey = `mygen_ext_settings_v1:${projectId}`;

  const [state, setState] = useState<ExtendedProjectSettingsState>(() =>
    getDefaultExtendedState(projectName, projectDescription),
  );
  const [nameInput, setNameInput] = useState(projectName);
  const [descInput, setDescInput] = useState(projectDescription);
  const [testEmailAddress, setTestEmailAddress] = useState(() => getActiveUserSession()?.email || "");
  const [sendingTestEmail, setSendingTestEmail] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showWebhookSecret, setShowWebhookSecret] = useState(false);
  const [bonusClaimedToday, setBonusClaimedToday] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const today = new Date().toISOString().slice(0, 10);
    return localStorage.getItem(DAILY_BONUS_CLAIMED_KEY) === today;
  });

  useEffect(() => {
    setNameInput(projectName);
    setDescInput(projectDescription);
  }, [projectName, projectDescription]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        setState({ ...getDefaultExtendedState(projectName, projectDescription), ...JSON.parse(raw) });
      } else {
        setState(getDefaultExtendedState(projectName, projectDescription));
      }
    } catch {
      setState(getDefaultExtendedState(projectName, projectDescription));
    }
  }, [storageKey, projectName, projectDescription]);

  const persistState = (next: ExtendedProjectSettingsState, message?: string) => {
    setState(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    if (message) toast.success(message);
  };

  const copyValue = (val: string, id: string) => {
    void navigator.clipboard?.writeText(val);
    setCopiedId(id);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
  };

  const appSlug = useMemo(
    () =>
      (projectName || "my-app")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "my-app",
    [projectName],
  );

  const totalCodeLines = useMemo(
    () => files.reduce((sum, f) => sum + String(f.content || "").split("\n").length, 0),
    [files],
  );

  const apiEndpoint = dbInfo?.endpoint || `https://api.mygen.app/v1/apps/${projectId}`;
  const apiKeyPrefix = dbInfo?.apiKeyPrefix || `mg_live_${projectId.slice(0, 8)}••••`;

  if (view === "ai") {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">AI Configuration</h2>
          <p className="mt-1 text-sm text-neutral-400">
            Configure the default model, system prompt, and smart build behavior for {projectName}.
          </p>
        </div>

        <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4 space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Primary AI Engine
            </label>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: "terra-2.0" as const, title: "MyGen 2.0 Terra", desc: "Best for full-stack UI & logic" },
                { id: "fast-1.1" as const, title: "MyGen 1.1 Fast", desc: "Rapid low-latency iterations" },
                { id: "reasoning" as const, title: "Reasoning Pro", desc: "Deep multi-file architecture" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => persistState({ ...state, aiModel: m.id })}
                  className={cn(
                    "rounded-xl border p-3 text-left transition cursor-pointer",
                    state.aiModel === m.id
                      ? "border-blue-500 bg-blue-500/15 text-white"
                      : "border-white/[0.08] bg-[#161619] text-neutral-300 hover:border-white/20",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">{m.title}</span>
                    {state.aiModel === m.id && <Check className="size-3.5 text-blue-400" />}
                  </div>
                  <p className="mt-1 text-[11px] text-neutral-400">{m.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              App AI System Instructions
            </label>
            <textarea
              rows={3}
              value={state.aiSystemPrompt}
              onChange={(e) => setState({ ...state, aiSystemPrompt: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#141416] p-3 text-xs text-white outline-none focus:border-blue-500"
              placeholder="Describe how AI features inside your app should behave..."
            />
          </div>

          <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.06] bg-[#18181b]">
            {[
              {
                label: "Real-Time Streaming Output",
                desc: "Stream generated UI and assistant replies token-by-token",
                checked: state.aiStreaming,
                onToggle: () => persistState({ ...state, aiStreaming: !state.aiStreaming }),
              },
              {
                label: "Auto-Fix Runtime & Build Checks",
                desc: "Automatically validate TypeScript & layout syntax after edits",
                checked: state.aiAutoFix,
                onToggle: () => persistState({ ...state, aiAutoFix: !state.aiAutoFix }),
              },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-3 px-3.5 py-3">
                <div>
                  <p className="text-xs font-semibold text-white">{row.label}</p>
                  <p className="text-[11px] text-neutral-400">{row.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={row.onToggle}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition cursor-pointer",
                    row.checked ? "bg-blue-600" : "bg-neutral-700",
                  )}
                >
                  <span
                    className={cn(
                      "inline-block size-4 transform rounded-full bg-white transition",
                      row.checked ? "translate-x-6" : "translate-x-1",
                    )}
                  />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {onAskMyGenPrompt && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAskMyGenPrompt(`Enhance ${projectName} with an interactive AI assistant powered by ${state.aiModel}.`);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#2a2a2f] hover:bg-[#34343b] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Sparkles className="size-3.5 text-blue-400" />
                <span>Ask MyGen to Build AI Feature</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => persistState(state, "AI configuration saved")}
              className="rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white cursor-pointer ml-auto"
            >
              Save AI Settings
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (view === "payments") {
    const webhookUrl = `${typeof window !== "undefined" ? window.location.origin : "https://mygen.app"}/api/webhooks/${state.paymentProvider}/${projectId}`;
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Payments</h2>
          <p className="mt-1 text-sm text-neutral-400">
            Configure Stripe, Razorpay, or Paddle checkout and subscriptions for {projectName}.
          </p>
        </div>

        <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4 space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: "stripe" as const, name: "Stripe" },
              { id: "razorpay" as const, name: "Razorpay / UPI" },
              { id: "paddle" as const, name: "Paddle" },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => persistState({ ...state, paymentProvider: p.id })}
                className={cn(
                  "rounded-xl border px-3 py-2.5 text-xs font-semibold transition cursor-pointer",
                  state.paymentProvider === p.id
                    ? "border-blue-500 bg-blue-500/15 text-white"
                    : "border-white/[0.08] bg-[#161619] text-neutral-300 hover:border-white/20",
                )}
              >
                {p.name}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Mode
              </label>
              <select
                value={state.paymentMode}
                onChange={(e) =>
                  setState({ ...state, paymentMode: e.target.value as "test" | "live" })
                }
                className="mt-1 w-full rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-2 text-xs text-white outline-none"
              >
                <option value="test">Sandbox / Test Mode</option>
                <option value="live">Production Live Mode</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Currency &amp; Base Price
              </label>
              <div className="mt-1 flex gap-1.5">
                <select
                  value={state.paymentCurrency}
                  onChange={(e) =>
                    setState({
                      ...state,
                      paymentCurrency: e.target.value as ExtendedProjectSettingsState["paymentCurrency"],
                    })
                  }
                  className="rounded-xl border border-white/[0.1] bg-[#141416] px-2.5 py-2 text-xs text-white outline-none"
                >
                  <option value="USD">USD $</option>
                  <option value="INR">INR ₹</option>
                  <option value="EUR">EUR €</option>
                  <option value="GBP">GBP £</option>
                </select>
                <input
                  value={state.paymentPrice}
                  onChange={(e) => setState({ ...state, paymentPrice: e.target.value })}
                  placeholder="19"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              Publishable Client Key (optional)
            </label>
            <input
              value={state.paymentPublishableKey}
              onChange={(e) => setState({ ...state, paymentPublishableKey: e.target.value })}
              placeholder={state.paymentProvider === "stripe" ? "pk_test_..." : "rzp_test_..."}
              className="mt-1 w-full rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-2 text-xs font-mono text-white outline-none focus:border-blue-500"
            />
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#161619] p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Webhook Endpoint
              </span>
              <button
                type="button"
                onClick={() => copyValue(webhookUrl, "pay-webhook")}
                className="inline-flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 cursor-pointer"
              >
                {copiedId === "pay-webhook" ? <Check className="size-3" /> : <Copy className="size-3" />}
                <span>Copy</span>
              </button>
            </div>
            <p className="mt-1 text-[11px] font-mono text-neutral-300 truncate">{webhookUrl}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {onAskMyGenPrompt && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAskMyGenPrompt(
                    `Add a ${state.paymentProvider} checkout & Pro subscription pricing section (${state.paymentCurrency} ${state.paymentPrice}/mo) to ${projectName}.`,
                  );
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#2a2a2f] hover:bg-[#34343b] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <CreditCard className="size-3.5 text-emerald-400" />
                <span>Add Checkout to App</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => persistState(state, "Payment settings saved")}
              className="rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white cursor-pointer ml-auto"
            >
              Save Payment Settings
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (view === "emails") {
    const handleSendTestEmail = async () => {
      const target = testEmailAddress.trim();
      if (!target || !target.includes("@")) {
        toast.error("Enter a valid email address first");
        return;
      }
      setSendingTestEmail(true);
      try {
        const res = await fetch("/api/auth/login-welcome", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: target,
            displayName: state.emailSenderName || projectName,
            isNewUser: false,
            origin: typeof window !== "undefined" ? window.location.origin : undefined,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          emailSent?: boolean;
          configured?: boolean;
          skippedCooldown?: boolean;
          reason?: string;
          error?: string;
        };
        if (data.emailSent) {
          toast.success(`Welcome & Pro Plan email sent to ${target}`);
        } else if (data.skippedCooldown) {
          toast.info("Email was already sent recently to this address (5 min anti-spam cooldown active).");
        } else if (data.configured === false) {
          toast.info("Email template is ready. Configure GMAIL_USER / SMTP / RESEND_API_KEY in server env to deliver live emails.");
        } else {
          toast.error(data.reason || data.error || "Could not send test email");
        }
      } catch {
        toast.error("Failed to call welcome email service");
      } finally {
        setSendingTestEmail(false);
      }
    };

    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Emails</h2>
          <p className="mt-1 text-sm text-neutral-400">
            Manage transactional login emails, sender identity, and Pro Plan upgrade outreach.
          </p>
        </div>

        <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Sender Display Name
              </label>
              <input
                value={state.emailSenderName}
                onChange={(e) => setState({ ...state, emailSenderName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Reply-To Email
              </label>
              <input
                type="email"
                value={state.emailReplyTo}
                onChange={(e) => setState({ ...state, emailReplyTo: e.target.value })}
                placeholder="support@yourdomain.com"
                className="mt-1 w-full rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.06] bg-[#18181b]">
            {[
              {
                label: "Thank-You & Pro Upgrade Email on Login",
                desc: "Automatically emails users thanking them for logging into MyGen & inviting them to Pro Plan",
                checked: state.emailLoginWelcome,
                onToggle: () => persistState({ ...state, emailLoginWelcome: !state.emailLoginWelcome }),
              },
              {
                label: "Order & Activity Notifications",
                desc: "Send transactional summaries when forms or payments submit",
                checked: state.emailReceipts,
                onToggle: () => persistState({ ...state, emailReceipts: !state.emailReceipts }),
              },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-3 px-3.5 py-3">
                <div>
                  <p className="text-xs font-semibold text-white">{row.label}</p>
                  <p className="text-[11px] text-neutral-400">{row.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={row.onToggle}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition cursor-pointer",
                    row.checked ? "bg-blue-600" : "bg-neutral-700",
                  )}
                >
                  <span
                    className={cn(
                      "inline-block size-4 transform rounded-full bg-white transition",
                      row.checked ? "translate-x-6" : "translate-x-1",
                    )}
                  />
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#161619] p-3 space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 block">
              Test Welcome &amp; Pro Plan Email
            </span>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                value={testEmailAddress}
                onChange={(e) => setTestEmailAddress(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
              />
              <button
                type="button"
                disabled={sendingTestEmail}
                onClick={() => void handleSendTestEmail()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white hover:bg-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-950 transition cursor-pointer disabled:opacity-50"
              >
                <Send className="size-3.5" />
                <span>{sendingTestEmail ? "Sending..." : "Send Test Email"}</span>
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => persistState(state, "Email settings saved")}
              className="rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              Save Email Settings
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (view === "domains") {
    const defaultDomain = `${appSlug}.mygen.app`;
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Domains</h2>
          <p className="mt-1 text-sm text-neutral-400">
            Publish on your free MyGen URL or attach a custom domain with automatic SSL.
          </p>
        </div>

        <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4 space-y-4">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#161619] p-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Globe className="size-4 text-blue-400 shrink-0" />
                <span className="text-xs font-semibold text-white truncate">
                  https://{defaultDomain}
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-emerald-400">SSL Active · Default MyGen Subdomain</p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => copyValue(`https://${defaultDomain}`, "def-dom")}
                className="rounded-lg border border-white/[0.1] bg-[#242428] px-2.5 py-1.5 text-[11px] text-neutral-200 hover:text-white cursor-pointer"
              >
                Copy
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPublish();
                }}
                className="rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] px-2.5 py-1.5 text-[11px] font-semibold text-white cursor-pointer"
              >
                Publish
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              Connect Custom Domain
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                value={state.customDomain}
                onChange={(e) => setState({ ...state, customDomain: e.target.value, domainVerified: false })}
                placeholder="app.yourdomain.com"
                className="flex-1 rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => {
                  const clean = state.customDomain.trim().toLowerCase().replace(/^https?:\/\//, "");
                  if (!clean || !clean.includes(".")) {
                    toast.error("Enter a valid domain like app.yourdomain.com");
                    return;
                  }
                  persistState(
                    { ...state, customDomain: clean, domainVerified: true },
                    `Saved custom domain ${clean}`,
                  );
                }}
                className="rounded-xl bg-white hover:bg-neutral-200 px-4 py-2 text-xs font-semibold text-neutral-950 cursor-pointer"
              >
                Connect Domain
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#161619] p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold uppercase tracking-wider text-neutral-400">
                DNS Records to Point
              </span>
              <span className={state.domainVerified ? "text-emerald-400 font-medium" : "text-neutral-400"}>
                {state.domainVerified ? "Ready for DNS propagation" : "Pending domain"}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px] font-mono text-neutral-300 border-t border-white/[0.06] pt-2">
              <span className="text-neutral-400">A (@)</span>
              <span className="col-span-2 text-white">76.76.21.21</span>
              <span className="text-neutral-400">CNAME (www)</span>
              <span className="col-span-2 text-white">cname.mygen.app</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === "connectors") {
    const connectorItems = [
      { id: "firebase", name: "Firebase Auth & Firestore", desc: "Real-time database and sign-in" },
      { id: "stripe", name: "Stripe Billing", desc: "Cards, Apple Pay & Pro subscriptions" },
      { id: "resend", name: "Resend Transactional Email", desc: "Deliver welcome & notification emails" },
      { id: "whatsapp", name: "WhatsApp Business Agent", desc: "Automated customer chats & bookings" },
      { id: "github", name: "GitHub Sync", desc: "Push code & track app revisions" },
      { id: "google-analytics", name: "Google Analytics", desc: "Track visitor funnels & conversions" },
    ];

    const toggleConnector = (id: string) => {
      const exists = state.enabledConnectors.includes(id);
      const next = exists
        ? state.enabledConnectors.filter((c) => c !== id)
        : [...state.enabledConnectors, id];
      persistState(
        { ...state, enabledConnectors: next },
        exists ? `Disabled ${id} connector` : `Enabled ${id} connector`,
      );
    };

    return (
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Connectors</h2>
            <p className="mt-1 text-sm text-neutral-400">
              Enable third-party services, OAuth providers, and API plugins for {projectName}.
            </p>
          </div>
          {onOpenConnectorsModal && (
            <button
              type="button"
              onClick={onOpenConnectorsModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] px-3 py-2 text-xs font-semibold text-white shrink-0 cursor-pointer"
            >
              <Plug className="size-3.5" />
              <span>Browse All</span>
            </button>
          )}
        </div>

        <div className="divide-y divide-white/[0.06] rounded-2xl bg-[#202024] border border-white/[0.08] overflow-hidden">
          {connectorItems.map((item) => {
            const active = state.enabledConnectors.includes(item.id);
            return (
              <div key={item.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{item.name}</p>
                  <p className="text-xs text-neutral-400 truncate">{item.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleConnector(item.id)}
                  className={cn(
                    "rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer shrink-0",
                    active
                      ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                      : "border border-white/[0.1] bg-[#2a2a30] text-neutral-200 hover:bg-[#35353d]",
                  )}
                >
                  {active ? "Connected" : "Connect"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (view === "security") {
    const authMode = dbInfo?.settings?.authMode || "mygen-google";
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Security</h2>
          <p className="mt-1 text-sm text-neutral-400">
            Configure app authentication rules, CORS origins, HTTPS enforcement, and access limits.
          </p>
        </div>

        <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4 space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              End-User Authentication Mode
            </label>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: "mygen-google" as const, title: "MyGen Auth", desc: "Google + Email OTP sign-in" },
                { id: "custom" as const, title: "Custom Auth", desc: "Use own project credentials" },
                { id: "none" as const, title: "Public App", desc: "No login gate required" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={savingSettings}
                  onClick={() => void onSaveAuthSettings({ authMode: opt.id })}
                  className={cn(
                    "rounded-xl border p-3 text-left transition cursor-pointer",
                    authMode === opt.id
                      ? "border-blue-500 bg-blue-500/15 text-white"
                      : "border-white/[0.08] bg-[#161619] text-neutral-300 hover:border-white/20",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">{opt.title}</span>
                    {authMode === opt.id && <Check className="size-3.5 text-blue-400" />}
                  </div>
                  <p className="mt-1 text-[11px] text-neutral-400">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.06] bg-[#18181b]">
            {[
              {
                label: "Enforce HTTPS & Strict Transport (HSTS)",
                desc: "Redirect all traffic over TLS 1.3 encrypted connections",
                checked: state.enforceHttps,
                onToggle: () => persistState({ ...state, enforceHttps: !state.enforceHttps }),
              },
              {
                label: "API Burst & Spam Rate Limiting",
                desc: "Throttle suspicious automated traffic per IP and session",
                checked: state.rateLimitEnabled,
                onToggle: () => persistState({ ...state, rateLimitEnabled: !state.rateLimitEnabled }),
              },
              {
                label: "Allow Public New User Signups",
                desc: "Permit new accounts to self-register inside the app",
                checked: dbInfo?.settings?.allowSignups ?? true,
                onToggle: () =>
                  void onSaveAuthSettings({ allowSignups: !(dbInfo?.settings?.allowSignups ?? true) }),
              },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-3 px-3.5 py-3">
                <div>
                  <p className="text-xs font-semibold text-white">{row.label}</p>
                  <p className="text-[11px] text-neutral-400">{row.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={row.onToggle}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition cursor-pointer",
                    row.checked ? "bg-blue-600" : "bg-neutral-700",
                  )}
                >
                  <span
                    className={cn(
                      "inline-block size-4 transform rounded-full bg-white transition",
                      row.checked ? "translate-x-6" : "translate-x-1",
                    )}
                  />
                </button>
              </div>
            ))}
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              Allowed CORS Origins
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                value={state.corsOrigins}
                onChange={(e) => setState({ ...state, corsOrigins: e.target.value })}
                placeholder="https://app.yourdomain.com"
                className="flex-1 rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-2 text-xs font-mono text-white outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => {
                  persistState(state, "Security rules updated");
                  void onSaveAuthSettings({ allowedOrigin: state.corsOrigins });
                }}
                className="rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === "usage") {
    const usedCredits = Math.max(0, creditsTotal - creditsLeft);
    const creditUsagePct = Math.min(100, Math.round((usedCredits / Math.max(1, creditsTotal)) * 100));
    const dbPct = Math.min(100, Math.max(2, Math.round((dbRequestsTotal / 1000) * 100)));
    const filePct = Math.min(100, Math.max(4, Math.round((totalCodeLines / 5000) * 100)));

    return (
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">Usage</h2>
            <p className="mt-1 text-sm text-neutral-400">
              Workload units, build credits, API requests, and code capacity for {projectName}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              openProUpgradeModal();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] px-3 py-2 text-xs font-semibold text-white shrink-0 cursor-pointer"
          >
            <Crown className="size-3.5" />
            <span>Upgrade Pro</span>
          </button>
        </div>

        <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4 space-y-4">
          {[
            {
              title: "Daily Build Credits Used",
              value: `${usedCredits} / ${creditsTotal} credits`,
              pct: creditUsagePct,
              color: "bg-blue-500",
            },
            {
              title: "Database & API Workload",
              value: `${dbRequestsTotal} / 1,000 requests`,
              pct: dbPct,
              color: "bg-emerald-500",
            },
            {
              title: "App Source & Assets Footprint",
              value: `${files.length} files · ${totalCodeLines} lines`,
              pct: filePct,
              color: "bg-indigo-400",
            },
          ].map((metric) => (
            <div key={metric.title} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-neutral-200">{metric.title}</span>
                <span className="font-mono text-neutral-400 tabular-nums">{metric.value}</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#141416]">
                <div className={cn("h-full rounded-full transition-all", metric.color)} style={{ width: `${metric.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === "app-settings") {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">General Settings</h2>
          <p className="mt-1 text-sm text-neutral-400">
            Configure app identity, SEO metadata, timezone, and workspace visibility.
          </p>
        </div>

        <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4 space-y-3.5">
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              Application Name
            </label>
            <input
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-2 text-xs font-semibold text-white outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              SEO Meta Title &amp; Description
            </label>
            <input
              value={state.seoTitle}
              onChange={(e) => setState({ ...state, seoTitle: e.target.value })}
              placeholder="SEO Page Title"
              className="mt-1 w-full rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
            />
            <textarea
              rows={2}
              value={descInput}
              onChange={(e) => {
                setDescInput(e.target.value);
                setState({ ...state, seoDescription: e.target.value });
              }}
              placeholder="SEO description for search engines and social share previews"
              className="mt-2 w-full rounded-xl border border-white/[0.1] bg-[#141416] p-3 text-xs text-neutral-200 outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Timezone
              </label>
              <select
                value={state.appTimezone}
                onChange={(e) => setState({ ...state, appTimezone: e.target.value })}
                className="mt-1 w-full rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-2 text-xs text-white outline-none"
              >
                <option value="UTC">UTC (Global)</option>
                <option value="America/Los_Angeles">Pacific (US)</option>
                <option value="America/New_York">Eastern (US)</option>
                <option value="Europe/London">London (GMT)</option>
                <option value="Asia/Kolkata">India (IST)</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                App Visibility
              </label>
              <select
                value={state.appVisibility}
                onChange={(e) =>
                  setState({ ...state, appVisibility: e.target.value as "public" | "private" })
                }
                className="mt-1 w-full rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-2 text-xs text-white outline-none"
              >
                <option value="public">Public (Anyone with link)</option>
                <option value="private">Private (Signed-in members)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => {
                if (nameInput.trim()) {
                  onRenameProject(nameInput.trim(), descInput.trim());
                }
                persistState(state, "App settings saved");
              }}
              className="rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              Save General Settings
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (view === "developer") {
    const curlSnippet = `curl -X GET "${apiEndpoint}/records?collection=users" \\\n  -H "x-mygen-key: ${apiKeyPrefix}"`;
    const downloadManifest = () => {
      const manifest = JSON.stringify(
        {
          projectId,
          projectName,
          projectDescription,
          endpoint: apiEndpoint,
          fileCount: files.length,
          files: files.map((f) => ({ path: f.path, language: f.language })),
        },
        null,
        2,
      );
      const blob = new Blob([manifest], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${appSlug}-manifest.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Downloaded app developer manifest");
    };

    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Developer</h2>
          <p className="mt-1 text-sm text-neutral-400">
            REST endpoints, API keys, webhook signing secrets, and source exports for {projectName}.
          </p>
        </div>

        <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4 space-y-3.5">
          <div className="rounded-xl border border-white/[0.08] bg-[#161619] p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Data API Endpoint
              </span>
              <button
                type="button"
                onClick={() => copyValue(apiEndpoint, "dev-endpoint")}
                className="text-[11px] text-blue-400 hover:text-blue-300 cursor-pointer"
              >
                Copy URL
              </button>
            </div>
            <p className="text-xs font-mono text-white truncate">{apiEndpoint}</p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#161619] p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                Webhook Signing Secret
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowWebhookSecret((v) => !v)}
                  className="text-neutral-400 hover:text-white cursor-pointer"
                >
                  {showWebhookSecret ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    persistState(
                      { ...state, webhookSecret: `whsec_${Math.random().toString(36).slice(2, 18)}` },
                      "Rotated webhook secret",
                    )
                  }
                  className="text-neutral-400 hover:text-white cursor-pointer"
                  title="Rotate secret"
                >
                  <RefreshCw className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => copyValue(state.webhookSecret, "dev-whsec")}
                  className="text-[11px] text-blue-400 hover:text-blue-300 cursor-pointer"
                >
                  Copy
                </button>
              </div>
            </div>
            <p className="text-xs font-mono text-neutral-200 truncate">
              {showWebhookSecret ? state.webhookSecret : "whsec_••••••••••••••••"}
            </p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#141416] p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                cURL Quickstart
              </span>
              <button
                type="button"
                onClick={() => copyValue(curlSnippet, "dev-curl")}
                className="text-[11px] text-blue-400 hover:text-blue-300 cursor-pointer"
              >
                Copy snippet
              </button>
            </div>
            <pre className="overflow-x-auto text-[11px] font-mono text-neutral-300 leading-relaxed">
              {curlSnippet}
            </pre>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={downloadManifest}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#2a2a2f] hover:bg-[#34343b] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Download className="size-3.5" />
              <span>Export App JSON</span>
            </button>
            {onOpenCodeExplorer && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCodeExplorer();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <Code2 className="size-3.5" />
                <span>Open Code Explorer</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // get-credits
  const inviteLink = `${typeof window !== "undefined" ? window.location.origin : "https://mygen.app"}/auth?ref=${encodeURIComponent(projectId)}`;
  const handleClaimDailyBonus = () => {
    const today = new Date().toISOString().slice(0, 10);
    if (bonusClaimedToday) {
      toast.info("Today's bonus credits were already claimed. Come back tomorrow!");
      return;
    }
    try {
      localStorage.setItem(DAILY_BONUS_CLAIMED_KEY, today);
    } catch {
      /* ignore */
    }
    addUserCredits(25);
    const updated = getUserCredits();
    setBonusClaimedToday(true);
    onCreditsUpdated?.(updated);
    toast.success(`+25 free credits added! Balance: ${updated}/${MAX_PLAN_CREDITS}`);
  };

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Get Free Credits</h2>
        <p className="mt-1 text-sm text-neutral-400">
          Claim your daily bonus credits, invite teammates, or unlock MyGen Pro Plan limits.
        </p>
      </div>

      <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4 space-y-4">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Gift className="size-4 text-emerald-400" />
              <span>Daily Creator Bonus (+25 Credits)</span>
            </div>
            <p className="mt-0.5 text-xs text-neutral-300">
              Current balance: <span className="font-semibold text-white tabular-nums">{creditsLeft}/{creditsTotal}</span>
            </p>
          </div>
          <button
            type="button"
            disabled={bonusClaimedToday}
            onClick={handleClaimDailyBonus}
            className="rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-neutral-700 disabled:text-neutral-400 px-3.5 py-2 text-xs font-semibold text-neutral-950 transition cursor-pointer shrink-0"
          >
            {bonusClaimedToday ? "Claimed Today" : "Claim +25"}
          </button>
        </div>

        <div className="rounded-xl border border-white/[0.08] bg-[#161619] p-3.5 space-y-2">
          <span className="text-xs font-semibold text-white block">Invite Teammates</span>
          <p className="text-[11px] text-neutral-400">
            Share your workspace invite link with friends and collaborators.
          </p>
          <div className="flex items-center gap-2 pt-1">
            <input
              readOnly
              value={inviteLink}
              className="flex-1 rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-2 text-[11px] font-mono text-neutral-300 outline-none"
            />
            <button
              type="button"
              onClick={() => copyValue(inviteLink, "invite-link")}
              className="rounded-xl bg-white hover:bg-neutral-200 px-3.5 py-2 text-xs font-semibold text-neutral-950 cursor-pointer shrink-0"
            >
              Copy Link
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-blue-500/40 bg-gradient-to-r from-[#16203a] to-[#192647] p-4 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
              <Crown className="size-4 text-blue-400" />
              <span>Need Unlimited Builds?</span>
            </div>
            <p className="mt-0.5 text-xs text-blue-100/80">
              Upgrade to MyGen Pro Plan for instant full credits and priority Terra builds.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              openProUpgradeModal();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-3.5 py-2 text-xs font-semibold text-white shrink-0 cursor-pointer"
          >
            <Zap className="size-3.5" />
            <span>Go Pro</span>
          </button>
        </div>
      </div>
    </div>
  );
}
