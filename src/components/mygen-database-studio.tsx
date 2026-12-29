import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BarChart3,
  Check,
  Copy,
  Database,
  DollarSign,
  Download,
  Globe,
  KeyRound,
  Loader2,
  MessageSquare,
  Monitor,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  Tablet,
  Trash2,
  TrendingUp,
  Users,
  X,
  Calendar,
} from "lucide-react";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { toast } from "sonner";
import { auth, db } from "@/lib/firebase";
import { GoogleLogo } from "@/components/icons/app-logos";
import { cn } from "@/lib/utils";

interface MyGenAppSettings {
  authMode: "mygen-google" | "custom" | "none";
  customAuthProvider?: string;
  customGoogleClientId?: string;
  allowSignups: boolean;
  maintenanceMode: boolean;
  analyticsEnabled: boolean;
  allowedOrigin?: string;
  updatedAt: string;
}

interface PublicDbInfo {
  dbId: string;
  projectId: string;
  projectName: string;
  apiKeyPrefix: string;
  endpoint: string;
  collections: string[];
  docCounts: Record<string, number>;
  settings: MyGenAppSettings;
  createdAt: string;
  updatedAt: string;
}

interface AppAnalytics {
  dbId: string;
  projectId: string;
  projectName: string;
  createdAt: string;
  daysLive: number;
  businessDays: number;
  totalRevenue: number;
  mrr: number;
  annualRevenue: number;
  currency: string;
  ordersCount: number;
  activeUsers: number;
  totalVisits: number;
  totalLogins: number;
  totalMessages: number;
  chartSeries: Array<{
    date: string;
    label: string;
    visits: number;
    users: number;
    revenue: number;
    messages: number;
  }>;
  countries: Array<{ country: string; count: number; pct: number }>;
  devices: Array<{ device: string; count: number; pct: number }>;
}

export interface MyGenDatabaseStudioProps {
  open: boolean;
  onClose: () => void;
  projectId: string;
  projectName: string;
  dbId?: string;
  onDbUpdated?: (meta: {
    dbId: string;
    endpoint: string;
    apiKeyPrefix: string;
    collections: string[];
    authMode?: "mygen-google" | "custom" | "none";
  }) => void;
}

const COLLECTION_LABELS: Record<string, string> = {
  users: "Users & Logins",
  messages: "Messages",
  orders: "Orders & Revenue",
  visits: "Visits",
  items: "App Items",
  settings: "Settings Docs",
};

function formatCurrency(amount: number, currency = "USD") {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: amount >= 1000 ? 0 : 2,
    }).format(amount || 0);
  } catch {
    return `$${(amount || 0).toLocaleString()}`;
  }
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function rowsToCsv(rows: Array<Record<string, any>>): string {
  if (!rows.length) return "";
  const keys = Array.from(
    rows.reduce<Set<string>>((set, row) => {
      Object.keys(row || {}).forEach((k) => set.add(k));
      return set;
    }, new Set<string>()),
  );
  const escape = (v: unknown) => {
    const s = typeof v === "object" && v !== null ? JSON.stringify(v) : String(v ?? "");
    return `"${s.replace(/"/g, '""')}"`;
  };
  return [keys.map(escape).join(","), ...rows.map((r) => keys.map((k) => escape(r[k])).join(","))].join("\n");
}

