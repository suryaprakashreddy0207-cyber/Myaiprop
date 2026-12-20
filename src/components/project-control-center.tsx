import { useEffect, useState } from "react";
import {
  X,
  Pencil,
  Cloud,
  Database,
  Users,
  HardDrive,
  Sparkles,
  CreditCard,
  Mail,
  History,
  ChevronRight,
  ArrowLeft,
  Check,
  Plus,
  Trash2,
  Copy,
  ExternalLink,
  RefreshCw,
  Shield,
  Zap,
  FileCode2,
  Rocket,
} from "lucide-react";
import { toast } from "sonner";
import { MAX_PLAN_CREDITS, addUserCredits, getUserCredits } from "@/lib/subscription";
import { cn } from "@/lib/utils";
import type { BuiltFile } from "@/lib/builder.functions";

export type ProjectControlView =
  | "menu"
  | "cloud_overview"
  | "database"
  | "users"
  | "storage"
  | "ai"
  | "payments"
  | "email"
  | "history";

export interface ProjectControlCenterProps {
  open: boolean;
  onClose: () => void;
  projectName: string;
  projectDescription: string;
  onRenameProject: (newName: string, newDesc?: string) => void;
  files: BuiltFile[];
  history: any[];
  currentProjectId: string | null;
  onSelectHistoryProject: (item: any) => void;
  onDeleteHistoryProject: (item: any, e?: React.MouseEvent) => void;
  onOpenPublish: () => void;
  onSwitchSlide: (slide: "chat" | "preview") => void;
}

const PAYMENT_PROVIDERS = [
  {
    id: "stripe",
    name: "Stripe",
    desc: "Cards, Apple Pay, Google Pay & subscriptions",
    badge: "Popular",
    color: "bg-indigo-600",
    keyPrefix: "sk_live_...",
  },
  {
    id: "razorpay",
    name: "Razorpay",
    desc: "UPI, Netbanking, Cards & Wallets (India & Global)",
    badge: "UPI Ready",
    color: "bg-blue-600",
    keyPrefix: "rzp_live_...",
  },
  {
    id: "paypal",
    name: "PayPal",
    desc: "PayPal Express Checkout & global merchant payments",
    badge: "Global",
    color: "bg-sky-700",
    keyPrefix: "client_id_...",
  },
  {
    id: "apple_google_pay",
    name: "Apple Pay & Google Pay",
    desc: "One-tap mobile wallet checkout integration",
    badge: "1-Tap",
    color: "bg-zinc-900",
    keyPrefix: "merchant_id_...",
  },
  {
    id: "lemonsqueezy",
    name: "Lemon Squeezy",
    desc: "Merchant of record for SaaS & digital products",
    badge: "Tax Handled",
    color: "bg-amber-500",
    keyPrefix: "lsq_live_...",
  },
];

const EMAIL_PROVIDERS = [
  { id: "resend", name: "Resend", domain: "mail.myaipro.app", status: "Ready" },
  { id: "sendgrid", name: "SendGrid", domain: "smtp.sendgrid.net", status: "Available" },
  { id: "postmark", name: "Postmark", domain: "api.postmarkapp.com", status: "Available" },
  { id: "gmail", name: "Gmail / Google Workspace", domain: "smtp.gmail.com", status: "Available" },
];

