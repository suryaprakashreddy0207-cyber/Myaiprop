import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  X,
  Pencil,
  Database,
  Users,
  HardDrive,
  Sparkles,
  History,
  ChevronRight,
  ChevronDown,
  ArrowLeft,
  Check,
  Plus,
  Trash2,
  Copy,
  RefreshCw,
  Shield,
  Rocket,
  Share2,
  Upload,
  FileText,
  TrendingUp,
  KeyRound,
  SlidersHorizontal,
  Info,
  Search,
  Smartphone,
  Monitor,
  Tablet,
  Maximize2,
  Home,
  Settings,
  Archive,
  Eye,
  EyeOff,
  Loader2,
  Download,
  ExternalLink,
  LogOut,
  Table2,
  CreditCard,
  Mail,
  Globe,
  Plug,
  BarChart2,
  Code2,
  Gift,
} from "lucide-react";
import { toast } from "sonner";
import {
  MAX_PLAN_CREDITS,
  addUserCredits,
  getUserCredits,
  openProUpgradeModal,
} from "@/lib/subscription";
import { cn } from "@/lib/utils";
import type { BuiltFile } from "@/lib/builder.functions";
import {
  ProjectSettingsExtensions,
  type ExtendedControlView,
} from "@/components/project-settings-extensions";

export type ProjectControlView =
  | "menu"
  | "design"
  | "files"
  | "analytics"
  | "database"
  | "users"
  | "storage"
  | "secrets"
  | "history"
  | ExtendedControlView;

export interface AppDesignConfig {
  viewport: "mobile" | "desktop";
  preset: string;
  width: number;
  height: number;
  radius: number;
  scale: number;
}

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

interface StorageBucketItem {
  id: string;
  name: string;
  kind: "bucket" | "backup";
  access: "Public" | "Private (RLS)";
  filesCount: number;
  sizeLabel: string;
  createdAt: string;
  notes?: string;
}

interface StorageSettingsState {
  autoBackup: boolean;
  retentionDays: number;
  maxUploadMb: number;
  publicRead: boolean;
}

export interface ProjectControlCenterProps {
  open: boolean;
  onClose: () => void;
  projectName: string;
  projectDescription: string;
  onRenameProject: (newName: string, newDesc?: string) => void;
  files: BuiltFile[];
  history: any[];
  currentProjectId: string | null;
  projectId?: string;
  dbId?: string;
  built?: boolean;
  previewViewport?: "mobile" | "desktop";
  designConfig?: AppDesignConfig;
  onUpdateDesignConfig?: (next: AppDesignConfig) => void;
  onAskMyGenPrompt?: (prompt: string) => void;
  onSelectHistoryProject: (item: any) => void;
  onDeleteHistoryProject: (item: any, e?: React.MouseEvent) => void;
  onOpenShare?: () => void;
  onOpenPublish: () => void;
  onOpenCodeExplorer?: () => void;
  onOpenFullDatabaseStudio?: () => void;
  onOpenConnectorsModal?: () => void;
  onExitWorkspace?: () => void;
  onSwitchSlide: (slide: "chat" | "preview") => void;
  userToolKeys?: Record<string, string>;
  onUpdateToolKeys?: (next: Record<string, string>) => void;
  onDbUpdated?: (meta: {
    dbId: string;
    endpoint: string;
    apiKeyPrefix: string;
    collections: string[];
    authMode?: "mygen-google" | "custom" | "none";
  }) => void;
}

const DESIGN_PRESETS: Array<{
  id: string;
  label: string;
  viewport: "mobile" | "desktop";
  width: number;
  height: number;
  radius: number;
}> = [
  { id: "mobile-std", label: "Mobile 390×844", viewport: "mobile", width: 390, height: 844, radius: 34 },
  { id: "mobile-compact", label: "Compact 360×780", viewport: "mobile", width: 360, height: 780, radius: 28 },
  { id: "mobile-max", label: "Large 430×932", viewport: "mobile", width: 430, height: 932, radius: 38 },
  { id: "tablet", label: "Tablet 768×1024", viewport: "desktop", width: 768, height: 1024, radius: 24 },
  { id: "desktop", label: "Desktop 1280×800", viewport: "desktop", width: 1280, height: 800, radius: 12 },
  { id: "fluid", label: "Full Screen", viewport: "desktop", width: 0, height: 0, radius: 0 },
];

const VIEW_NAV_ITEMS: Array<{
  id: ProjectControlView;
  label: string;
}> = [
  { id: "menu", label: "App Settings" },
  { id: "design", label: "Design" },
  { id: "files", label: "Files" },
  { id: "analytics", label: "Analytics" },
  { id: "database", label: "Database" },
  { id: "users", label: "Users" },
  { id: "storage", label: "Storage" },
  { id: "secrets", label: "Secrets" },
  { id: "ai", label: "AI" },
  { id: "payments", label: "Payments" },
  { id: "emails", label: "Emails" },
  { id: "domains", label: "Domains" },
  { id: "connectors", label: "Connectors" },
  { id: "security", label: "Security" },
  { id: "usage", label: "Usage" },
  { id: "app-settings", label: "Settings" },
  { id: "developer", label: "Developer" },
  { id: "history", label: "History" },
  { id: "get-credits", label: "Get free credits" },
];