export function MyGenDatabaseStudio({
  open,
  onClose,
  projectId,
  projectName,
  dbId,
  onDbUpdated,
}: MyGenDatabaseStudioProps) {
  const [mainTab, setMainTab] = useState<"analytics" | "database">("analytics");
  const [dbSubTab, setDbSubTab] = useState<"records" | "settings">("records");
  const [chartMetric, setChartMetric] = useState<"revenue" | "visits" | "users" | "messages">("revenue");

  const [loading, setLoading] = useState(false);
  const [dbInfo, setDbInfo] = useState<PublicDbInfo | null>(null);
  const [analytics, setAnalytics] = useState<AppAnalytics | null>(null);

  const [activeCollection, setActiveCollection] = useState("users");
  const [records, setRecords] = useState<Array<Record<string, any>>>([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [newTableName, setNewTableName] = useState("");
  const [showAddTable, setShowAddTable] = useState(false);
  const [showAddRecord, setShowAddRecord] = useState(false);
  const [newRecordJson, setNewRecordJson] = useState('{\n  "title": "",\n  "notes": ""\n}');

  const [showEventDrawer, setShowEventDrawer] = useState(false);
  const [eventType, setEventType] = useState<"order" | "visit" | "message">("order");
  const [eventAmount, setEventAmount] = useState("49");
  const [eventItem, setEventItem] = useState("Pro Plan Subscription");
  const [eventMessage, setEventMessage] = useState("");
  const [eventCountry, setEventCountry] = useState("US");
  const [eventDevice, setEventDevice] = useState<"Mobile" | "Desktop" | "Tablet">("Mobile");
  const [eventBusy, setEventBusy] = useState(false);

  const [settingsDraft, setSettingsDraft] = useState<MyGenAppSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [rotatingKey, setRotatingKey] = useState(false);
  const [freshApiKey, setFreshApiKey] = useState("");
  const [testingGoogleLogin, setTestingGoogleLogin] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyText = (text: string, id: string) => {
    void navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const onDbUpdatedRef = useRef(onDbUpdated);
  onDbUpdatedRef.current = onDbUpdated;

  const loadAnalytics = useCallback(async () => {
    if (!projectId && !dbId) return;
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (dbId) qs.set("dbId", dbId);
      qs.set("projectId", projectId || dbId || "default_app");
      qs.set("projectName", projectName || "MyGen App");
      const res = await fetch(`/api/mygen-db/analytics?${qs.toString()}`);
      if (!res.ok) throw new Error("Failed to load app analytics");
      const json = (await res.json()) as { database?: PublicDbInfo; analytics?: AppAnalytics };
      if (json.database) {
        setDbInfo(json.database);
        setSettingsDraft(json.database.settings);
        onDbUpdatedRef.current?.({
          dbId: json.database.dbId,
          endpoint: json.database.endpoint,
          apiKeyPrefix: json.database.apiKeyPrefix,
          collections: json.database.collections,
          authMode: json.database.settings?.authMode,
        });
        if (auth.currentUser?.uid) {
          void setDoc(doc(db, "mygen_databases", json.database.dbId), {
            dbId: json.database.dbId,
            projectId: json.database.projectId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 128),
            projectName: (projectName || json.database.projectName || "MyGen App").slice(0, 120),
            userId: auth.currentUser.uid,
            apiKeyPrefix: json.database.apiKeyPrefix,
            endpoint: json.database.endpoint,
            collections: (json.database.collections || []).slice(0, 32),
            createdAt: json.database.createdAt || new Date().toISOString(),
            updatedAt: json.database.updatedAt || new Date().toISOString(),
          }).catch(() => {});
        }
      }
      if (json.analytics) setAnalytics(json.analytics);
    } catch (err: any) {
      toast.error(err?.message || "Could not load Database & Analytics.");
    } finally {
      setLoading(false);
    }
  }, [dbId, projectId, projectName]);

  const loadRecords = useCallback(
    async (collectionName: string, targetDbId?: string) => {
      const effectiveDbId = targetDbId || dbInfo?.dbId || dbId;
      if (!effectiveDbId && !projectId) return;
      setRecordsLoading(true);
      try {
        const qs = new URLSearchParams({ collection: collectionName });
        if (effectiveDbId) qs.set("dbId", effectiveDbId);
        else qs.set("projectId", projectId);
        qs.set("projectName", projectName || "MyGen App");
        const res = await fetch(`/api/mygen-db/records?${qs.toString()}`);
        if (!res.ok) throw new Error("Failed to load records");
        const json = (await res.json()) as {
          database?: PublicDbInfo;
          documents?: Array<Record<string, any>>;
        };
        if (json.database) setDbInfo(json.database);
        setRecords(Array.isArray(json.documents) ? json.documents : []);
      } catch (err: any) {
        toast.error(err?.message || "Failed to load collection records.");
      } finally {
        setRecordsLoading(false);
      }
    },
    [dbId, dbInfo?.dbId, projectId, projectName],
  );

  useEffect(() => {
    if (!open) return;
    setFreshApiKey("");
    void loadAnalytics();
  }, [open, loadAnalytics]);

  useEffect(() => {
    if (!open || mainTab !== "database" || dbSubTab !== "records" || !dbInfo?.dbId) return;
    void loadRecords(activeCollection, dbInfo.dbId);
  }, [open, mainTab, dbSubTab, activeCollection, dbInfo?.dbId, loadRecords]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return records;
    return records.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }, [records, searchQuery]);

  const handleSaveSettings = async () => {
    if (!dbInfo?.dbId || !settingsDraft) return;
    setSavingSettings(true);
    try {
      const res = await fetch("/api/mygen-db/analytics", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          dbId: dbInfo.dbId,
          projectId: dbInfo.projectId,
          settings: settingsDraft,
        }),
      });
      if (!res.ok) throw new Error("Failed to save settings");
      const json = (await res.json()) as { settings: MyGenAppSettings };
      setSettingsDraft(json.settings);
      setDbInfo((prev) => (prev ? { ...prev, settings: json.settings } : prev));
      onDbUpdated?.({
        dbId: dbInfo.dbId,
        endpoint: dbInfo.endpoint,
        apiKeyPrefix: dbInfo.apiKeyPrefix,
        collections: dbInfo.collections,
        authMode: json.settings.authMode,
      });
      toast.success("Database & login settings saved.");
    } catch (err: any) {
      toast.error(err?.message || "Could not save settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleRotateKey = async () => {
    if (!dbInfo) return;
    setRotatingKey(true);
    try {
      const res = await fetch("/api/mygen-db/provision", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          projectId: dbInfo.projectId,
          projectName: dbInfo.projectName,
          ownerId: auth.currentUser?.uid || undefined,
          rotateKey: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Failed to rotate key");
      if (json?.database?.apiKey) {
        setFreshApiKey(json.database.apiKey);
        setDbInfo((prev) =>
          prev ? { ...prev, apiKeyPrefix: json.database.apiKeyPrefix || prev.apiKeyPrefix } : prev,
        );
        toast.success("New API key generated — copy it now.");
      }
    } catch (err: any) {
      toast.error(err?.message || "Could not rotate API key.");
    } finally {
      setRotatingKey(false);
    }
  };

  const handleTestGoogleLogin = async () => {
    if (!dbInfo?.dbId) return;
    setTestingGoogleLogin(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const cred = await signInWithPopup(auth, provider);
      const u = cred.user;
      await fetch("/api/mygen-db/analytics", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          dbId: dbInfo.dbId,
          projectId: dbInfo.projectId,
          type: "login",
          userEmail: u.email || "",
          userName: u.displayName || u.email?.split("@")[0] || "Google User",
          userPhoto: u.photoURL || "",
          provider: "mygen-google",
        }),
      });
      toast.success(`Signed in as ${u.displayName || u.email} — logged to Users table.`);
      await loadAnalytics();
      if (mainTab === "database" && activeCollection === "users") {
        await loadRecords("users", dbInfo.dbId);
      }
    } catch (err: any) {
      if (err?.code === "auth/popup-closed-by-user") {
        toast.info("Google sign-in popup closed.");
      } else {
        toast.error(err?.message || "Could not complete Google login test.");
      }
    } finally {
      setTestingGoogleLogin(false);
    }
  };

  const handleRecordEvent = async () => {
    if (!dbInfo?.dbId) return;
    setEventBusy(true);
    try {
      const payload: Record<string, any> = {
        dbId: dbInfo.dbId,
        projectId: dbInfo.projectId,
        type: eventType,
        country: eventCountry,
        device: eventDevice,
      };
      if (eventType === "order") {
        payload.amount = Number(eventAmount || 0);
        payload.item = eventItem.trim() || "App Order";
        payload.currency = "USD";
        payload.userName = auth.currentUser?.displayName || "Customer";
        payload.userEmail = auth.currentUser?.email || "";
      } else if (eventType === "message") {
        if (!eventMessage.trim()) {
          toast.info("Enter a message first.");
          setEventBusy(false);
          return;
        }
        payload.text = eventMessage.trim();
        payload.userName = auth.currentUser?.displayName || "User";
      } else {
        payload.userEmail = auth.currentUser?.email || "";
      }
      const res = await fetch("/api/mygen-db/analytics", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Could not log event");
      const json = await res.json();
      if (json.analytics) setAnalytics(json.analytics);
      setEventMessage("");
      setShowEventDrawer(false);
      toast.success(`Recorded ${eventType} in live app database.`);
      if (mainTab === "database") {
        await loadRecords(activeCollection, dbInfo.dbId);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to record event.");
    } finally {
      setEventBusy(false);
    }
  };

  const handleCreateCollection = async () => {
    if (!dbInfo?.dbId || !newTableName.trim()) return;
    try {
      const res = await fetch("/api/mygen-db/records", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          dbId: dbInfo.dbId,
          action: "create_collection",
          collection: newTableName.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Could not create table");
      const created = newTableName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "_");
      setNewTableName("");
      setShowAddTable(false);
      setDbInfo((prev) => (prev ? { ...prev, collections: json.collections || prev.collections } : prev));
      setActiveCollection(created);
      setDbSubTab("records");
      toast.success(`Created table "${created}".`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to create table.");
    }
  };

  const handleAddRecord = async () => {
    if (!dbInfo?.dbId) return;
    try {
      const parsed = JSON.parse(newRecordJson);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Record must be a JSON object");
      }
      const res = await fetch("/api/mygen-db/records", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          dbId: dbInfo.dbId,
          collection: activeCollection,
          data: parsed,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Could not add record");
      setShowAddRecord(false);
      toast.success(`Added record to ${activeCollection}.`);
      await loadRecords(activeCollection, dbInfo.dbId);
      await loadAnalytics();
    } catch (err: any) {
      toast.error(err?.message || "Invalid JSON or server error.");
    }
  };

  const handleDeleteRecord = async (docId: string) => {
    if (!dbInfo?.dbId) return;
    try {
      const res = await fetch("/api/mygen-db/records", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          dbId: dbInfo.dbId,
          collection: activeCollection,
          id: docId,
        }),
      });
      if (!res.ok) throw new Error("Failed to delete record");
      setRecords((prev) => prev.filter((r) => r.id !== docId));
      await loadAnalytics();
      toast.success("Record deleted.");
    } catch (err: any) {
      toast.error(err?.message || "Could not delete record.");
    }
  };

  const handleClearCollection = async () => {
    if (!dbInfo?.dbId) return;
    try {
      const res = await fetch("/api/mygen-db/records", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          dbId: dbInfo.dbId,
          collection: activeCollection,
          clearAll: true,
        }),
      });
      if (!res.ok) throw new Error("Failed to clear table");
      setRecords([]);
      await loadAnalytics();
      toast.success(`Cleared ${activeCollection}.`);
    } catch (err: any) {
      toast.error(err?.message || "Could not clear table.");
    }
  };

  if (!open) return null;

  const createdLabel = analytics?.createdAt
    ? new Date(analytics.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Today";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 flex h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/[0.12] bg-[#0c0d13] text-neutral-100 shadow-2xl">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-[#10121a] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 border border-blue-400/30 text-blue-300">
              <Database className="size-4" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm sm:text-base font-semibold text-white">
                {projectName || "App"} · Database &amp; Revenue
              </h2>
              <p className="truncate text-[11px] text-neutral-400">
                {dbInfo?.dbId ? `Connected · ${dbInfo.dbId}` : "Connecting app backend…"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Two Main Options Requested by User */}
            <div className="inline-flex rounded-xl border border-white/[0.1] bg-[#0a0b10] p-1 text-xs">
              <button
                type="button"
                onClick={() => setMainTab("analytics")}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition cursor-pointer",
                  mainTab === "analytics"
                    ? "bg-white text-neutral-950 font-semibold"
                    : "text-neutral-400 hover:text-white",
                )}
              >
                <BarChart3 className="size-3.5" />
                <span>Revenue &amp; Analytics</span>
              </button>
              <button
                type="button"
                onClick={() => setMainTab("database")}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition cursor-pointer",
                  mainTab === "database"
                    ? "bg-white text-neutral-950 font-semibold"
                    : "text-neutral-400 hover:text-white",
                )}
              >
                <Database className="size-3.5" />
                <span>Database</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => void loadAnalytics()}
              className="flex size-8 items-center justify-center rounded-lg border border-white/[0.1] bg-[#161924] text-neutral-300 hover:text-white hover:bg-[#1e2230] transition cursor-pointer"
              title="Refresh live data"
            >
              <RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="flex size-8 items-center justify-center rounded-lg border border-white/[0.1] bg-[#161924] text-neutral-300 hover:text-white hover:bg-[#1e2230] transition cursor-pointer"
              aria-label="Close database panel"
            >
              <X className="size-4" />
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {loading && !analytics ? (
            <div className="flex h-full items-center justify-center gap-2 text-sm text-neutral-400">
              <Loader2 className="size-4 animate-spin text-blue-400" />
              <span>Loading app database and analytics…</span>
            </div>
          ) : mainTab === "analytics" ? (
            <div className="space-y-5">
              {/* Top Action Row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-neutral-400">
                  <Calendar className="size-3.5 text-blue-400" />
                  <span>Launched {createdLabel}</span>
                  <span>·</span>
                  <span className="text-neutral-200 font-medium">
                    {analytics?.daysLive || 1} day{(analytics?.daysLive || 1) === 1 ? "" : "s"} live
                  </span>
                  <span>·</span>
                  <span className="text-neutral-200 font-medium">
                    {analytics?.businessDays || 1} business day{(analytics?.businessDays || 1) === 1 ? "" : "s"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowEventDrawer((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
                >
                  <Plus className="size-3.5" />
                  <span>Log Revenue / Event</span>
                </button>
              </div>

              {showEventDrawer && (
                <div className="rounded-2xl border border-blue-500/30 bg-[#121624] p-4 grid grid-cols-1 sm:grid-cols-6 gap-2.5 items-end">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1">
                      Type
                    </label>
                    <select
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value as any)}
                      className="w-full rounded-lg border border-white/[0.12] bg-[#0b0d14] px-2.5 py-2 text-xs text-white outline-none"
                    >
                      <option value="order">Revenue / Sale</option>
                      <option value="visit">App Visit</option>
                      <option value="message">User Message</option>
                    </select>
                  </div>

                  {eventType === "order" && (
                    <>
                      <div>
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1">
                          Amount ($)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={eventAmount}
                          onChange={(e) => setEventAmount(e.target.value)}
                          className="w-full rounded-lg border border-white/[0.12] bg-[#0b0d14] px-2.5 py-2 text-xs text-white outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1">
                          Item / Plan
                        </label>
                        <input
                          type="text"
                          value={eventItem}
                          onChange={(e) => setEventItem(e.target.value)}
                          className="w-full rounded-lg border border-white/[0.12] bg-[#0b0d14] px-2.5 py-2 text-xs text-white outline-none"
                        />
                      </div>
                    </>
                  )}

                  {eventType === "message" && (
                    <div className="sm:col-span-3">
                      <label className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1">
                        Message Text
                      </label>
                      <input
                        type="text"
                        value={eventMessage}
                        onChange={(e) => setEventMessage(e.target.value)}
                        placeholder="Customer inquiry or chat message…"
                        className="w-full rounded-lg border border-white/[0.12] bg-[#0b0d14] px-2.5 py-2 text-xs text-white outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1">
                      Country
                    </label>
                    <input
                      type="text"
                      value={eventCountry}
                      onChange={(e) => setEventCountry(e.target.value)}
                      placeholder="US, IN, UK…"
                      className="w-full rounded-lg border border-white/[0.12] bg-[#0b0d14] px-2.5 py-2 text-xs text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1">
                      Device
                    </label>
                    <select
                      value={eventDevice}
                      onChange={(e) => setEventDevice(e.target.value as any)}
                      className="w-full rounded-lg border border-white/[0.12] bg-[#0b0d14] px-2.5 py-2 text-xs text-white outline-none"
                    >
                      <option value="Mobile">Mobile</option>
                      <option value="Desktop">Desktop</option>
                      <option value="Tablet">Tablet</option>
                    </select>
                  </div>

                  <div className="flex gap-1.5 sm:justify-end">
                    <button
                      type="button"
                      disabled={eventBusy}
                      onClick={() => void handleRecordEvent()}
                      className="inline-flex h-9 items-center justify-center rounded-lg bg-white px-4 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 cursor-pointer disabled:opacity-50"
                    >
                      {eventBusy ? <Loader2 className="size-3.5 animate-spin" /> : "Save"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowEventDrawer(false)}
                      className="inline-flex h-9 items-center justify-center rounded-lg border border-white/[0.12] px-3 text-xs text-neutral-300 hover:text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Primary KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="rounded-2xl border border-white/[0.08] bg-[#13151e] p-4">
                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span>App Revenue</span>
                    <DollarSign className="size-4 text-emerald-400" />
                  </div>
                  <div className="mt-2 text-2xl font-bold tabular-nums text-white">
                    {formatCurrency(analytics?.totalRevenue || 0, analytics?.currency)}
                  </div>
                  <div className="mt-1 text-[11px] text-neutral-400">
                    {analytics?.ordersCount || 0} recorded order{(analytics?.ordersCount || 0) === 1 ? "" : "s"}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#13151e] p-4">
                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span>Annual Revenue</span>
                    <TrendingUp className="size-4 text-blue-400" />
                  </div>
                  <div className="mt-2 text-2xl font-bold tabular-nums text-white">
                    {formatCurrency(analytics?.annualRevenue || 0, analytics?.currency)}
                  </div>
                  <div className="mt-1 text-[11px] text-neutral-400">
                    30-day run rate: {formatCurrency(analytics?.mrr || 0, analytics?.currency)}/mo
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#13151e] p-4">
                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span>Active Users</span>
                    <Users className="size-4 text-violet-400" />
                  </div>
                  <div className="mt-2 text-2xl font-bold tabular-nums text-white">
                    {(analytics?.activeUsers || 0).toLocaleString()}
                  </div>
                  <div className="mt-1 text-[11px] text-neutral-400">
                    {analytics?.totalVisits || 0} visits · {analytics?.totalLogins || 0} logins
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#13151e] p-4">
                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span>Messages &amp; Age</span>
                    <MessageSquare className="size-4 text-amber-400" />
                  </div>
                  <div className="mt-2 text-2xl font-bold tabular-nums text-white">
                    {(analytics?.totalMessages || 0).toLocaleString()}
                  </div>
                  <div className="mt-1 text-[11px] text-neutral-400">
                    {analytics?.daysLive || 1}d live · {analytics?.businessDays || 1} business d
                  </div>
                </div>
              </div>

              {/* Growth Graph */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#13151e] p-4 sm:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-white">14-Day App Activity</h3>
                    <p className="text-[11px] text-neutral-400">
                      Live data collected from your app preview and shared QR link.
                    </p>
                  </div>
                  <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#0b0d14] p-0.5 text-[11px]">
                    {(["revenue", "visits", "users", "messages"] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setChartMetric(m)}
                        className={cn(
                          "rounded-lg px-2.5 py-1 capitalize font-medium transition cursor-pointer",
                          chartMetric === m ? "bg-blue-600 text-white" : "text-neutral-400 hover:text-white",
                        )}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analytics?.chartSeries || []} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                      <defs>
                        <linearGradient id="mgAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.38} />
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                      <XAxis dataKey="label" tick={{ fill: "#9ca3af", fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "#9ca3af", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{
                          background: "#0f1119",
                          border: "1px solid rgba(255,255,255,0.12)",
                          borderRadius: 12,
                          fontSize: 12,
                          color: "#fff",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey={chartMetric}
                        stroke="#60a5fa"
                        strokeWidth={2}
                        fill="url(#mgAreaGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Countries & Devices */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-white/[0.08] bg-[#13151e] p-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Globe className="size-4 text-sky-400" />
                    <span>Countries &amp; Locations</span>
                  </div>
                  {analytics?.countries?.length ? (
                    <div className="space-y-2.5">
                      {analytics.countries.map((c) => (
                        <div key={c.country} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-neutral-200">{c.country}</span>
                            <span className="tabular-nums text-neutral-400">
                              {c.count} ({c.pct}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                            <div
                              className="h-full rounded-full bg-sky-500"
                              style={{ width: `${Math.max(4, c.pct)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="py-6 text-center text-xs text-neutral-500">
                      No visits recorded yet. Open your app preview or share via QR to track visitor locations.
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#13151e] p-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Smartphone className="size-4 text-emerald-400" />
                    <span>Devices Used</span>
                  </div>
                  {analytics?.devices?.length ? (
                    <div className="space-y-2.5">
                      {analytics.devices.map((d) => {
                        const DevIcon =
                          d.device === "Mobile" ? Smartphone : d.device === "Tablet" ? Tablet : Monitor;
                        return (
                          <div key={d.device} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="inline-flex items-center gap-1.5 text-neutral-200">
                                <DevIcon className="size-3.5 text-neutral-400" />
                                {d.device}
                              </span>
                              <span className="tabular-nums text-neutral-400">
                                {d.count} ({d.pct}%)
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                              <div
                                className="h-full rounded-full bg-emerald-500"
                                style={{ width: `${Math.max(4, d.pct)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="py-6 text-center text-xs text-neutral-500">
                      Device breakdown (Mobile, Desktop, Tablet) appears automatically once users visit.
                    </p>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row gap-4 min-h-[520px]">
              {/* Left Rail: Tables + Settings */}
              <aside className="w-full md:w-56 shrink-0 space-y-1 rounded-2xl border border-white/[0.08] bg-[#11131b] p-2.5">
                <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                  Tables
                </div>
                {(dbInfo?.collections || ["users", "messages", "orders", "visits", "items"]).map((col) => {
                  const active = dbSubTab === "records" && activeCollection === col;
                  return (
                    <button
                      key={col}
                      type="button"
                      onClick={() => {
                        setDbSubTab("records");
                        setActiveCollection(col);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition cursor-pointer",
                        active
                          ? "bg-blue-600 text-white font-semibold"
                          : "text-neutral-300 hover:bg-white/[0.06] hover:text-white",
                      )}
                    >
                      <span className="truncate">{COLLECTION_LABELS[col] || col}</span>
                      <span className={cn("text-[10px] tabular-nums", active ? "text-blue-100" : "text-neutral-500")}>
                        {dbInfo?.docCounts?.[col] ?? 0}
                      </span>
                    </button>
                  );
                })}

                {showAddTable ? (
                  <div className="pt-2 space-y-1.5 px-1">
                    <input
                      value={newTableName}
                      onChange={(e) => setNewTableName(e.target.value)}
                      placeholder="table_name"
                      className="w-full rounded-lg border border-white/[0.14] bg-[#0a0b10] px-2.5 py-1.5 text-xs text-white outline-none"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") void handleCreateCollection();
                      }}
                    />
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => void handleCreateCollection()}
                        className="flex-1 rounded-lg bg-white py-1 text-[11px] font-semibold text-neutral-950 cursor-pointer"
                      >
                        Create
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddTable(false)}
                        className="rounded-lg border border-white/[0.12] px-2 py-1 text-[11px] text-neutral-400 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowAddTable(true)}
                    className="mt-1 flex w-full items-center gap-1.5 rounded-xl border border-dashed border-white/[0.12] px-3 py-2 text-xs text-neutral-400 hover:border-white/[0.25] hover:text-white transition cursor-pointer"
                  >
                    <Plus className="size-3.5" />
                    <span>New Table</span>
                  </button>
                )}

                <div className="my-2 border-t border-white/[0.08]" />
                <button
                  type="button"
                  onClick={() => setDbSubTab("settings")}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs transition cursor-pointer",
                    dbSubTab === "settings"
                      ? "bg-white text-neutral-950 font-semibold"
                      : "text-neutral-300 hover:bg-white/[0.06] hover:text-white",
                  )}
                >
                  <Settings className="size-3.5" />
                  <span>Auth &amp; Settings</span>
                </button>
              </aside>

              {/* Right Content */}
              <div className="flex-1 min-w-0 rounded-2xl border border-white/[0.08] bg-[#11131b] p-4 flex flex-col">
                {dbSubTab === "settings" && settingsDraft ? (
                  <div className="space-y-5 overflow-y-auto">
                    <div>
                      <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                        <ShieldCheck className="size-4 text-blue-400" />
                        <span>Login &amp; Sign-in Provider</span>
                      </h3>
                      <p className="mt-1 text-xs text-neutral-400">
                        Choose whether users sign in with MyGen&apos;s built-in Continue with Google flow or your own OAuth credentials.
                      </p>

                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {(
                          [
                            {
                              id: "mygen-google",
                              title: "MyGen Login (Google)",
                              desc: "Built-in Continue with Google — ready instantly with zero setup.",
                            },
                            {
                              id: "custom",
                              title: "Provide Your Own",
                              desc: "Use your own Google Client ID, Apple, or custom OAuth provider.",
                            },
                            {
                              id: "none",
                              title: "No Login",
                              desc: "Open guest access with no sign-in required.",
                            },
                          ] as const
                        ).map((opt) => {
                          const selected = settingsDraft.authMode === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setSettingsDraft({ ...settingsDraft, authMode: opt.id })}
                              className={cn(
                                "rounded-xl border p-3 text-left transition cursor-pointer",
                                selected
                                  ? "border-blue-400/60 bg-blue-500/15 text-white"
                                  : "border-white/[0.08] bg-[#171a26] text-neutral-300 hover:border-white/[0.2]",
                              )}
                            >
                              <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                                <span>{opt.title}</span>
                                {selected && <Check className="size-3.5 text-blue-300" />}
                              </div>
                              <p className="mt-1 text-[11px] text-neutral-400 leading-relaxed">{opt.desc}</p>
                            </button>
                          );
                        })}
                      </div>

                      {settingsDraft.authMode === "mygen-google" && (
                        <div className="mt-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3.5 flex flex-wrap items-center justify-between gap-3">
                          <div className="space-y-0.5">
                            <div className="text-xs font-semibold text-emerald-300">
                              MyGen Continue with Google is active
                            </div>
                            <p className="text-[11px] text-neutral-400">
                              Every user who signs in inside your app is recorded automatically in Users &amp; Logins.
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={testingGoogleLogin}
                            onClick={() => void handleTestGoogleLogin()}
                            className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 transition cursor-pointer disabled:opacity-60"
                          >
                            {testingGoogleLogin ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <GoogleLogo className="size-4" />
                            )}
                            <span>Test Continue with Google</span>
                          </button>
                        </div>
                      )}

                      {settingsDraft.authMode === "custom" && (
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-white/[0.08] bg-[#161924] p-3.5">
                          <div>
                            <label className="block text-[11px] font-medium text-neutral-300 mb-1">
                              OAuth Provider Name
                            </label>
                            <input
                              type="text"
                              value={settingsDraft.customAuthProvider || ""}
                              onChange={(e) =>
                                setSettingsDraft({ ...settingsDraft, customAuthProvider: e.target.value })
                              }
                              placeholder="Google OAuth, Apple Sign-in, Auth0…"
                              className="w-full rounded-lg border border-white/[0.12] bg-[#0b0d14] px-3 py-2 text-xs text-white outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-neutral-300 mb-1">
                              Public Client ID
                            </label>
                            <input
                              type="text"
                              value={settingsDraft.customGoogleClientId || ""}
                              onChange={(e) =>
                                setSettingsDraft({ ...settingsDraft, customGoogleClientId: e.target.value })
                              }
                              placeholder="xxxx.apps.googleusercontent.com"
                              className="w-full rounded-lg border border-white/[0.12] bg-[#0b0d14] px-3 py-2 text-xs font-mono text-white outline-none"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* App Controls */}
                    <div className="space-y-2.5 border-t border-white/[0.08] pt-4">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                        App Controls
                      </h4>
                      {(
                        [
                          {
                            key: "allowSignups",
                            label: "Allow New Sign-ups",
                            desc: "Turn off to freeze new user registrations.",
                          },
                          {
                            key: "analyticsEnabled",
                            label: "Track Visits & Devices",
                            desc: "Collect country, device type, and active user analytics.",
                          },
                          {
                            key: "maintenanceMode",
                            label: "Maintenance Mode",
                            desc: "Temporarily pause user access while updating your app.",
                          },
                        ] as const
                      ).map((ctrl) => (
                        <label
                          key={ctrl.key}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#161924] px-3.5 py-2.5 cursor-pointer"
                        >
                          <div>
                            <div className="text-xs font-medium text-white">{ctrl.label}</div>
                            <div className="text-[11px] text-neutral-400">{ctrl.desc}</div>
                          </div>
                          <input
                            type="checkbox"
                            checked={Boolean(settingsDraft[ctrl.key])}
                            onChange={(e) =>
                              setSettingsDraft({ ...settingsDraft, [ctrl.key]: e.target.checked })
                            }
                            className="size-4 accent-blue-500 cursor-pointer"
                          />
                        </label>
                      ))}
                    </div>

                    {/* Connection Info & Save */}
                    <div className="space-y-3 border-t border-white/[0.08] pt-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-white">
                          <KeyRound className="size-3.5 text-amber-400" />
                          <span>Database API Endpoint</span>
                        </div>
                        <button
                          type="button"
                          disabled={rotatingKey}
                          onClick={() => void handleRotateKey()}
                          className="rounded-lg border border-white/[0.12] bg-[#1a1d2a] px-2.5 py-1 text-[11px] font-medium text-neutral-200 hover:text-white cursor-pointer disabled:opacity-50"
                        >
                          {rotatingKey ? "Rotating…" : "Generate New Key"}
                        </button>
                      </div>

                      <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0a0b10] px-3 py-2 text-[11px] font-mono text-neutral-300">
                        <span className="truncate flex-1">{dbInfo?.endpoint}</span>
                        <button
                          type="button"
                          onClick={() => copyText(dbInfo?.endpoint || "", "endpoint")}
                          className="text-neutral-400 hover:text-white cursor-pointer"
                        >
                          {copiedId === "endpoint" ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
                        </button>
                      </div>

                      {freshApiKey && (
                        <div className="flex items-center gap-2 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-[11px] font-mono text-amber-200">
                          <span className="truncate flex-1">{freshApiKey}</span>
                          <button
                            type="button"
                            onClick={() => copyText(freshApiKey, "apikey")}
                            className="text-amber-300 hover:text-white cursor-pointer"
                          >
                            {copiedId === "apikey" ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                          </button>
                        </div>
                      )}

                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          disabled={savingSettings}
                          onClick={() => void handleSaveSettings()}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                        >
                          {savingSettings ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
                          <span>Save Settings</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col flex-1 min-h-0">
                    {/* Table Toolbar */}
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1 min-w-[180px] rounded-xl border border-white/[0.1] bg-[#0a0b10] px-3 py-1.5">
                        <Search className="size-3.5 text-neutral-500 shrink-0" />
                        <input
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder={`Search ${COLLECTION_LABELS[activeCollection] || activeCollection}…`}
                          className="w-full bg-transparent text-xs text-white placeholder:text-neutral-500 outline-none"
                        />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setShowAddRecord((v) => !v)}
                          className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-neutral-950 hover:bg-neutral-200 cursor-pointer"
                        >
                          <Plus className="size-3" />
                          <span>Add</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            downloadFile(
                              `${projectName || "app"}-${activeCollection}.json`,
                              JSON.stringify(filteredRecords, null, 2),
                              "application/json",
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#171a26] px-2.5 py-1.5 text-[11px] text-neutral-200 hover:text-white cursor-pointer"
                          title="Export JSON"
                        >
                          <Download className="size-3" />
                          <span>JSON</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            downloadFile(
                              `${projectName || "app"}-${activeCollection}.csv`,
                              rowsToCsv(filteredRecords),
                              "text/csv",
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#171a26] px-2.5 py-1.5 text-[11px] text-neutral-200 hover:text-white cursor-pointer"
                          title="Export CSV"
                        >
                          <Download className="size-3" />
                          <span>CSV</span>
                        </button>
                        {records.length > 0 && (
                          <button
                            type="button"
                            onClick={() => void handleClearCollection()}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                          >
                            <Trash2 className="size-3" />
                            <span>Clear</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {showAddRecord && (
                      <div className="mb-3 rounded-xl border border-blue-500/30 bg-[#0d1018] p-3 space-y-2">
                        <textarea
                          value={newRecordJson}
                          onChange={(e) => setNewRecordJson(e.target.value)}
                          rows={4}
                          className="w-full rounded-lg border border-white/[0.1] bg-[#08090f] p-2 text-xs font-mono text-white outline-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setShowAddRecord(false)}
                            className="rounded-lg border border-white/[0.1] px-3 py-1 text-[11px] text-neutral-300 cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleAddRecord()}
                            className="rounded-lg bg-blue-600 px-3 py-1 text-[11px] font-semibold text-white cursor-pointer"
                          >
                            Insert Record
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Records List */}
                    <div className="flex-1 overflow-auto rounded-xl border border-white/[0.08] bg-[#0a0b10]">
                      {recordsLoading ? (
                        <div className="flex h-44 items-center justify-center gap-2 text-xs text-neutral-400">
                          <Loader2 className="size-4 animate-spin text-blue-400" />
                          <span>Loading records…</span>
                        </div>
                      ) : filteredRecords.length === 0 ? (
                        <div className="flex h-44 flex-col items-center justify-center gap-1 px-4 text-center">
                          <p className="text-xs font-medium text-neutral-300">
                            No records in {COLLECTION_LABELS[activeCollection] || activeCollection} yet.
                          </p>
                          <p className="text-[11px] text-neutral-500">
                            Records appear automatically when users visit, sign in, message, or place orders in your app.
                          </p>
                        </div>
                      ) : (
                        <div className="divide-y divide-white/[0.06]">
                          {filteredRecords.map((row) => (
                            <div
                              key={row.id}
                              className="flex items-start justify-between gap-3 px-3.5 py-2.5 text-xs hover:bg-white/[0.03]"
                            >
                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-semibold text-white truncate max-w-[240px]">
                                    {row.name || row.sender || row.item || row.email || row.title || row.id}
                                  </span>
                                  {row.email && row.name && (
                                    <span className="text-[11px] text-neutral-400">{row.email}</span>
                                  )}
                                  {typeof row.amount === "number" && (
                                    <span className="text-[11px] font-semibold text-emerald-400 tabular-nums">
                                      {formatCurrency(row.amount, row.currency)}
                                    </span>
                                  )}
                                  {row.provider && (
                                    <span className="text-[10px] text-blue-300">{row.provider}</span>
                                  )}
                                  {row.device && (
                                    <span className="text-[10px] text-neutral-500">
                                      {row.device}
                                      {row.country && row.country !== "Unknown" ? ` · ${row.country}` : ""}
                                    </span>
                                  )}
                                </div>
                                {row.text && (
                                  <p className="text-[11px] text-neutral-300 leading-relaxed">{row.text}</p>
                                )}
                                <div className="text-[10px] font-mono text-neutral-500 truncate">
                                  {row.id} ·{" "}
                                  {row.updatedAt || row.createdAt || row.timestamp
                                    ? new Date(row.updatedAt || row.createdAt || row.timestamp).toLocaleString()
                                    : ""}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => void handleDeleteRecord(row.id)}
                                className="shrink-0 rounded-lg p-1.5 text-neutral-500 hover:bg-rose-500/15 hover:text-rose-300 transition cursor-pointer"
                                title="Delete record"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