export function ProjectControlCenter({
  open,
  onClose,
  projectName,
  projectDescription,
  onRenameProject,
  files,
  history,
  currentProjectId,
  onSelectHistoryProject,
  onDeleteHistoryProject,
  onOpenPublish,
}: ProjectControlCenterProps) {
  const [view, setView] = useState<ProjectControlView>("menu");
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(projectName);
  const [tempDesc, setTempDesc] = useState(projectDescription);

  // Credits & Cloud state (max 100 plan, 1 credit per active minute)
  const [creditsTotal] = useState(MAX_PLAN_CREDITS);
  const [creditsLeft, setCreditsLeft] = useState<number>(() => getUserCredits());
  const [aiGatewayEnabled, setAiGatewayEnabled] = useState(true);

  useEffect(() => {
    const syncCredits = () => setCreditsLeft(getUserCredits());
    syncCredits();
    window.addEventListener("myaipro_credits_updated", syncCredits);
    return () => window.removeEventListener("myaipro_credits_updated", syncCredits);
  }, []);

  // Database state
  const [dbTables, setDbTables] = useState([
    { name: "users", rows: 14, rls: "Enabled", updated: "Just now" },
    { name: "tasks", rows: 38, rls: "Enabled", updated: "2m ago" },
    { name: "sessions", rows: 19, rls: "Enabled", updated: "5m ago" },
    { name: "payments", rows: 6, rls: "Enabled", updated: "12m ago" },
  ]);
  const [newTableName, setNewTableName] = useState("");

  // Users / Auth state
  const [authUsers, setAuthUsers] = useState([
    { id: "usr_1", email: "founder@myaipro.app", role: "Admin", provider: "Email / Supabase", created: "Today" },
    { id: "usr_2", email: "alex.dev@example.com", role: "Member", provider: "GitHub OAuth", created: "Today" },
    { id: "usr_3", email: "sarah@company.io", role: "Member", provider: "Google OAuth", created: "Yesterday" },
  ]);
  const [newUserEmail, setNewUserEmail] = useState("");
  const [requireEmailConfirm, setRequireEmailConfirm] = useState(false);

  // Storage Buckets state
  const [buckets, setBuckets] = useState([
    { name: "avatars", access: "Public", files: 24, size: "4.2 MB" },
    { name: "project-assets", access: "Public", files: 18, size: "12.8 MB" },
    { name: "private-documents", access: "Private (RLS)", files: 7, size: "3.1 MB" },
  ]);
  const [newBucketName, setNewBucketName] = useState("");

  // Payments state
  const [connectedPayments, setConnectedPayments] = useState<Record<string, boolean>>({
    stripe: true,
  });
  const [paymentKeys, setPaymentKeys] = useState<Record<string, string>>({});
  const [activePaymentConfig, setActivePaymentConfig] = useState<string | null>(null);

  // Email state
  const [connectedEmail, setConnectedEmail] = useState<string>("resend");
  const [emailApiKey, setEmailApiKey] = useState("");
  const [testRecipient, setTestRecipient] = useState("");

  if (!open) return null;

  function handleSaveRename() {
    if (!tempName.trim()) return;
    onRenameProject(tempName.trim(), tempDesc.trim());
    setEditingName(false);
    toast.success("Project details updated");
  }

  function resetToMenu() {
    setView("menu");
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#141414] text-neutral-100 animate-in fade-in duration-150 overflow-hidden">
      {/* Top Bar */}
      <header className="flex h-16 shrink-0 items-center justify-between px-4 bg-[#1b1b1b] border-b border-white/[0.08]">
        <div className="flex items-center gap-2">
          {view !== "menu" ? (
            <button
              type="button"
              onClick={resetToMenu}
              className="flex size-10 items-center justify-center rounded-full bg-[#242424] border border-white/[0.1] text-neutral-200 hover:bg-[#2d2d2d] hover:text-white active:scale-95 transition cursor-pointer"
              title="Back to Project Menu"
            >
              <ArrowLeft className="size-5 stroke-[1.75]" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="flex size-10 items-center justify-center rounded-full bg-[#242424] border border-white/[0.1] text-neutral-200 hover:bg-[#2d2d2d] hover:text-white active:scale-95 transition cursor-pointer"
              title="Close menu"
            >
              <X className="size-5 stroke-[1.75]" />
            </button>
          )}
        </div>

        {/* Center Pill */}
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-2 rounded-full bg-[#242424] border border-white/[0.1] px-4 py-2 hover:bg-[#2d2d2d] transition max-w-[240px] sm:max-w-xs cursor-pointer"
        >
          <span className="truncate text-sm font-medium text-white">
            {projectName}
          </span>
        </button>

        {/* Right Button */}
        <button
          type="button"
          onClick={onClose}
          className="flex size-10 items-center justify-center rounded-full bg-[#242424] border border-white/[0.1] text-neutral-200 hover:bg-[#2d2d2d] hover:text-white active:scale-95 transition cursor-pointer"
          title="Back to Workspace"
        >
          <ChevronRight className="size-5 stroke-[1.75]" />
        </button>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="mx-auto max-w-lg space-y-6 pb-12">
          {view === "menu" && (
            <>
              {/* Project Header Title + Edit Pencil */}
              <div className="px-1">
                {editingName ? (
                  <div className="rounded-2xl bg-[#1b1b1b] p-4 border border-white/[0.1] space-y-3">
                    <div>
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                        Project Name
                      </label>
                      <input
                        value={tempName}
                        onChange={(e) => setTempName(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-2 text-sm font-semibold text-white outline-none focus:border-white/30"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                        Description
                      </label>
                      <input
                        value={tempDesc}
                        onChange={(e) => setTempDesc(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-2 text-xs text-neutral-200 outline-none focus:border-white/30"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingName(false)}
                        className="rounded-xl px-3 py-1.5 text-xs font-medium text-neutral-300 hover:bg-white/[0.06] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveRename}
                        className="rounded-xl bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-white truncate">
                      {projectName}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setTempName(projectName);
                        setTempDesc(projectDescription);
                        setEditingName(true);
                      }}
                      className="p-2 text-neutral-400 hover:text-white rounded-full hover:bg-white/[0.06] transition cursor-pointer"
                      title="Rename project"
                    >
                      <Pencil className="size-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Section 1: Cloud */}
              <div className="space-y-1">
                <div className="flex items-center gap-2 px-1 pb-2 text-neutral-400">
                  <Cloud className="size-4" />
                  <span className="text-sm font-medium">Cloud</span>
                </div>

                <div className="divide-y divide-white/[0.06] rounded-2xl bg-[#1b1b1b] border border-white/[0.08] px-2">
                  {[
                    { id: "cloud_overview", label: "Overview", icon: Cloud },
                    { id: "database", label: "Database", icon: Database, badge: `${dbTables.length} tables` },
                    { id: "users", label: "Users", icon: Users, badge: `${authUsers.length} users` },
                    { id: "storage", label: "Storage", icon: HardDrive, badge: `${buckets.length} buckets` },
                    { id: "ai", label: "AI", icon: Sparkles, badge: "Active" },
                    {
                      id: "payments",
                      label: "Payments",
                      icon: CreditCard,
                      badge: `${Object.values(connectedPayments).filter(Boolean).length} connected`,
                    },
                    { id: "email", label: "Email", icon: Mail, badge: "Configured" },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setView(item.id as ProjectControlView)}
                      className="flex w-full items-center justify-between py-3.5 px-2 text-left hover:bg-white/[0.04] rounded-xl transition group cursor-pointer"
                    >
                      <span className="text-[15px] font-normal text-neutral-100">
                        {item.label}
                      </span>
                      <div className="flex items-center gap-2">
                        {item.badge && (
                          <span className="text-xs text-neutral-400 group-hover:text-neutral-200">
                            {item.badge}
                          </span>
                        )}
                        <ChevronRight className="size-4 text-neutral-500 group-hover:text-white transition" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Section 2: History */}
              <div className="space-y-1 rounded-2xl bg-[#1b1b1b] border border-white/[0.08] px-2 py-1">
                <button
                  type="button"
                  onClick={() => setView("history")}
                  className="flex w-full items-center justify-between py-3.5 px-2 text-left hover:bg-white/[0.04] rounded-xl transition group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <History className="size-5 text-neutral-300" />
                    <span className="text-[15px] font-normal text-neutral-100">History</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-neutral-400">{history.length} builds</span>
                    <ChevronRight className="size-4 text-neutral-500 group-hover:text-white" />
                  </div>
                </button>
              </div>

              {/* Bottom Credits Left Card */}
              <div className="pt-4">
                <div className="rounded-3xl bg-[#1b1b1b] border border-white/[0.08] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[15px] font-semibold text-white tabular-nums">
                      {creditsLeft} / {creditsTotal} credits left
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        addUserCredits(MAX_PLAN_CREDITS);
                        setCreditsLeft(getUserCredits());
                        toast.success(`Plan credits refilled to ${MAX_PLAN_CREDITS} max.`);
                      }}
                      className="rounded-full border border-white/[0.12] bg-[#242424] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#2d2d2d] transition cursor-pointer"
                    >
                      Refill to 100
                    </button>
                  </div>

                  {/* Progress Bar */}
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#242424]">
                    <div
                      className="h-full rounded-full bg-white transition-all duration-300"
                      style={{ width: `${Math.min(100, Math.round((creditsLeft / creditsTotal) * 100))}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span>1 credit per active minute used</span>
                    <span className="tabular-nums">{files.length} active project files</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ==================== SUBVIEW: CLOUD OVERVIEW ==================== */}
          {view === "cloud_overview" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">Cloud Overview</h3>
                  <p className="text-xs text-neutral-400">
                    Full-stack backend services provisioned for {projectName}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <span className="size-2 rounded-full bg-emerald-400" /> Healthy
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#1b1b1b] p-4 border border-white/[0.08]">
                  <span className="text-xs text-neutral-400">Database Tables</span>
                  <p className="text-2xl font-bold text-white mt-1 tabular-nums">{dbTables.length}</p>
                  <span className="text-[11px] text-emerald-400 font-medium">PostgreSQL + RLS</span>
                </div>
                <div className="rounded-2xl bg-[#1b1b1b] p-4 border border-white/[0.08]">
                  <span className="text-xs text-neutral-400">Registered Users</span>
                  <p className="text-2xl font-bold text-white mt-1 tabular-nums">{authUsers.length}</p>
                  <span className="text-[11px] text-neutral-300 font-medium">Auth Active</span>
                </div>
                <div className="rounded-2xl bg-[#1b1b1b] p-4 border border-white/[0.08]">
                  <span className="text-xs text-neutral-400">Storage Buckets</span>
                  <p className="text-2xl font-bold text-white mt-1 tabular-nums">{buckets.length}</p>
                  <span className="text-[11px] text-neutral-300 font-medium">20.1 MB used</span>
                </div>
                <div className="rounded-2xl bg-[#1b1b1b] p-4 border border-white/[0.08]">
                  <span className="text-xs text-neutral-400">Credits Remaining</span>
                  <p className="text-2xl font-bold text-white mt-1 tabular-nums">{creditsLeft}</p>
                  <span className="text-[11px] text-neutral-300 font-medium">Auto-scaling enabled</span>
                </div>
              </div>

              <div className="rounded-2xl bg-[#1b1b1b] p-4 border border-white/[0.08] space-y-3">
                <h4 className="text-sm font-semibold text-white">Quick Cloud Actions</h4>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setView("database")}
                    className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#242424] p-3 text-xs font-semibold text-neutral-100 hover:bg-[#2d2d2d] cursor-pointer"
                  >
                    <Database className="size-4 text-neutral-300" /> Manage Tables
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("payments")}
                    className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#242424] p-3 text-xs font-semibold text-neutral-100 hover:bg-[#2d2d2d] cursor-pointer"
                  >
                    <CreditCard className="size-4 text-neutral-300" /> Connect Payments
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPublish();
                    }}
                    className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#242424] p-3 text-xs font-semibold text-emerald-300 hover:bg-[#2d2d2d] cursor-pointer"
                  >
                    <Rocket className="size-4" /> Publish App
                  </button>
                  <button
                    type="button"
                    onClick={() => setView("history")}
                    className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#242424] p-3 text-xs font-semibold text-neutral-100 hover:bg-[#2d2d2d] cursor-pointer"
                  >
                    <History className="size-4 text-neutral-300" /> Build History
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SUBVIEW: DATABASE ==================== */}
          {view === "database" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-white">Cloud Database</h3>
                <p className="text-xs text-neutral-400">
                  Manage tables, schemas, and Row-Level Security (RLS) for {projectName}
                </p>
              </div>

              <div className="flex gap-2">
                <input
                  value={newTableName}
                  onChange={(e) => setNewTableName(e.target.value)}
                  placeholder="New table name (e.g. orders, comments)..."
                  className="flex-1 rounded-2xl border border-white/[0.1] bg-[#242424] px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newTableName.trim()) return;
                    setDbTables((prev) => [
                      ...prev,
                      {
                        name: newTableName.trim().toLowerCase().replace(/\s+/g, "_"),
                        rows: 0,
                        rls: "Enabled",
                        updated: "Just now",
                      },
                    ]);
                    setNewTableName("");
                    toast.success("Created new database table!");
                  }}
                  className="flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2.5 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="size-3.5" /> Create Table
                </button>
              </div>

              <div className="divide-y divide-white/[0.06] rounded-2xl bg-[#1b1b1b] border border-white/[0.08] overflow-hidden">
                {dbTables.map((t, i) => (
                  <div key={i} className="flex items-center justify-between px-4 py-3.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <Database className="size-3.5 text-neutral-300" />
                        <span className="text-sm font-semibold text-white font-mono">{t.name}</span>
                        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 border border-emerald-500/30">
                          RLS {t.rls}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-400 mt-0.5">
                        {t.rows} records · Updated {t.updated}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setDbTables((prev) =>
                          prev.map((item, idx) => (idx === i ? { ...item, rows: item.rows + 1 } : item)),
                        );
                        toast.success(`Inserted sample row into "${t.name}"`);
                      }}
                      className="rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-[#2d2d2d] cursor-pointer"
                    >
                      + Insert Row
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== SUBVIEW: USERS & AUTH ==================== */}
          {view === "users" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-white">Users & Authentication</h3>
                <p className="text-xs text-neutral-400">
                  Manage user accounts, login providers, and access roles for {projectName}
                </p>
              </div>

              <div className="rounded-2xl bg-[#1b1b1b] p-4 border border-white/[0.08] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-white">Email & Password Sign-Up</p>
                    <p className="text-[11px] text-neutral-400">Allow users to register and sign in</p>
                  </div>
                  <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
                    Enabled
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-white/[0.06] pt-3">
                  <div>
                    <p className="text-xs font-semibold text-white">Auto-Confirm User Emails</p>
                    <p className="text-[11px] text-neutral-400">Let users log in immediately without waiting</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRequireEmailConfirm((v) => !v)}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer",
                      !requireEmailConfirm ? "bg-white text-neutral-950" : "bg-[#242424] text-neutral-300 border border-white/[0.1]",
                    )}
                  >
                    {!requireEmailConfirm ? "Auto-Confirm ON" : "Verification Required"}
                  </button>
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="Invite or add user email..."
                  className="flex-1 rounded-2xl border border-white/[0.1] bg-[#242424] px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newUserEmail.trim()) return;
                    setAuthUsers((prev) => [
                      {
                        id: `usr_${Date.now()}`,
                        email: newUserEmail.trim(),
                        role: "Member",
                        provider: "Invited",
                        created: "Just now",
                      },
                      ...prev,
                    ]);
                    setNewUserEmail("");
                    toast.success("User added to project!");
                  }}
                  className="flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2.5 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="size-3.5" /> Add User
                </button>
              </div>

              <div className="divide-y divide-white/[0.06] rounded-2xl bg-[#1b1b1b] border border-white/[0.08] overflow-hidden">
                {authUsers.map((u) => (
                  <div key={u.id} className="flex items-center justify-between px-4 py-3">
                    <div>
                      <p className="text-xs font-semibold text-white">{u.email}</p>
                      <p className="text-[11px] text-neutral-400">
                        {u.provider} · Joined {u.created}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#242424] border border-white/[0.08] px-2.5 py-1 text-[10px] font-semibold text-neutral-300">
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== SUBVIEW: STORAGE ==================== */}
          {view === "storage" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-white">Cloud Storage Buckets</h3>
                <p className="text-xs text-neutral-400">
                  Store user uploads, images, PDFs, and media assets
                </p>
              </div>

              <div className="flex gap-2">
                <input
                  value={newBucketName}
                  onChange={(e) => setNewBucketName(e.target.value)}
                  placeholder="New bucket name (e.g. invoices, uploads)..."
                  className="flex-1 rounded-2xl border border-white/[0.1] bg-[#242424] px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newBucketName.trim()) return;
                    setBuckets((prev) => [
                      ...prev,
                      {
                        name: newBucketName.trim().toLowerCase().replace(/\s+/g, "-"),
                        access: "Public",
                        files: 0,
                        size: "0 KB",
                      },
                    ]);
                    setNewBucketName("");
                    toast.success("Created cloud storage bucket!");
                  }}
                  className="flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2.5 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="size-3.5" /> New Bucket
                </button>
              </div>

              <div className="divide-y divide-white/[0.06] rounded-2xl bg-[#1b1b1b] border border-white/[0.08] overflow-hidden">
                {buckets.map((b, idx) => (
                  <div key={idx} className="flex items-center justify-between px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <HardDrive className="size-4 text-neutral-300" />
                      <div>
                        <p className="text-sm font-semibold text-white">{b.name}</p>
                        <p className="text-[11px] text-neutral-400">
                          {b.files} files · {b.size}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#242424] border border-white/[0.08] px-2.5 py-1 text-[11px] font-medium text-neutral-300">
                      {b.access}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==================== SUBVIEW: AI ==================== */}
          {view === "ai" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-white">AI Models & Gateway</h3>
                <p className="text-xs text-neutral-400">
                  Configure AI capabilities, multimodal vision, and code generation for {projectName}
                </p>
              </div>

              <div className="rounded-2xl bg-[#1b1b1b] p-4 border border-white/[0.08] space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">MyGen 1.1 Cloud Gateway</p>
                    <p className="text-xs text-neutral-400">
                      Zero-config LLM, Vision UI Replication & Unlimited Folder Architect
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAiGatewayEnabled((v) => !v)}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer",
                      aiGatewayEnabled ? "bg-emerald-600 text-white" : "bg-[#242424] text-neutral-300 border border-white/[0.1]",
                    )}
                  >
                    {aiGatewayEnabled ? "Active" : "Paused"}
                  </button>
                </div>

                <div className="border-t border-white/[0.06] pt-3 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Screenshot-to-Exact-UI Engine</span>
                    <span className="font-semibold text-emerald-400">Enabled (1:1 Match)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Multi-Folder Generation Authority</span>
                    <span className="font-semibold text-white">Unlimited Folders & Files</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-400">In-Place Code Editing</span>
                    <span className="font-semibold text-white">Active</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SUBVIEW: PAYMENTS ==================== */}
          {view === "payments" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-white">Payment Gateways & Checkout</h3>
                <p className="text-xs text-neutral-400">
                  Connect Stripe, Razorpay, PayPal, or Apple/Google Pay to accept payments in {projectName}
                </p>
              </div>

              <div className="space-y-2.5">
                {PAYMENT_PROVIDERS.map((p) => {
                  const isConnected = Boolean(connectedPayments[p.id]);
                  const isConfiguring = activePaymentConfig === p.id;
                  return (
                    <div
                      key={p.id}
                      className="rounded-2xl bg-[#1b1b1b] border border-white/[0.08] p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              "flex size-10 shrink-0 items-center justify-center rounded-xl text-white font-bold text-sm",
                              p.color,
                            )}
                          >
                            {p.name.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-semibold text-white">{p.name}</h4>
                              <span className="rounded-full bg-[#242424] border border-white/[0.08] px-2 py-0.5 text-[10px] font-medium text-neutral-300">
                                {p.badge}
                              </span>
                            </div>
                            <p className="text-xs text-neutral-400">{p.desc}</p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setActivePaymentConfig(isConfiguring ? null : p.id)
                          }
                          className={cn(
                            "shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer",
                            isConnected
                              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                              : "bg-white text-neutral-950 hover:bg-neutral-200",
                          )}
                        >
                          {isConnected ? "Connected ✓" : "Connect"}
                        </button>
                      </div>

                      {isConfiguring && (
                        <div className="border-t border-white/[0.06] pt-3 space-y-2.5">
                          <label className="block text-[11px] font-semibold text-neutral-300">
                            {p.name} API / Secret Key ({p.keyPrefix})
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="password"
                              value={paymentKeys[p.id] || ""}
                              onChange={(e) =>
                                setPaymentKeys((prev) => ({ ...prev, [p.id]: e.target.value }))
                              }
                              placeholder={`Paste ${p.name} key (${p.keyPrefix})`}
                              className="flex-1 rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-2 text-xs font-mono text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setConnectedPayments((prev) => ({ ...prev, [p.id]: true }));
                                setActivePaymentConfig(null);
                                toast.success(`${p.name} payment gateway connected to ${projectName}!`);
                              }}
                              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 cursor-pointer"
                            >
                              Save & Enable
                            </button>
                          </div>
                          {isConnected && (
                            <button
                              type="button"
                              onClick={() => {
                                setConnectedPayments((prev) => ({ ...prev, [p.id]: false }));
                                setActivePaymentConfig(null);
                                toast.info(`Disconnected ${p.name}`);
                              }}
                              className="text-[11px] text-red-400 hover:underline cursor-pointer"
                            >
                              Disconnect {p.name}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== SUBVIEW: EMAIL ==================== */}
          {view === "email" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-white">Transactional Emails & SMTP</h3>
                <p className="text-xs text-neutral-400">
                  Configure welcome emails, OTP verification, receipts, and notifications
                </p>
              </div>

              <div className="space-y-2">
                {EMAIL_PROVIDERS.map((ep) => {
                  const active = connectedEmail === ep.id;
                  return (
                    <button
                      key={ep.id}
                      type="button"
                      onClick={() => {
                        setConnectedEmail(ep.id);
                        toast.success(`Switched email provider to ${ep.name}`);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-2xl border p-4 text-left transition cursor-pointer",
                        active
                          ? "border-white/30 bg-[#242424]"
                          : "border-white/[0.08] bg-[#1b1b1b] hover:bg-[#222222]",
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <Mail className="size-4 text-neutral-300" />
                        <div>
                          <p className="text-sm font-semibold text-white">{ep.name}</p>
                          <p className="text-xs text-neutral-400">{ep.domain}</p>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                          active ? "bg-white text-neutral-950" : "bg-[#242424] text-neutral-300 border border-white/[0.08]",
                        )}
                      >
                        {active ? "Active" : ep.status}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl bg-[#1b1b1b] p-4 border border-white/[0.08] space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Send Test Email
                </h4>
                <div className="flex gap-2">
                  <input
                    value={testRecipient}
                    onChange={(e) => setTestRecipient(e.target.value)}
                    placeholder="Enter recipient email address..."
                    className="flex-1 rounded-xl border border-white/[0.1] bg-[#242424] px-3 py-2 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/30"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!testRecipient.trim()) {
                        toast.error("Enter an email address first");
                        return;
                      }
                      toast.success(`Test email dispatched to ${testRecipient.trim()}!`);
                      setTestRecipient("");
                    }}
                    className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 cursor-pointer whitespace-nowrap"
                  >
                    Send Test
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SUBVIEW: HISTORY (Code & Build History) ==================== */}
          {view === "history" && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-bold text-white">Code & Build History</h3>
                <p className="text-xs text-neutral-400">
                  Switch between projects or delete projects from history
                </p>
              </div>

              <div className="space-y-2">
                {history.length === 0 ? (
                  <p className="text-xs text-neutral-400 py-6 text-center">No project history yet.</p>
                ) : (
                  history.map((h) => {
                    const isCurrent = h.id === currentProjectId || h.name === projectName;
                    return (
                      <div
                        key={h.id}
                        className={cn(
                          "flex items-center justify-between gap-3 rounded-2xl border p-4 transition",
                          isCurrent ? "border-white/30 bg-[#242424]" : "border-white/[0.08] bg-[#1b1b1b]",
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onSelectHistoryProject(h);
                            onClose();
                          }}
                          className="flex-1 text-left min-w-0 cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-white truncate">
                              {h.name}
                            </span>
                            {isCurrent && (
                              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-neutral-950">
                                Current
                              </span>
                            )}
                            <span className="text-xs text-neutral-400">
                              · {h.files?.length || 0} files
                            </span>
                          </div>
                          <p className="text-xs text-neutral-400 truncate mt-0.5">{h.idea}</p>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => onDeleteHistoryProject(h, e)}
                          className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition cursor-pointer"
                          title="Delete project"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