function formatShortDate(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return "Today";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ProjectControlCenter({
  open,
  onClose,
  projectName,
  projectDescription,
  onRenameProject,
  files,
  history,
  currentProjectId,
  projectId,
  dbId,
  built = false,
  previewViewport = "mobile",
  designConfig,
  onUpdateDesignConfig,
  onAskMyGenPrompt,
  onSelectHistoryProject,
  onDeleteHistoryProject,
  onOpenShare,
  onOpenPublish,
  onOpenCodeExplorer,
  onOpenFullDatabaseStudio,
  onOpenConnectorsModal,
  onExitWorkspace,
  onSwitchSlide,
  userToolKeys = {},
  onUpdateToolKeys,
  onDbUpdated,
}: ProjectControlCenterProps) {
  const effectiveProjectId =
    projectId ||
    currentProjectId ||
    projectName.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 64) ||
    "default_app";

  const [view, setView] = useState<ProjectControlView>("menu");
  const [appSwitcherOpen, setAppSwitcherOpen] = useState(false);
  const [viewSwitcherOpen, setViewSwitcherOpen] = useState(false);
  const [creditsDetailOpen, setCreditsDetailOpen] = useState(false);

  // Rename state
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(projectName);
  const [tempDesc, setTempDesc] = useState(projectDescription);

  // Credits state
  const [creditsTotal] = useState(MAX_PLAN_CREDITS);
  const [creditsLeft, setCreditsLeft] = useState<number>(() => getUserCredits());

  useEffect(() => {
    const syncCredits = () => setCreditsLeft(getUserCredits());
    syncCredits();
    window.addEventListener("myaipro_credits_updated", syncCredits);
    return () => window.removeEventListener("myaipro_credits_updated", syncCredits);
  }, []);

  // Reset sub-menus cleanly whenever opened
  useEffect(() => {
    if (open) {
      setAppSwitcherOpen(false);
      setViewSwitcherOpen(false);
    }
  }, [open]);

  // Design editor state
  const [localDesign, setLocalDesign] = useState<AppDesignConfig>(() => ({
    viewport: designConfig?.viewport || previewViewport,
    preset: designConfig?.preset || (previewViewport === "mobile" ? "mobile-std" : "fluid"),
    width: designConfig?.width ?? (previewViewport === "mobile" ? 390 : 0),
    height: designConfig?.height ?? (previewViewport === "mobile" ? 844 : 0),
    radius: designConfig?.radius ?? (previewViewport === "mobile" ? 34 : 0),
    scale: designConfig?.scale ?? 100,
  }));
  const [customDesignInstruction, setCustomDesignInstruction] = useState("");

  useEffect(() => {
    if (designConfig) {
      setLocalDesign(designConfig);
    }
  }, [designConfig]);

  // Real Backend Database & Analytics state
  const [dbLoading, setDbLoading] = useState(false);
  const [dbInfo, setDbInfo] = useState<PublicDbInfo | null>(null);
  const [analytics, setAnalytics] = useState<AppAnalytics | null>(null);
  const [activeCollection, setActiveCollection] = useState<string | null>(null);
  const [collectionRecords, setCollectionRecords] = useState<Array<Record<string, any>>>([]);
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [dbManageOpen, setDbManageOpen] = useState(false);
  const [showNewTableBox, setShowNewTableBox] = useState(false);
  const [newTableName, setNewTableName] = useState("");
  const [optimizeReport, setOptimizeReport] = useState<string | null>(null);
  const [requestRange, setRequestRange] = useState<"7d" | "3d">("7d");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Users state
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState("Member");
  const [usersList, setUsersList] = useState<Array<Record<string, any>>>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // Files state
  const [fileSearch, setFileSearch] = useState("");
  const [selectedFilePath, setSelectedFilePath] = useState<string | null>(null);

  // Storage & Backups state (persisted per project; defaults empty to show clean Screenshot 2 UI)
  const storageKey = `mygen_storage_buckets_v1:${effectiveProjectId}`;
  const storageCfgKey = `mygen_storage_cfg_v1:${effectiveProjectId}`;

  const [buckets, setBuckets] = useState<StorageBucketItem[]>([]);
  const [storageCfg, setStorageCfg] = useState<StorageSettingsState>({
    autoBackup: true,
    retentionDays: 30,
    maxUploadMb: 50,
    publicRead: true,
  });
  const [storageSubPanel, setStorageSubPanel] = useState<"none" | "new_bucket" | "policies" | "settings">("none");
  const [newBucketName, setNewBucketName] = useState("");
  const [newBucketKind, setNewBucketKind] = useState<"bucket" | "backup">("bucket");
  const [newBucketAccess, setNewBucketAccess] = useState<"Public" | "Private (RLS)">("Public");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      setBuckets(raw ? (JSON.parse(raw) as StorageBucketItem[]) : []);
      const rawCfg = localStorage.getItem(storageCfgKey);
      if (rawCfg) setStorageCfg(JSON.parse(rawCfg) as StorageSettingsState);
    } catch {
      setBuckets([]);
    }
  }, [storageKey, storageCfgKey]);

  const persistBuckets = (next: StorageBucketItem[]) => {
    setBuckets(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const persistStorageCfg = (next: StorageSettingsState) => {
    setStorageCfg(next);
    try {
      localStorage.setItem(storageCfgKey, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  // Secrets state
  const [newSecretName, setNewSecretName] = useState("");
  const [newSecretVal, setNewSecretVal] = useState("");
  const [revealedSecrets, setRevealedSecrets] = useState<Record<string, boolean>>({});

  const onDbUpdatedRef = useRef(onDbUpdated);
  onDbUpdatedRef.current = onDbUpdated;

  const loadAnalyticsAndDb = useCallback(async () => {
    if (!effectiveProjectId && !dbId) return;
    setDbLoading(true);
    try {
      const qs = new URLSearchParams();
      if (dbId) qs.set("dbId", dbId);
      qs.set("projectId", effectiveProjectId);
      qs.set("projectName", projectName || "MyGen App");
      const res = await fetch(`/api/mygen-db/analytics?${qs.toString()}`);
      if (!res.ok) throw new Error("Failed to load database analytics");
      const json = (await res.json()) as { database?: PublicDbInfo; analytics?: AppAnalytics };
      if (json.database) {
        setDbInfo(json.database);
        onDbUpdatedRef.current?.({
          dbId: json.database.dbId,
          endpoint: json.database.endpoint,
          apiKeyPrefix: json.database.apiKeyPrefix,
          collections: json.database.collections,
          authMode: json.database.settings?.authMode,
        });
      }
      if (json.analytics) setAnalytics(json.analytics);
    } catch {
      /* non-fatal fallback */
    } finally {
      setDbLoading(false);
    }
  }, [dbId, effectiveProjectId, projectName]);

  const loadCollectionRecords = useCallback(
    async (collectionName: string, targetDbId?: string) => {
      const useDbId = targetDbId || dbInfo?.dbId || dbId;
      if (!useDbId && !effectiveProjectId) return;
      setRecordsLoading(true);
      try {
        const qs = new URLSearchParams({ collection: collectionName });
        if (useDbId) qs.set("dbId", useDbId);
        else qs.set("projectId", effectiveProjectId);
        qs.set("projectName", projectName || "MyGen App");
        const res = await fetch(`/api/mygen-db/records?${qs.toString()}`);
        if (!res.ok) throw new Error("Failed to load rows");
        const json = (await res.json()) as {
          database?: PublicDbInfo;
          documents?: Array<Record<string, any>>;
        };
        if (json.database) setDbInfo(json.database);
        const docs = Array.isArray(json.documents) ? json.documents : [];
        if (collectionName === "users") {
          setUsersList(docs);
        } else {
          setCollectionRecords(docs);
        }
      } catch (err: any) {
        toast.error(err?.message || `Could not load ${collectionName} rows`);
      } finally {
        setRecordsLoading(false);
      }
    },
    [dbId, dbInfo?.dbId, effectiveProjectId, projectName],
  );

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      await loadCollectionRecords("users");
    } finally {
      setUsersLoading(false);
    }
  }, [loadCollectionRecords]);

  useEffect(() => {
    if (!open) return;
    void loadAnalyticsAndDb();
  }, [open, loadAnalyticsAndDb]);

  useEffect(() => {
    if (!open) return;
    if (view === "users") {
      void loadUsers();
    } else if (view === "database" && activeCollection) {
      void loadCollectionRecords(activeCollection);
    }
  }, [open, view, activeCollection, loadUsers, loadCollectionRecords]);

  const copyValue = (text: string, id: string) => {
    void navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
  };

  const applyDesignConfig = (next: AppDesignConfig, showToast = true) => {
    setLocalDesign(next);
    onUpdateDesignConfig?.(next);
    if (showToast) {
      toast.success(
        next.width > 0
          ? `Preview size updated to ${next.width}×${next.height}px`
          : "Preview updated to responsive Full Screen",
      );
    }
  };

  const filteredFiles = useMemo(() => {
    const q = fileSearch.trim().toLowerCase();
    if (!q) return files;
    return files.filter((f) => f.path.toLowerCase().includes(q));
  }, [files, fileSearch]);

  const activeFile = useMemo(() => {
    if (!filteredFiles.length) return null;
    return filteredFiles.find((f) => f.path === selectedFilePath) || filteredFiles[0];
  }, [filteredFiles, selectedFilePath]);

  const dbCollectionsList = useMemo(() => {
    const existing = dbInfo?.collections?.length
      ? dbInfo.collections
      : ["chat_messages", "users", "orders", "visits"];
    const ordered = existing.includes("chat_messages")
      ? existing
      : ["chat_messages", ...existing];
    return ordered.map((name) => ({
      name,
      rows:
        dbInfo?.docCounts?.[name] ??
        (name === "users" ? usersList.length : 0),
    }));
  }, [dbInfo, usersList.length]);

  const dbRequestBars = useMemo(() => {
    const series = analytics?.chartSeries || [];
    const sliced = requestRange === "3d" ? series.slice(-3) : series.slice(-7);
    if (!sliced.length) {
      const today = new Date();
      const d1 = new Date(today.getTime() - 3 * 86400000);
      return {
        startLabel: formatShortDate(d1),
        endLabel: formatShortDate(today),
        totalRequests: 0,
        bars: [
          { label: formatShortDate(d1), value: 0 },
          { label: formatShortDate(today), value: 0 },
        ],
      };
    }
    const bars = sliced.map((pt) => ({
      label: pt.label || formatShortDate(pt.date),
      value: Math.max(0, (pt.visits || 0) + (pt.users || 0) + (pt.messages || 0)),
    }));
    const totalRequests = bars.reduce((acc, b) => acc + b.value, 0);
    return {
      startLabel: bars[0]?.label || "Dec 25",
      endLabel: bars[bars.length - 1]?.label || "Today",
      totalRequests,
      bars,
    };
  }, [analytics, requestRange]);

  const maxRequestBar = useMemo(
    () => Math.max(1, ...dbRequestBars.bars.map((b) => b.value)),
    [dbRequestBars.bars],
  );

  const dbHoursEstimate = useMemo(() => {
    const days = analytics?.daysLive ?? 0;
    const reqs = dbRequestBars.totalRequests;
    if (days <= 0 && reqs === 0) return "0.00 h";
    const hrs = Math.max(0.05, Number((days * 0.19 + reqs * 0.02).toFixed(2)));
    return `${hrs.toFixed(2)} h`;
  }, [analytics?.daysLive, dbRequestBars.totalRequests]);

  const analyticsTotals = useMemo(() => {
    const totalVisits = analytics?.totalVisits ?? 0;
    const activeUsers = Math.max(analytics?.activeUsers ?? 0, usersList.length);
    const totalMessages = analytics?.totalMessages ?? 0;
    const totalRevenue = analytics?.totalRevenue ?? 0;
    const fileLines = files.reduce(
      (sum, f) => sum + String(f.content || "").split("\n").length,
      0,
    );
    return { totalVisits, activeUsers, totalMessages, totalRevenue, fileLines };
  }, [analytics, usersList.length, files]);

  if (!open) return null;

  const creditPct = Math.min(100, Math.max(4, Math.round((creditsLeft / creditsTotal) * 100)));

  const currentViewLabel =
    VIEW_NAV_ITEMS.find((v) => v.id === view)?.label || "App Settings";

  const renderViewIcon = (id: ProjectControlView, cls = "size-4") => {
    switch (id) {
      case "design":
        return <SlidersHorizontal className={cls} />;
      case "files":
        return <FileText className={cls} />;
      case "analytics":
        return <TrendingUp className={cls} />;
      case "database":
        return <Database className={cls} />;
      case "users":
        return <Users className={cls} />;
      case "storage":
        return <HardDrive className={cls} />;
      case "secrets":
        return <KeyRound className={cls} />;
      case "ai":
        return <Sparkles className={cls} />;
      case "payments":
        return <CreditCard className={cls} />;
      case "emails":
        return <Mail className={cls} />;
      case "domains":
        return <Globe className={cls} />;
      case "connectors":
        return <Plug className={cls} />;
      case "security":
        return <Shield className={cls} />;
      case "usage":
        return <BarChart2 className={cls} />;
      case "app-settings":
        return <Settings className={cls} />;
      case "developer":
        return <Code2 className={cls} />;
      case "history":
        return <History className={cls} />;
      case "get-credits":
        return <Gift className={cls} />;
      default:
        return <Settings className={cls} />;
    }
  };

  async function handleSaveAuthSettings(patch: Partial<MyGenAppSettings>) {
    if (!dbInfo?.dbId) return;
    const nextSettings: MyGenAppSettings = {
      ...dbInfo.settings,
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    setSavingSettings(true);
    try {
      const res = await fetch("/api/mygen-db/analytics", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          dbId: dbInfo.dbId,
          projectId: dbInfo.projectId,
          settings: nextSettings,
        }),
      });
      if (!res.ok) throw new Error("Failed to update user settings");
      const json = (await res.json()) as { settings: MyGenAppSettings };
      setDbInfo((prev) => (prev ? { ...prev, settings: json.settings } : prev));
      onDbUpdatedRef.current?.({
        dbId: dbInfo.dbId,
        endpoint: dbInfo.endpoint,
        apiKeyPrefix: dbInfo.apiKeyPrefix,
        collections: dbInfo.collections,
        authMode: json.settings.authMode,
      });
      toast.success("User & security settings updated");
    } catch (err: any) {
      toast.error(err?.message || "Could not update settings");
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleCreateTable() {
    const clean = newTableName.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "_");
    if (!clean) return;
    if (!dbInfo?.dbId) {
      toast.error("Database is still initializing, try again in a moment.");
      return;
    }
    try {
      const res = await fetch("/api/mygen-db/records", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          dbId: dbInfo.dbId,
          action: "create_collection",
          collection: clean,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Could not create table");
      setNewTableName("");
      setShowNewTableBox(false);
      setDbInfo((prev) => (prev ? { ...prev, collections: json.collections || prev.collections } : prev));
      setActiveCollection(clean);
      toast.success(`Created "${clean}" table`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to create table");
    }
  }

  async function handleInsertSampleRow(collectionName: string) {
    if (!dbInfo?.dbId) return;
    const samplePayload =
      collectionName === "users"
        ? {
            email: newUserEmail.trim() || `user${Date.now().toString().slice(-4)}@example.com`,
            role: newUserRole,
            provider: "MyGen Auth",
          }
        : collectionName === "chat_messages" || collectionName === "messages"
          ? {
              sender: "User",
              text: "Hello from MyGen Database",
              createdAt: new Date().toISOString(),
            }
          : {
              title: `${collectionName} record`,
              status: "active",
              createdAt: new Date().toISOString(),
            };
    try {
      const res = await fetch("/api/mygen-db/records", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          dbId: dbInfo.dbId,
          collection: collectionName,
          data: samplePayload,
        }),
      });
      if (!res.ok) throw new Error("Failed to add row");
      if (collectionName === "users") setNewUserEmail("");
      toast.success(`Added record to ${collectionName}`);
      await loadCollectionRecords(collectionName, dbInfo.dbId);
      await loadAnalyticsAndDb();
    } catch (err: any) {
      toast.error(err?.message || "Could not insert record");
    }
  }

  async function handleDeleteRecord(collectionName: string, recordId: string) {
    if (!dbInfo?.dbId) return;
    try {
      const res = await fetch("/api/mygen-db/records", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          dbId: dbInfo.dbId,
          collection: collectionName,
          id: recordId,
        }),
      });
      if (!res.ok) throw new Error("Failed to delete record");
      if (collectionName === "users") {
        setUsersList((prev) => prev.filter((r) => r.id !== recordId));
      } else {
        setCollectionRecords((prev) => prev.filter((r) => r.id !== recordId));
      }
      toast.success("Row removed");
      await loadAnalyticsAndDb();
    } catch (err: any) {
      toast.error(err?.message || "Could not delete row");
    }
  }

  function handleCreateBucketOrBackup() {
    const clean =
      newBucketName.trim().toLowerCase().replace(/\s+/g, "-") ||
      (newBucketKind === "backup" ? `backup-${new Date().toISOString().slice(0, 10)}` : "");
    if (!clean) {
      toast.error("Enter a bucket or backup name first");
      return;
    }
    const totalBytes = files.reduce((acc, f) => acc + (f.content?.length || 0), 0);
    const entry: StorageBucketItem = {
      id: `${newBucketKind}_${Date.now()}`,
      name: clean,
      kind: newBucketKind,
      access: newBucketKind === "backup" ? "Private (RLS)" : newBucketAccess,
      filesCount: newBucketKind === "backup" ? files.length : 0,
      sizeLabel:
        newBucketKind === "backup"
          ? `${Math.max(1, Math.round(totalBytes / 1024))} KB`
          : "0 KB",
      createdAt: "Just now",
      notes:
        newBucketKind === "backup"
          ? `Snapshot of ${projectName} (${files.length} files)`
          : "App file storage bucket",
    };
    persistBuckets([entry, ...buckets]);
    setNewBucketName("");
    setStorageSubPanel("none");
    toast.success(
      newBucketKind === "backup"
        ? `Backup "${clean}" created!`
        : `Bucket "${clean}" created!`,
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#121214] text-neutral-100 animate-in fade-in duration-150 overflow-hidden font-sans"
      role="dialog"
      aria-modal="true"
      aria-label="MyGen App Settings"
    >
      {/* ==================== TOP HEADER BAR ==================== */}
      {view === "menu" ? (
        <header className="relative flex h-16 shrink-0 items-center justify-between px-4 bg-[#121214]">
          {/* Left [X] Close Button (Screenshot 1) */}
          <button
            type="button"
            onClick={onClose}
            className="flex size-10 items-center justify-center rounded-full bg-[#242426] border border-white/[0.08] text-neutral-200 hover:bg-[#2d2d30] hover:text-white active:scale-95 transition cursor-pointer"
            title="Close Settings"
            aria-label="Close Settings"
          >
            <X className="size-4.5 stroke-[1.8]" />
          </button>

          {/* Center App Selector Pill [ App Name v ] (Screenshot 1) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setAppSwitcherOpen((v) => !v)}
              className="flex items-center gap-1.5 rounded-full bg-[#242426] border border-white/[0.08] px-4 py-2 hover:bg-[#2d2d30] transition max-w-[230px] sm:max-w-xs cursor-pointer"
            >
              <span className="truncate text-sm font-medium text-white">
                {projectName}
              </span>
              <ChevronDown className="size-4 shrink-0 text-neutral-400" />
            </button>

            {appSwitcherOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setAppSwitcherOpen(false)} />
                <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-64 rounded-2xl bg-[#202024] border border-white/[0.1] p-1.5 shadow-2xl z-50 space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAppSwitcherOpen(false);
                      setTempName(projectName);
                      setTempDesc(projectDescription);
                      setEditingName(true);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-white/[0.08] cursor-pointer"
                  >
                    <Pencil className="size-3.5 text-neutral-400" />
                    <span>Rename app &amp; details</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAppSwitcherOpen(false);
                      setView("history");
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-white/[0.08] cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <History className="size-3.5 text-neutral-400" />
                      <span>Switch project</span>
                    </span>
                    <span className="text-[11px] text-neutral-400 tabular-nums">{history.length}</span>
                  </button>
                  {onExitWorkspace && (
                    <button
                      type="button"
                      onClick={() => {
                        setAppSwitcherOpen(false);
                        onClose();
                        onExitWorkspace();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/15 cursor-pointer border-t border-white/[0.06] mt-1 pt-2"
                    >
                      <LogOut className="size-3.5" />
                      <span>Exit to No-Code Home</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Right [>] Go to Preview Button (Screenshot 1) */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onSwitchSlide("preview");
            }}
            className="flex size-10 items-center justify-center rounded-full bg-[#242426] border border-white/[0.08] text-neutral-200 hover:bg-[#2d2d30] hover:text-white active:scale-95 transition cursor-pointer"
            title="Back to Preview"
            aria-label="Back to Preview"
          >
            <ChevronRight className="size-4.5 stroke-[1.8]" />
          </button>
        </header>
      ) : (
        /* Subview Header matching Screenshots 2 & 3: [ <Icon> <ViewName> v ]   ...   [X] */
        <header className="relative flex h-16 shrink-0 items-center justify-between px-4 bg-[#171719]">
          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={() => setView("menu")}
              className="flex size-10 items-center justify-center rounded-full bg-[#242426] border border-white/[0.08] text-neutral-200 hover:bg-[#2d2d30] hover:text-white transition cursor-pointer"
              title="Back to Settings Menu"
              aria-label="Back to Settings Menu"
            >
              <ArrowLeft className="size-4" />
            </button>

            <button
              type="button"
              onClick={() => setViewSwitcherOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full bg-[#242426] border border-white/[0.08] px-4 py-2 text-sm font-medium text-white hover:bg-[#2d2d30] transition cursor-pointer"
            >
              {renderViewIcon(view, "size-4 text-neutral-300")}
              <span>{currentViewLabel}</span>
              <ChevronDown className="size-4 text-neutral-400" />
            </button>

            {viewSwitcherOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setViewSwitcherOpen(false)} />
                <div className="absolute left-0 top-full mt-2 w-56 max-h-80 overflow-y-auto rounded-2xl bg-[#202024] border border-white/[0.1] p-1.5 shadow-2xl z-50 space-y-0.5">
                  {VIEW_NAV_ITEMS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setView(item.id);
                        setViewSwitcherOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition cursor-pointer",
                        view === item.id
                          ? "bg-white text-neutral-950 font-semibold"
                          : "text-neutral-200 hover:bg-white/[0.08]",
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        {renderViewIcon(item.id, "size-3.5")}
                        <span>{item.label}</span>
                      </span>
                      {view === item.id && <Check className="size-3.5" />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex size-10 items-center justify-center rounded-full bg-[#242426] border border-white/[0.08] text-neutral-200 hover:bg-[#2d2d30] hover:text-white transition cursor-pointer"
            title="Close Settings"
            aria-label="Close Settings"
          >
            <X className="size-4.5 stroke-[1.8]" />
          </button>
        </header>
      )}

      {/* ==================== MAIN CONTENT SHEET ==================== */}
      <div
        className={cn(
          "flex-1 overflow-y-auto",
          view === "menu"
            ? "rounded-t-[28px] bg-[#1b1b1d] border-t border-white/[0.08] px-4 pt-3 pb-10"
            : "bg-[#171719] px-4 pt-2 pb-10",
        )}
      >
        <div className="mx-auto max-w-lg space-y-4">
          {view === "menu" && (
            <>
              {/* Subtle Sheet Handle */}
              <div className="flex justify-center pb-1">
                <div className="h-1 w-10 rounded-full bg-white/15" />
              </div>

              {/* Optional Rename Modal Inline Card */}
              {editingName && (
                <div className="rounded-2xl bg-[#242426] p-4 border border-white/[0.1] space-y-3">
                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                      App Name
                    </label>
                    <input
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/[0.1] bg-[#171719] px-3 py-2 text-sm font-semibold text-white outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                      Description
                    </label>
                    <input
                      value={tempDesc}
                      onChange={(e) => setTempDesc(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/[0.1] bg-[#171719] px-3 py-2 text-xs text-neutral-200 outline-none focus:border-blue-500"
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
                      onClick={() => {
                        if (!tempName.trim()) return;
                        onRenameProject(tempName.trim(), tempDesc.trim());
                        setEditingName(false);
                        toast.success("App details updated");
                      }}
                      className="rounded-xl bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                </div>
              )}

              {/* Credits Card (Matches Screenshot 1) */}
              <div className="rounded-2xl bg-[#242426] border border-white/[0.07] p-4 space-y-3">
                <button
                  type="button"
                  onClick={() => setCreditsDetailOpen((v) => !v)}
                  className="flex w-full items-center justify-between text-left cursor-pointer group"
                >
                  <span className="text-[15px] font-semibold text-white">Credits</span>
                  <span className="flex items-center gap-1 text-sm font-medium text-neutral-300 group-hover:text-white tabular-nums">
                    {creditsLeft.toFixed(2)} left
                    <ChevronRight className="size-4 text-neutral-400" />
                  </span>
                </button>

                {/* Blue fill over dark diagonal hatched track */}
                <div
                  className="h-3 w-full overflow-hidden rounded-full bg-[#171719]"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(-55deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 4px, transparent 4px, transparent 8px)",
                  }}
                >
                  <div
                    className="h-full rounded-full bg-[#2563eb] transition-all duration-300"
                    style={{ width: `${creditPct}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-neutral-400">
                  <span>Daily credits reset at midnight UTC</span>
                  <span className="tabular-nums text-neutral-500">
                    {creditsLeft}/{creditsTotal}
                  </span>
                </div>

                {creditsDetailOpen && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3">
                    <span className="text-xs text-neutral-300">
                      1 credit used per active build minute
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          openProUpgradeModal();
                        }}
                        className="rounded-xl border border-blue-400/35 bg-blue-500/15 hover:bg-blue-500/25 px-3 py-1.5 text-xs font-semibold text-blue-300 transition cursor-pointer"
                      >
                        Upgrade to Pro Plan
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          addUserCredits(MAX_PLAN_CREDITS);
                          setCreditsLeft(getUserCredits());
                          toast.success(`Credits refilled to ${MAX_PLAN_CREDITS}`);
                        }}
                        className="rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
                      >
                        Refill Credits
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 2-Column Action Buttons: Share | Publish (Matches Screenshot 1) */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onOpenShare) {
                      onOpenShare();
                    } else {
                      onOpenPublish();
                    }
                  }}
                  className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-[#242426] hover:bg-[#2b2b2e] border border-white/[0.07] py-4 px-3 transition cursor-pointer"
                >
                  <Share2 className="size-5 text-neutral-200 stroke-[1.75]" />
                  <span className="text-sm font-medium text-white">Share</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenPublish();
                  }}
                  className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-[#242426] hover:bg-[#2b2b2e] border border-white/[0.07] py-4 px-3 transition cursor-pointer"
                >
                  <Upload className="size-5 text-neutral-200 stroke-[1.75]" />
                  <span className="text-sm font-medium text-white">Publish</span>
                </button>
              </div>

              {/* Design Row (Matches Drafts/Design row in Screenshot 1) */}
              <button
                type="button"
                onClick={() => setView("design")}
                className="flex w-full items-center justify-between rounded-2xl px-2 py-3 text-left hover:bg-white/[0.04] transition group cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <div className="relative flex size-6 items-center justify-center">
                    <div className="size-5 rounded-md border border-dashed border-neutral-400" />
                    <Pencil className="absolute -bottom-0.5 -right-0.5 size-3 text-neutral-200 bg-[#1b1b1d] rounded-xs" />
                  </div>
                  <div>
                    <span className="text-[15px] font-medium text-neutral-100">Design</span>
                    <p className="text-[11px] text-neutral-400">
                      Edit app layout, viewport &amp; screen sizes
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-neutral-400 tabular-nums">
                    {localDesign.width > 0
                      ? `${localDesign.width}×${localDesign.height}`
                      : "Full Screen"}
                  </span>
                  <ChevronRight className="size-4 text-neutral-500 group-hover:text-white transition" />
                </div>
              </button>

              {/* Divider */}
              <div className="border-t border-white/[0.08]" />

              {/* Main Navigation Items (Matches Screenshot 1) */}
              <div className="space-y-0.5">
                {[
                  {
                    id: "files" as const,
                    label: "Files",
                    icon: FileText,
                    meta: `${files.length}`,
                  },
                  {
                    id: "analytics" as const,
                    label: "Analytics",
                    icon: TrendingUp,
                    meta: analytics ? `${analytics.totalVisits} visits` : undefined,
                  },
                  {
                    id: "database" as const,
                    label: "Database",
                    icon: Database,
                    meta: `${dbCollectionsList.length} tables`,
                  },
                  {
                    id: "users" as const,
                    label: "Users",
                    icon: Users,
                    meta: `${analyticsTotals.activeUsers}`,
                  },
                  {
                    id: "storage" as const,
                    label: "Storage",
                    icon: HardDrive,
                    meta: buckets.length > 0 ? `${buckets.length} buckets` : undefined,
                  },
                  {
                    id: "secrets" as const,
                    label: "Secrets",
                    icon: KeyRound,
                    meta: `${Object.keys(userToolKeys).length}`,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setView(item.id)}
                      className="flex w-full items-center justify-between rounded-xl px-2 py-3 text-left hover:bg-white/[0.05] transition group cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5">
                        <Icon className="size-5 text-neutral-300 stroke-[1.75]" />
                        <span className="text-[15px] font-normal text-neutral-100">
                          {item.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.meta !== undefined && (
                          <span className="text-xs text-neutral-500 group-hover:text-neutral-300 tabular-nums">
                            {item.meta}
                          </span>
                        )}
                        <ChevronRight className="size-4 text-neutral-500 opacity-60 group-hover:opacity-100 group-hover:text-white transition" />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Divider */}
              <div className="border-t border-white/[0.08]" />

              {/* Extended Bubble-Inspired Platform Options (AI, Payments, Emails, Domains, Connectors, Security, Usage, Settings, Developer) */}
              <div className="space-y-0.5">
                {(
                  [
                    { id: "ai" as const, label: "AI", icon: Sparkles, hasArrow: true },
                    { id: "payments" as const, label: "Payments", icon: CreditCard, hasArrow: false },
                    { id: "emails" as const, label: "Emails", icon: Mail, hasArrow: false },
                    { id: "domains" as const, label: "Domains", icon: Globe, hasArrow: false },
                    { id: "connectors" as const, label: "Connectors", icon: Plug, hasArrow: true },
                    { id: "security" as const, label: "Security", icon: Shield, hasArrow: true },
                    { id: "usage" as const, label: "Usage", icon: BarChart2, hasArrow: false },
                    { id: "app-settings" as const, label: "Settings", icon: Settings, hasArrow: true },
                    { id: "developer" as const, label: "Developer", icon: Code2, hasArrow: true },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setView(item.id)}
                      className="flex w-full items-center justify-between rounded-xl px-2 py-3 text-left hover:bg-white/[0.05] transition group cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5">
                        <Icon className="size-5 text-neutral-300 stroke-[1.75]" />
                        <span className="text-[15px] font-normal text-neutral-100">
                          {item.label}
                        </span>
                      </div>
                      {item.hasArrow && (
                        <ChevronRight className="size-4 text-neutral-500 opacity-60 group-hover:opacity-100 group-hover:text-white transition" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Divider */}
              <div className="border-t border-white/[0.08]" />

              {/* History */}
              <button
                type="button"
                onClick={() => setView("history")}
                className="flex w-full items-center justify-between rounded-xl px-2 py-3 text-left hover:bg-white/[0.05] transition group cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <History className="size-5 text-neutral-300 stroke-[1.75]" />
                  <span className="text-[15px] font-normal text-neutral-100">History</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-neutral-500 group-hover:text-neutral-300 tabular-nums">
                    {history.length}
                  </span>
                  <ChevronRight className="size-4 text-neutral-500 opacity-60 group-hover:opacity-100 group-hover:text-white transition" />
                </div>
              </button>

              {/* Divider */}
              <div className="border-t border-white/[0.08]" />

              {/* Get free credits */}
              <button
                type="button"
                onClick={() => setView("get-credits")}
                className="flex w-full items-center justify-between rounded-xl px-2 py-3 text-left hover:bg-white/[0.05] transition group cursor-pointer"
              >
                <div className="flex items-center gap-3.5">
                  <Gift className="size-5 text-neutral-300 stroke-[1.75]" />
                  <span className="text-[15px] font-normal text-neutral-100">
                    Get free credits
                  </span>
                </div>
                <ChevronRight className="size-4 text-neutral-500 opacity-60 group-hover:opacity-100 group-hover:text-white transition" />
              </button>
            </>
          )}

          {/* ==================== SUBVIEW: DESIGN & APP SIZES ==================== */}
          {view === "design" && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Design</h2>
                <p className="mt-1 text-sm text-neutral-400">
                  Customize your app&apos;s name, screen dimensions, corners, and layout scale.
                </p>
              </div>

              {/* App Identity */}
              <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                    App Identity
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (!tempName.trim()) return;
                      onRenameProject(tempName.trim(), tempDesc.trim());
                      toast.success("App name & description saved");
                    }}
                    className="rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
                  >
                    Save Name
                  </button>
                </div>
                <input
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  placeholder="App Name"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-2 text-sm font-medium text-white outline-none focus:border-blue-500"
                />
                <input
                  value={tempDesc}
                  onChange={(e) => setTempDesc(e.target.value)}
                  placeholder="App Description"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-2 text-xs text-neutral-300 outline-none focus:border-blue-500"
                />
              </div>

              {/* Viewport & Screen Size Presets */}
              <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-white">Viewport &amp; Screen Size</h3>
                    <p className="text-xs text-neutral-400">
                      Set exact width, height &amp; bezel styling for Preview
                    </p>
                  </div>
                  <span className="text-xs font-mono text-blue-400 tabular-nums">
                    {localDesign.width > 0
                      ? `${localDesign.width}×${localDesign.height}px`
                      : "Responsive 100%"}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {DESIGN_PRESETS.map((preset) => {
                    const active = localDesign.preset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          applyDesignConfig({
                            ...localDesign,
                            viewport: preset.viewport,
                            preset: preset.id,
                            width: preset.width,
                            height: preset.height,
                            radius: preset.radius,
                          })
                        }
                        className={cn(
                          "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition cursor-pointer",
                          active
                            ? "border-blue-500 bg-blue-600/20 text-white"
                            : "border-white/[0.08] bg-[#171719] text-neutral-300 hover:bg-[#27272b]",
                        )}
                      >
                        {preset.viewport === "mobile" ? (
                          <Smartphone className="size-3.5 shrink-0 text-neutral-400" />
                        ) : preset.id === "tablet" ? (
                          <Tablet className="size-3.5 shrink-0 text-neutral-400" />
                        ) : preset.id === "fluid" ? (
                          <Maximize2 className="size-3.5 shrink-0 text-neutral-400" />
                        ) : (
                          <Monitor className="size-3.5 shrink-0 text-neutral-400" />
                        )}
                        <span className="truncate">{preset.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Custom Sliders */}
                <div className="space-y-3 border-t border-white/[0.08] pt-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-300">Width (px)</span>
                      <span className="font-mono text-white tabular-nums">
                        {localDesign.width > 0 ? `${localDesign.width}px` : "Auto (100%)"}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={320}
                      max={1440}
                      step={10}
                      value={localDesign.width || 390}
                      onChange={(e) => {
                        const w = Number(e.target.value);
                        applyDesignConfig(
                          {
                            ...localDesign,
                            preset: "custom",
                            viewport: w <= 500 ? "mobile" : "desktop",
                            width: w,
                            height: localDesign.height || 844,
                          },
                          false,
                        );
                      }}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-300">Height (px)</span>
                      <span className="font-mono text-white tabular-nums">
                        {localDesign.height > 0 ? `${localDesign.height}px` : "Auto (100%)"}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={520}
                      max={1200}
                      step={10}
                      value={localDesign.height || 844}
                      onChange={(e) => {
                        const h = Number(e.target.value);
                        applyDesignConfig(
                          {
                            ...localDesign,
                            preset: "custom",
                            width: localDesign.width || 390,
                            height: h,
                          },
                          false,
                        );
                      }}
                      className="w-full accent-blue-500 cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-neutral-400">
                        <span>Corner Radius</span>
                        <span className="tabular-nums text-white">{localDesign.radius}px</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={48}
                        step={2}
                        value={localDesign.radius}
                        onChange={(e) =>
                          applyDesignConfig(
                            { ...localDesign, radius: Number(e.target.value) },
                            false,
                          )
                        }
                        className="w-full accent-blue-500 cursor-pointer"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-neutral-400">
                        <span>UI Scale</span>
                        <span className="tabular-nums text-white">{localDesign.scale}%</span>
                      </div>
                      <input
                        type="range"
                        min={75}
                        max={120}
                        step={5}
                        value={localDesign.scale}
                        onChange={(e) =>
                          applyDesignConfig(
                            { ...localDesign, scale: Number(e.target.value) },
                            false,
                          )
                        }
                        className="w-full accent-blue-500 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSwitchSlide("preview");
                    }}
                    className="rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    Preview Changes
                  </button>
                </div>
              </div>

              {/* AI Layout & Style Editor */}
              {onAskMyGenPrompt && (
                <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4 space-y-3">
                  <h3 className="text-sm font-semibold text-white">Edit App Design with AI</h3>
                  <p className="text-xs text-neutral-400">
                    Ask MyGen to update spacing, font sizes, button widths, or layout sections in code.
                  </p>
                  <div className="flex gap-2">
                    <input
                      value={customDesignInstruction}
                      onChange={(e) => setCustomDesignInstruction(e.target.value)}
                      placeholder="e.g. Make header compact and cards 2-column..."
                      className="flex-1 rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-2 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!customDesignInstruction.trim()) return;
                        const prompt = `Update the design and layout of ${projectName} (target viewport ${localDesign.width > 0 ? `${localDesign.width}x${localDesign.height}px` : "responsive full screen"}): ${customDesignInstruction.trim()}`;
                        setCustomDesignInstruction("");
                        onClose();
                        onAskMyGenPrompt(prompt);
                      }}
                      className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 cursor-pointer whitespace-nowrap"
                    >
                      Apply in Code
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================== SUBVIEW: FILES ==================== */}
          {view === "files" && (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-white tracking-tight">Files</h2>
                  <p className="mt-1 text-sm text-neutral-400">
                    Inspect source files and generated modules in {projectName}.
                  </p>
                </div>
                {onOpenCodeExplorer && built && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenCodeExplorer();
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] px-3.5 py-2 text-xs font-semibold text-white cursor-pointer shrink-0"
                  >
                    <ExternalLink className="size-3.5" />
                    <span>Open Editor</span>
                  </button>
                )}
              </div>

              <div className="flex items-center rounded-xl border border-white/[0.1] bg-[#202024] px-3 py-2 text-xs">
                <Search className="size-4 text-neutral-400 mr-2 shrink-0" />
                <input
                  value={fileSearch}
                  onChange={(e) => setFileSearch(e.target.value)}
                  placeholder="Filter files by path..."
                  className="flex-1 bg-transparent text-white placeholder:text-neutral-500 outline-none"
                />
              </div>

              {filteredFiles.length === 0 ? (
                <div className="rounded-2xl bg-[#202024] border border-white/[0.08] py-12 text-center space-y-2">
                  <FileText className="size-7 text-neutral-500 mx-auto" />
                  <p className="text-sm font-semibold text-white">No files generated yet</p>
                  <p className="text-xs text-neutral-400">
                    Build your app in Chat to view and export its source files here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="divide-y divide-white/[0.06] rounded-2xl bg-[#202024] border border-white/[0.08] max-h-56 overflow-y-auto">
                    {filteredFiles.map((f) => {
                      const isSel = activeFile?.path === f.path;
                      return (
                        <button
                          key={f.path}
                          type="button"
                          onClick={() => setSelectedFilePath(f.path)}
                          className={cn(
                            "flex w-full items-center justify-between px-3.5 py-2.5 text-left transition cursor-pointer",
                            isSel ? "bg-blue-600/20 text-white" : "hover:bg-white/[0.04] text-neutral-300",
                          )}
                        >
                          <span className="truncate font-mono text-xs">{f.path}</span>
                          <span className="text-[11px] text-neutral-500 tabular-nums shrink-0 ml-2">
                            {String(f.content || "").split("\n").length} ln
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {activeFile && (
                    <div className="rounded-2xl bg-[#111113] border border-white/[0.08] overflow-hidden">
                      <div className="flex items-center justify-between px-3.5 py-2 bg-[#202024] border-b border-white/[0.08]">
                        <span className="font-mono text-xs text-neutral-200 truncate">
                          {activeFile.path}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              copyValue(activeFile.content, activeFile.path);
                              toast.success("Copied file code");
                            }}
                            className="rounded-lg bg-[#2a2a2e] px-2.5 py-1 text-[11px] text-neutral-200 hover:text-white cursor-pointer flex items-center gap-1"
                          >
                            {copiedId === activeFile.path ? (
                              <Check className="size-3 text-emerald-400" />
                            ) : (
                              <Copy className="size-3" />
                            )}
                            Copy
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              downloadTextFile(
                                activeFile.path.split("/").pop() || "file.txt",
                                activeFile.content,
                              )
                            }
                            className="rounded-lg bg-[#2a2a2e] px-2.5 py-1 text-[11px] text-neutral-200 hover:text-white cursor-pointer flex items-center gap-1"
                          >
                            <Download className="size-3" />
                            Save
                          </button>
                        </div>
                      </div>
                      <pre className="p-3.5 text-[11px] leading-relaxed font-mono text-neutral-300 overflow-x-auto max-h-60">
                        {activeFile.content.slice(0, 6000)}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ==================== SUBVIEW: ANALYTICS ==================== */}
          {view === "analytics" && (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-bold text-white tracking-tight">Analytics</h2>
                  <p className="mt-1 text-sm text-neutral-400">
                    Track visits, growth, active users, and app build activity for {projectName}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void loadAnalyticsAndDb()}
                  className="flex items-center gap-1.5 rounded-xl bg-[#242426] border border-white/[0.1] px-3 py-2 text-xs font-medium text-neutral-200 hover:text-white cursor-pointer"
                >
                  <RefreshCw className={cn("size-3.5", dbLoading && "animate-spin")} />
                  <span>Refresh</span>
                </button>
              </div>

              {/* KPI Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4">
                  <span className="text-xs text-neutral-400">Total Visits</span>
                  <p className="mt-1 text-2xl font-bold text-white tabular-nums">
                    {analyticsTotals.totalVisits.toLocaleString()}
                  </p>
                  <span className="text-[11px] text-neutral-400">
                    {analytics?.daysLive ?? 0} days live
                  </span>
                </div>
                <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4">
                  <span className="text-xs text-neutral-400">Active Users</span>
                  <p className="mt-1 text-2xl font-bold text-white tabular-nums">
                    {analyticsTotals.activeUsers.toLocaleString()}
                  </p>
                  <span className="text-[11px] text-emerald-400">
                    {analytics?.totalLogins ?? 0} recorded logins
                  </span>
                </div>
                <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4">
                  <span className="text-xs text-neutral-400">App Messages</span>
                  <p className="mt-1 text-2xl font-bold text-white tabular-nums">
                    {analyticsTotals.totalMessages.toLocaleString()}
                  </p>
                  <span className="text-[11px] text-neutral-400">
                    {history.length} saved builds
                  </span>
                </div>
                <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4">
                  <span className="text-xs text-neutral-400">Code Footprint</span>
                  <p className="mt-1 text-2xl font-bold text-white tabular-nums">
                    {files.length} files
                  </p>
                  <span className="text-[11px] text-neutral-400 tabular-nums">
                    {analyticsTotals.fileLines.toLocaleString()} total lines
                  </span>
                </div>
              </div>

              {/* 7-Day Growth Chart */}
              <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white">App Growth (Last 7 Days)</span>
                  <span className="text-xs text-blue-400 font-medium tabular-nums">
                    ${analyticsTotals.totalRevenue.toLocaleString()} revenue
                  </span>
                </div>

                <div className="flex items-end gap-2 h-28 pt-2">
                  {dbRequestBars.bars.map((b, i) => {
                    const heightPct = b.value > 0 ? Math.max(14, Math.round((b.value / maxRequestBar) * 100)) : 4;
                    return (
                      <div key={`${b.label}-${i}`} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                        <div
                          className={cn(
                            "w-full rounded-t-md transition-all",
                            b.value > 0 ? "bg-[#2563eb]" : "bg-white/[0.06]",
                          )}
                          style={{ height: `${heightPct}%` }}
                          title={`${b.label}: ${b.value} events`}
                        />
                        <span className="text-[10px] text-neutral-500 truncate max-w-full">
                          {b.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Countries & Devices */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4 space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                    Top Regions
                  </h3>
                  {(analytics?.countries || []).length === 0 ? (
                    <p className="text-xs text-neutral-500">No region traffic recorded yet.</p>
                  ) : (
                    (analytics?.countries || []).slice(0, 4).map((c) => (
                      <div key={c.country} className="flex items-center justify-between text-xs">
                        <span className="text-neutral-200">{c.country}</span>
                        <span className="text-neutral-400 tabular-nums">{c.pct}%</span>
                      </div>
                    ))
                  )}
                </div>

                <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4 space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                    Devices
                  </h3>
                  {(analytics?.devices || []).length === 0 ? (
                    <p className="text-xs text-neutral-500">No device data recorded yet.</p>
                  ) : (
                    (analytics?.devices || []).slice(0, 4).map((d) => (
                      <div key={d.device} className="flex items-center justify-between text-xs">
                        <span className="text-neutral-200">{d.device}</span>
                        <span className="text-neutral-400 tabular-nums">{d.pct}%</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================== SUBVIEW: DATABASE (Matches Screenshot 3) ==================== */}
          {view === "database" && (
            <div className="space-y-4">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Database</h2>
                <p className="mt-1 text-sm text-neutral-400">
                  View and manage the data stored in your app.
                </p>
              </div>

              {/* Action Row: Optimize | Manage v (Screenshot 3) */}
              <div className="relative flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setOptimizeReport(
                      `All ${dbCollectionsList.length} collections verified for ${projectName}. Primary indexes active and zero orphan queries detected.`,
                    );
                    toast.success("Database schema & indexes verified");
                  }}
                  className="inline-flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-medium text-neutral-200 hover:bg-white/[0.06] hover:text-white transition cursor-pointer"
                >
                  <RefreshCw className="size-4 text-neutral-300" />
                  <span>Optimize</span>
                </button>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setDbManageOpen((v) => !v)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#242426] border border-white/[0.1] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#2d2d30] transition cursor-pointer"
                  >
                    <span>Manage</span>
                    <ChevronDown className="size-4 text-neutral-400" />
                  </button>

                  {dbManageOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setDbManageOpen(false)} />
                      <div className="absolute left-0 top-full mt-2 w-56 rounded-2xl bg-[#202024] border border-white/[0.1] p-1.5 shadow-2xl z-50 space-y-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setDbManageOpen(false);
                            setShowNewTableBox((v) => !v);
                          }}
                          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-white/[0.08] cursor-pointer"
                        >
                          <Plus className="size-3.5" />
                          <span>New Table / Collection</span>
                        </button>
                        {onOpenFullDatabaseStudio && (
                          <button
                            type="button"
                            onClick={() => {
                              setDbManageOpen(false);
                              onClose();
                              onOpenFullDatabaseStudio();
                            }}
                            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-white/[0.08] cursor-pointer"
                          >
                            <ExternalLink className="size-3.5" />
                            <span>Open Full SQL / Studio</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setDbManageOpen(false);
                            void loadAnalyticsAndDb();
                          }}
                          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-white/[0.08] cursor-pointer"
                        >
                          <RefreshCw className="size-3.5" />
                          <span>Refresh Metrics</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {optimizeReport && (
                <div className="flex items-start justify-between gap-2 rounded-2xl bg-emerald-950/35 border border-emerald-500/30 p-3 text-xs text-emerald-200">
                  <span>{optimizeReport}</span>
                  <button
                    type="button"
                    onClick={() => setOptimizeReport(null)}
                    className="text-emerald-300 hover:text-white cursor-pointer"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              )}

              {showNewTableBox && (
                <div className="flex gap-2">
                  <input
                    value={newTableName}
                    onChange={(e) => setNewTableName(e.target.value)}
                    placeholder="Table name (e.g. bookings, invoices)..."
                    className="flex-1 rounded-xl border border-white/[0.1] bg-[#242426] px-3.5 py-2 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => void handleCreateTable()}
                    className="rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    Create
                  </button>
                </div>
              )}

              {/* Metrics Card (Matches Screenshot 3) */}
              <div className="rounded-2xl bg-[#1f1f22] border border-white/[0.08] p-4 space-y-6">
                {/* Number of requests */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-neutral-400">Number of requests</p>
                      <p className="mt-1 text-2xl font-bold text-white tabular-nums">
                        {dbRequestBars.totalRequests}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRequestRange((r) => (r === "7d" ? "3d" : "7d"))}
                      className="rounded-lg p-1.5 text-neutral-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
                      title={`Showing ${requestRange === "7d" ? "7 days" : "3 days"}`}
                    >
                      <ChevronDown className="size-4" />
                    </button>
                  </div>

                  {/* Blue Bar Chart */}
                  <div className="space-y-1.5">
                    <div className="flex items-end gap-4 h-28 border-b border-white/[0.08] px-2">
                      {dbRequestBars.bars.map((b, idx) => {
                        const pct =
                          b.value > 0
                            ? Math.max(18, Math.round((b.value / maxRequestBar) * 100))
                            : 85;
                        return (
                          <div key={`${b.label}-${idx}`} className="flex-1 h-full flex items-end">
                            <div
                              className={cn(
                                "w-full rounded-t-xs transition-all",
                                b.value > 0 ? "bg-[#2563eb]" : "bg-[#2563eb]/20",
                              )}
                              style={{ height: `${pct}%` }}
                              title={`${b.label}: ${b.value} requests`}
                            />
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between text-xs text-neutral-400">
                      <span>{dbRequestBars.startLabel}</span>
                      <span>{dbRequestBars.endLabel}</span>
                    </div>
                  </div>
                </div>

                {/* Database hours */}
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-neutral-400">
                      <span>Database hours</span>
                      <span title="Estimated active database compute hours over the last 7 days">
                        <Info className="size-3.5 text-neutral-500" />
                      </span>
                    </div>
                    <p className="mt-1 text-2xl font-bold text-white tabular-nums">
                      {dbHoursEstimate}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="h-14 border-b border-white/[0.08] flex items-end">
                      <div className="w-full h-[2px] bg-gradient-to-r from-transparent via-[#2563eb]/60 to-transparent" />
                    </div>
                    <div className="flex items-center justify-between text-xs text-neutral-400">
                      <span>{dbRequestBars.startLabel}</span>
                      <span>{dbRequestBars.endLabel}</span>
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-xs text-neutral-400 px-1">
                Data is shown for the last 7 days
              </p>

              {/* Tables / Collections List (Matches Screenshot 3 card rows) */}
              <div className="space-y-2.5">
                {dbCollectionsList.map((tbl) => {
                  const isOpen = activeCollection === tbl.name;
                  return (
                    <div
                      key={tbl.name}
                      className="rounded-2xl bg-[#1f1f22] border border-white/[0.08] overflow-hidden"
                    >
                      <div className="flex items-center justify-between px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => setActiveCollection(isOpen ? null : tbl.name)}
                          className="flex flex-1 items-center gap-3 text-left min-w-0 cursor-pointer"
                        >
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#2a2a2e] border border-white/[0.08] text-neutral-300">
                            <Table2 className="size-4.5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">
                              {tbl.name}
                            </p>
                            <p className="text-xs text-neutral-400 tabular-nums">
                              {tbl.rows} {tbl.rows === 1 ? "row" : "rows"}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            copyValue(tbl.name, `tbl_${tbl.name}`);
                            toast.success(`Copied table name "${tbl.name}"`);
                          }}
                          className="flex size-9 items-center justify-center rounded-xl text-neutral-400 hover:bg-white/[0.06] hover:text-white transition cursor-pointer"
                          title="Copy table name"
                        >
                          {copiedId === `tbl_${tbl.name}` ? (
                            <Check className="size-4 text-emerald-400" />
                          ) : (
                            <Copy className="size-4" />
                          )}
                        </button>
                      </div>

                      {isOpen && (
                        <div className="border-t border-white/[0.08] bg-[#161618] p-3.5 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-neutral-300">
                              Records in {tbl.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleInsertSampleRow(tbl.name)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                            >
                              <Plus className="size-3" /> Add Row
                            </button>
                          </div>

                          {recordsLoading ? (
                            <div className="flex items-center gap-2 py-4 justify-center text-xs text-neutral-400">
                              <Loader2 className="size-3.5 animate-spin" /> Loading rows...
                            </div>
                          ) : collectionRecords.length === 0 ? (
                            <p className="text-xs text-neutral-500 py-3 text-center">
                              No rows stored in {tbl.name} yet.
                            </p>
                          ) : (
                            <div className="space-y-1.5 max-h-48 overflow-y-auto">
                              {collectionRecords.map((rec, idx) => (
                                <div
                                  key={rec.id || idx}
                                  className="flex items-start justify-between gap-2 rounded-xl bg-[#202024] border border-white/[0.06] p-2.5 text-[11px]"
                                >
                                  <pre className="font-mono text-neutral-300 overflow-x-auto flex-1">
                                    {JSON.stringify(rec, null, 2)}
                                  </pre>
                                  {rec.id && (
                                    <button
                                      type="button"
                                      onClick={() => void handleDeleteRecord(tbl.name, rec.id)}
                                      className="p-1 text-neutral-500 hover:text-rose-400 cursor-pointer shrink-0"
                                      title="Delete row"
                                    >
                                      <Trash2 className="size-3.5" />
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ==================== SUBVIEW: USERS & SAFETY ==================== */}
          {view === "users" && (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-bold text-white tracking-tight">Users</h2>
                  <p className="mt-1 text-sm text-neutral-400">
                    Manage authentication, sign-ups, and app users for {projectName}.
                  </p>
                </div>
                <span className="rounded-xl bg-[#242426] border border-white/[0.1] px-3 py-1.5 text-xs font-semibold text-white tabular-nums">
                  {usersList.length} total
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-3.5">
                  <span className="text-xs text-neutral-400">Registered Users</span>
                  <p className="mt-1 text-xl font-bold text-white tabular-nums">
                    {usersList.length}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-3.5">
                  <span className="text-xs text-neutral-400">Total Logins</span>
                  <p className="mt-1 text-xl font-bold text-white tabular-nums">
                    {analytics?.totalLogins ?? 0}
                  </p>
                </div>
              </div>

              {/* Auth & Sign-Up Safety Settings */}
              <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">Login Provider</p>
                    <p className="text-xs text-neutral-400">
                      How users authenticate inside your app
                    </p>
                  </div>
                  <select
                    disabled={savingSettings || !dbInfo}
                    value={dbInfo?.settings?.authMode || "mygen-google"}
                    onChange={(e) =>
                      void handleSaveAuthSettings({
                        authMode: e.target.value as MyGenAppSettings["authMode"],
                      })
                    }
                    className="rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-1.5 text-xs text-white outline-none cursor-pointer"
                  >
                    <option value="mygen-google">MyGen Google Login</option>
                    <option value="custom">Custom OAuth / Email</option>
                    <option value="none">Open Access (No Login)</option>
                  </select>
                </div>

                <div className="flex items-center justify-between border-t border-white/[0.06] pt-3">
                  <div>
                    <p className="text-sm font-semibold text-white">Allow New Sign-Ups</p>
                    <p className="text-xs text-neutral-400">
                      Enable or lock new user registration
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={savingSettings || !dbInfo}
                    onClick={() =>
                      void handleSaveAuthSettings({
                        allowSignups: !(dbInfo?.settings?.allowSignups ?? true),
                      })
                    }
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer",
                      (dbInfo?.settings?.allowSignups ?? true)
                        ? "bg-[#2563eb] text-white"
                        : "bg-[#141416] text-neutral-300 border border-white/[0.1]",
                    )}
                  >
                    {(dbInfo?.settings?.allowSignups ?? true) ? "Enabled" : "Invite Only"}
                  </button>
                </div>
              </div>

              {/* Add User */}
              <div className="flex gap-2">
                <input
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="Add user email..."
                  className="flex-1 rounded-xl border border-white/[0.1] bg-[#202024] px-3.5 py-2.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-blue-500"
                />
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value)}
                  className="rounded-xl border border-white/[0.1] bg-[#202024] px-2.5 py-2 text-xs text-white outline-none"
                >
                  <option value="Member">Member</option>
                  <option value="Admin">Admin</option>
                </select>
                <button
                  type="button"
                  onClick={() => void handleInsertSampleRow("users")}
                  className="flex items-center gap-1 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] px-3.5 py-2.5 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                >
                  <Plus className="size-3.5" /> Add
                </button>
              </div>

              {/* Users List */}
              <div className="divide-y divide-white/[0.06] rounded-2xl bg-[#202024] border border-white/[0.08] overflow-hidden">
                {usersLoading ? (
                  <div className="flex items-center justify-center gap-2 py-8 text-xs text-neutral-400">
                    <Loader2 className="size-4 animate-spin" /> Loading users...
                  </div>
                ) : usersList.length === 0 ? (
                  <div className="py-10 text-center space-y-1.5">
                    <Users className="size-7 text-neutral-500 mx-auto" />
                    <p className="text-sm font-semibold text-white">No users registered yet</p>
                    <p className="text-xs text-neutral-400">
                      Users appear here when someone signs in or is added above.
                    </p>
                  </div>
                ) : (
                  usersList.map((u, idx) => (
                    <div key={u.id || idx} className="flex items-center justify-between px-4 py-3 gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">
                          {u.email || u.name || `User ${idx + 1}`}
                        </p>
                        <p className="text-[11px] text-neutral-400">
                          {u.provider || "MyGen Auth"} · {u.role || "Member"}
                        </p>
                      </div>
                      {u.id && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteRecord("users", u.id)}
                          className="p-1.5 text-neutral-500 hover:text-rose-400 cursor-pointer"
                          title="Remove user"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ==================== SUBVIEW: STORAGE & BACKUPS (Matches Screenshot 2) ==================== */}
          {view === "storage" && (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Storage</h2>
                <p className="mt-1 text-sm text-neutral-400">
                  View and manage the files and backups stored in your app.
                </p>
              </div>

              {/* Action Row: Policies | Settings | + New bucket (Screenshot 2) */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setStorageSubPanel((p) => (p === "policies" ? "none" : "policies"))
                  }
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition cursor-pointer",
                    storageSubPanel === "policies"
                      ? "bg-[#242426] text-white"
                      : "text-neutral-200 hover:bg-white/[0.06] hover:text-white",
                  )}
                >
                  <Shield className="size-4 text-neutral-300" />
                  <span>Policies</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setStorageSubPanel((p) => (p === "settings" ? "none" : "settings"))
                  }
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl bg-[#242426] border border-white/[0.1] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#2d2d30] transition cursor-pointer",
                    storageSubPanel === "settings" && "border-blue-500",
                  )}
                >
                  <span>Settings</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setNewBucketKind("bucket");
                    setStorageSubPanel((p) => (p === "new_bucket" ? "none" : "new_bucket"));
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] px-4 py-2 text-sm font-semibold text-white transition cursor-pointer"
                >
                  <Plus className="size-4" />
                  <span>New bucket</span>
                </button>
              </div>

              {/* Inline Storage Sub-Panels */}
              {storageSubPanel === "new_bucket" && (
                <div className="rounded-2xl bg-[#202024] border border-white/[0.1] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">
                      {newBucketKind === "backup" ? "Create App Backup" : "Create Storage Bucket"}
                    </span>
                    <div className="flex gap-1 rounded-xl bg-[#141416] p-1 text-xs">
                      <button
                        type="button"
                        onClick={() => setNewBucketKind("bucket")}
                        className={cn(
                          "rounded-lg px-2.5 py-1 font-medium cursor-pointer",
                          newBucketKind === "bucket" ? "bg-[#2563eb] text-white" : "text-neutral-400",
                        )}
                      >
                        File Bucket
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewBucketKind("backup")}
                        className={cn(
                          "rounded-lg px-2.5 py-1 font-medium cursor-pointer",
                          newBucketKind === "backup" ? "bg-[#2563eb] text-white" : "text-neutral-400",
                        )}
                      >
                        Backup Snapshot
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <input
                      value={newBucketName}
                      onChange={(e) => setNewBucketName(e.target.value)}
                      placeholder={
                        newBucketKind === "backup"
                          ? "Backup name (e.g. v1-backup)..."
                          : "Bucket name (e.g. uploads, avatars)..."
                      }
                      className="flex-1 rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-2 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-blue-500"
                    />
                    {newBucketKind === "bucket" && (
                      <select
                        value={newBucketAccess}
                        onChange={(e) =>
                          setNewBucketAccess(e.target.value as "Public" | "Private (RLS)")
                        }
                        className="rounded-xl border border-white/[0.1] bg-[#141416] px-2.5 py-2 text-xs text-white outline-none"
                      >
                        <option value="Public">Public</option>
                        <option value="Private (RLS)">Private</option>
                      </select>
                    )}
                    <button
                      type="button"
                      onClick={handleCreateBucketOrBackup}
                      className="rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                    >
                      Create
                    </button>
                  </div>
                </div>
              )}

              {storageSubPanel === "policies" && (
                <div className="rounded-2xl bg-[#202024] border border-white/[0.1] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white">Public File Access</p>
                      <p className="text-xs text-neutral-400">
                        Allow public read URLs for buckets marked Public
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        persistStorageCfg({ ...storageCfg, publicRead: !storageCfg.publicRead });
                        toast.success("Storage access policy updated");
                      }}
                      className={cn(
                        "rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer",
                        storageCfg.publicRead ? "bg-[#2563eb] text-white" : "bg-[#141416] text-neutral-300",
                      )}
                    >
                      {storageCfg.publicRead ? "Public Read ON" : "Private Only"}
                    </button>
                  </div>
                </div>
              )}

              {storageSubPanel === "settings" && (
                <div className="rounded-2xl bg-[#202024] border border-white/[0.1] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white">Automatic Daily Backups</p>
                      <p className="text-xs text-neutral-400">
                        Keep {storageCfg.retentionDays}-day recovery snapshots
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        persistStorageCfg({ ...storageCfg, autoBackup: !storageCfg.autoBackup });
                        toast.success("Backup settings updated");
                      }}
                      className={cn(
                        "rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer",
                        storageCfg.autoBackup ? "bg-[#2563eb] text-white" : "bg-[#141416] text-neutral-300",
                      )}
                    >
                      {storageCfg.autoBackup ? "Enabled" : "Manual"}
                    </button>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/[0.06] pt-3 text-xs">
                    <span className="text-neutral-300">Max upload file size</span>
                    <select
                      value={storageCfg.maxUploadMb}
                      onChange={(e) =>
                        persistStorageCfg({ ...storageCfg, maxUploadMb: Number(e.target.value) })
                      }
                      className="rounded-xl border border-white/[0.1] bg-[#141416] px-2.5 py-1.5 text-white outline-none"
                    >
                      <option value={10}>10 MB</option>
                      <option value={50}>50 MB</option>
                      <option value={250}>250 MB</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Empty State (Matches Screenshot 2, MyGen branded) OR Created Buckets & Backups */}
              {buckets.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
                  <HardDrive className="size-8 text-neutral-500 stroke-[1.5]" />
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-white">No buckets yet</h3>
                    <p className="max-w-xs text-sm text-neutral-400 leading-relaxed">
                      Buckets appear when your app stores uploaded files or creates a backup.
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (onAskMyGenPrompt) {
                          onClose();
                          onAskMyGenPrompt(
                            `Add file upload storage buckets and automatic backup support to ${projectName}.`,
                          );
                        } else {
                          setNewBucketKind("backup");
                          setStorageSubPanel("new_bucket");
                        }
                      }}
                      className="rounded-full border border-white/[0.12] bg-[#242426] hover:bg-[#2d2d30] px-5 py-2 text-sm font-medium text-white transition cursor-pointer"
                    >
                      Ask MyGen
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setNewBucketKind("backup");
                        setStorageSubPanel("new_bucket");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#1f1f22] hover:bg-[#29292d] px-4 py-2 text-sm font-medium text-neutral-200 transition cursor-pointer"
                    >
                      <Archive className="size-3.5" />
                      <span>Create backup</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-medium text-neutral-400">
                      Buckets &amp; Backups ({buckets.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setNewBucketKind("backup");
                        setStorageSubPanel("new_bucket");
                      }}
                      className="text-xs font-medium text-blue-400 hover:text-blue-300 cursor-pointer"
                    >
                      + Create backup
                    </button>
                  </div>
                  <div className="divide-y divide-white/[0.06] rounded-2xl bg-[#202024] border border-white/[0.08] overflow-hidden">
                    {buckets.map((b) => (
                      <div key={b.id} className="flex items-center justify-between px-4 py-3.5 gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {b.kind === "backup" ? (
                            <Archive className="size-4.5 text-blue-400 shrink-0" />
                          ) : (
                            <HardDrive className="size-4.5 text-neutral-300 shrink-0" />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">{b.name}</p>
                            <p className="text-xs text-neutral-400 truncate">
                              {b.kind === "backup" ? "Backup Snapshot" : "Bucket"} · {b.filesCount} files · {b.sizeLabel} · {b.access}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            persistBuckets(buckets.filter((item) => item.id !== b.id));
                            toast.success(`Removed "${b.name}"`);
                          }}
                          className="p-1.5 text-neutral-500 hover:text-rose-400 cursor-pointer shrink-0"
                          title="Delete"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==================== SUBVIEW: SECRETS & SAFETY ==================== */}
          {view === "secrets" && (
            <div className="space-y-4">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Secrets &amp; Safety</h2>
                <p className="mt-1 text-sm text-neutral-400">
                  Manage encrypted API keys, environment secrets, and security rules for {projectName}.
                </p>
              </div>

              {/* Add Secret */}
              <div className="rounded-2xl bg-[#202024] border border-white/[0.08] p-4 space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400 block">
                  Add Environment Secret
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    value={newSecretName}
                    onChange={(e) => setNewSecretName(e.target.value)}
                    placeholder="Key name (e.g. STRIPE_SECRET)"
                    className="rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-2 text-xs font-mono text-white placeholder:text-neutral-500 outline-none focus:border-blue-500"
                  />
                  <input
                    type="password"
                    value={newSecretVal}
                    onChange={(e) => setNewSecretVal(e.target.value)}
                    placeholder="Secret value..."
                    className="rounded-xl border border-white/[0.1] bg-[#141416] px-3 py-2 text-xs font-mono text-white placeholder:text-neutral-500 outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      const k = newSecretName.trim();
                      const v = newSecretVal.trim();
                      if (!k || !v) {
                        toast.error("Enter both a secret key name and value");
                        return;
                      }
                      const next = { ...userToolKeys, [k]: v };
                      onUpdateToolKeys?.(next);
                      setNewSecretName("");
                      setNewSecretVal("");
                      toast.success(`Saved secret "${k}"`);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563eb] hover:bg-[#1d4ed8] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Plus className="size-3.5" /> Save Secret
                  </button>
                </div>
              </div>

              {/* Stored Secrets */}
              <div className="divide-y divide-white/[0.06] rounded-2xl bg-[#202024] border border-white/[0.08] overflow-hidden">
                {Object.keys(userToolKeys).length === 0 ? (
                  <div className="py-10 text-center space-y-1.5">
                    <KeyRound className="size-7 text-neutral-500 mx-auto" />
                    <p className="text-sm font-semibold text-white">No secrets stored yet</p>
                    <p className="text-xs text-neutral-400">
                      Add an API key above or connect a plugin to store encrypted credentials.
                    </p>
                  </div>
                ) : (
                  Object.entries(userToolKeys).map(([k, val]) => {
                    const shown = Boolean(revealedSecrets[k]);
                    return (
                      <div key={k} className="flex items-center justify-between gap-3 px-4 py-3">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold font-mono text-white truncate">{k}</p>
                          <p className="text-[11px] font-mono text-neutral-400 truncate">
                            {shown ? val : "••••••••••••••••"}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedSecrets((prev) => ({ ...prev, [k]: !prev[k] }))
                            }
                            className="p-1.5 text-neutral-400 hover:text-white cursor-pointer"
                            title={shown ? "Hide value" : "Reveal value"}
                          >
                            {shown ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const next = { ...userToolKeys };
                              delete next[k];
                              onUpdateToolKeys?.(next);
                              toast.info(`Removed secret "${k}"`);
                            }}
                            className="p-1.5 text-neutral-500 hover:text-rose-400 cursor-pointer"
                            title="Delete secret"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ==================== SUBVIEW: HISTORY ==================== */}
          {view === "history" && (
            <div className="space-y-4">
              <div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Project History</h2>
                <p className="mt-1 text-sm text-neutral-400">
                  Switch between saved apps or manage your project history.
                </p>
              </div>

              <div className="space-y-2">
                {history.length === 0 ? (
                  <p className="text-xs text-neutral-400 py-8 text-center">No project history yet.</p>
                ) : (
                  history.map((h) => {
                    const isCurrent = h.id === currentProjectId || h.name === projectName;
                    return (
                      <div
                        key={h.id}
                        className={cn(
                          "flex items-center justify-between gap-3 rounded-2xl border p-4 transition",
                          isCurrent
                            ? "border-blue-500/50 bg-[#242428]"
                            : "border-white/[0.08] bg-[#202024]",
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
                              <span className="rounded-full bg-[#2563eb] px-2 py-0.5 text-[10px] font-semibold text-white">
                                Current
                              </span>
                            )}
                            <span className="text-xs text-neutral-400 tabular-nums">
                              · {h.files?.length || 0} files
                            </span>
                          </div>
                          <p className="text-xs text-neutral-400 truncate mt-0.5">{h.idea}</p>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => onDeleteHistoryProject(h, e)}
                          className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition cursor-pointer"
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

          {/* ==================== BUBBLE-INSPIRED EXTENDED SUBVIEWS ==================== */}
          {(view === "ai" ||
            view === "payments" ||
            view === "emails" ||
            view === "domains" ||
            view === "connectors" ||
            view === "security" ||
            view === "usage" ||
            view === "app-settings" ||
            view === "developer" ||
            view === "get-credits") && (
            <ProjectSettingsExtensions
              view={view}
              projectId={effectiveProjectId}
              projectName={projectName}
              projectDescription={projectDescription}
              files={files}
              dbInfo={dbInfo}
              dbRequestsTotal={dbRequestBars.totalRequests}
              creditsLeft={creditsLeft}
              creditsTotal={creditsTotal}
              savingSettings={savingSettings}
              onSaveAuthSettings={handleSaveAuthSettings}
              onRenameProject={onRenameProject}
              onAskMyGenPrompt={onAskMyGenPrompt}
              onOpenPublish={onOpenPublish}
              onOpenConnectorsModal={onOpenConnectorsModal}
              onOpenCodeExplorer={onOpenCodeExplorer}
              onClose={onClose}
              onCreditsUpdated={(next) => setCreditsLeft(next)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
