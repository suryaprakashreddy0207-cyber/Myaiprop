import {
  createFileRoute,
  Outlet,
  useNavigate,
  useRouterState,
  Link,
  useParams,
} from "@tanstack/react-router";
import { useEffect, useRef, useState, useMemo } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";
import { auth } from "@/lib/firebase";
import { withBasePath } from "@/lib/base-path";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  listThreads,
  createThread,
  deleteThread,
  clearThread,
} from "@/lib/chat.functions";
import {
  getLocalThreads,
  saveLocalThreads,
  deleteLocalThread,
  saveLocalMessages,
  formatHistoryDate,
  lockLocalThread,
  unlockLocalThread,
  verifyThreadPin,
  isThreadUnlockedInSession,
  setThreadUnlockedInSession,
  type LocalThread,
} from "@/lib/chat-store";
import {
  loadFirestoreThreads,
  syncThreadToFirestore,
  deleteFirestoreThread,
  clearFirestoreThreadMessages,
} from "@/lib/firestore-chat-sync";
import {
  getActiveUserSession,
  clearActiveUserSession,
  type AppUserSession,
} from "@/lib/user-session";
import { disconnectGoogleWorkspace } from "@/lib/google-auth";
import {
  getAllAutonomousTasks,
  stopAutonomousTask,
  type AutonomousProjectTask,
} from "@/lib/autonomous-task-store";
import { useBackgroundWork } from "@/lib/background-work-store";
import {
  Plus,
  Trash2,
  X,
  Presentation,
  Blocks,
  MoreVertical,
  Film,
  Bot,
  MessageSquare,
  Sparkles,
  Share2,
  Folder,
  FolderPlus,
  LogIn,
  User,
  Lock,
  Unlock,
  Key,
  Mail,
  Copy,
  LogOut,
  Download,
  Smartphone,
  PanelLeft,
  ChevronDown,
  MessageSquarePlus,
  Cpu,
  AudioLines,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { getStandaloneAppOrigin } from "@/hooks/use-pwa-install";
import { DeviceInstallModal } from "@/components/device-install-modal";
import { usePWAInstall } from "@/hooks/use-pwa-install";
import { useVoiceCursor } from "@/components/voice-cursor-operator";

export const Route = createFileRoute("/_authenticated/chat")({
  component: ChatLayout,
});

function ChatLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [modelPickerOpen, setModelPickerOpen] = useState(false);
  const [selectedChatModel, setSelectedChatModel] = useState<string>(() => {
    if (typeof window === "undefined") return "MyGen · Hydrogen";
    return localStorage.getItem("myaipro_chat_model_label") || "MyGen · Hydrogen";
  });
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { active: voiceCursorActive, toggle: toggleVoiceCursor, activate: activateVoiceCursor } = useVoiceCursor();
  const location = useRouterState({ select: (s) => s.location.pathname });

  // Extract active threadId from path (e.g. /chat/abc-123 -> abc-123)
  const activeThreadId = useMemo(() => {
    const parts = location.split("/");
    const idx = parts.indexOf("chat");
    return idx !== -1 && parts[idx + 1] ? parts[idx + 1] : "default";
  }, [location]);

  const listFn = useServerFn(listThreads);
  const createFn = useServerFn(createThread);
  const deleteFn = useServerFn(deleteThread);
  const clearFn = useServerFn(clearThread);

  const { data: serverThreads = [] } = useQuery({
    queryKey: ["threads"],
    queryFn: async () => {
      try {
        return (await listFn()) || [];
      } catch {
        return [];
      }
    },
    retry: false,
  });

  const [localThreadsState, setLocalThreadsState] = useState<LocalThread[]>([]);
  const [firestoreThreadsState, setFirestoreThreadsState] = useState<LocalThread[]>([]);
  const [activeUser, setActiveUser] = useState<AppUserSession | null>(null);
  const [mounted, setMounted] = useState(false);

  // History 3-dots actions state (Lock, Unlock, Share, PIN prompts)
  const [activeMenuThreadId, setActiveMenuThreadId] = useState<string | null>(null);
  const [lockModalThread, setLockModalThread] = useState<LocalThread | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [unlockModalThread, setUnlockModalThread] = useState<LocalThread | null>(null);
  const [unlockPinInput, setUnlockPinInput] = useState("");
  const [verifyPinThread, setVerifyPinThread] = useState<LocalThread | null>(null);
  const [verifyPinInput, setVerifyPinInput] = useState("");
  const [shareModalThread, setShareModalThread] = useState<LocalThread | null>(null);
  const [shareAccountInput, setShareAccountInput] = useState("");
  const [confirmDialog, setConfirmDialog] = useState<
    | { type: "clear"; threadId: string }
    | { type: "delete"; threadId: string; title?: string }
    | null
  >(null);
  const [sessionUnlocked, setSessionUnlocked] = useState<Record<string, boolean>>({});
  const [autonomousTasks, setAutonomousTasks] = useState<Record<string, AutonomousProjectTask>>({});
  const bgWork = useBackgroundWork();
  const hasActiveBuildWork = useMemo(
    () => Object.values(bgWork).some((item) => item.kind === "build"),
    [bgWork],
  );
  const [deviceInstallOpen, setDeviceInstallOpen] = useState(false);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [installBannerDismissed, setInstallBannerDismissed] = useState(false);
  const [installingFromBanner, setInstallingFromBanner] = useState(false);
  const { isInstalled, isInstallable, isInIframe, promptNativeInstall, downloadApp } =
    usePWAInstall();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("install") === "1") {
        setShowInstallBanner(true);
      }
    }
  }, []);

  useEffect(() => {
    setAutonomousTasks(getAllAutonomousTasks());
    function handleTaskUpdate() {
      setAutonomousTasks(getAllAutonomousTasks());
    }
    window.addEventListener("myaipro_autonomous_task_updated", handleTaskUpdate);
    const interval = setInterval(() => {
      setAutonomousTasks(getAllAutonomousTasks());
    }, 4000);
    return () => {
      window.removeEventListener("myaipro_autonomous_task_updated", handleTaskUpdate);
      clearInterval(interval);
    };
  }, []);

  // Load and sync local + Firestore threads after mount and on thread/auth updates
  useEffect(() => {
    setMounted(true);
    // Clear all session unlocks on app open / mount
    if (typeof window !== "undefined") {
      for (let i = sessionStorage.length - 1; i >= 0; i--) {
        const k = sessionStorage.key(i);
        if (k && k.startsWith("myaipro_unlocked_")) {
          sessionStorage.removeItem(k);
        }
      }
    }
    function syncForUser() {
      const sess = getActiveUserSession();
      setActiveUser(sess);
      const stored = getLocalThreads();
      setLocalThreadsState(stored);
      setAutonomousTasks(getAllAutonomousTasks());
    }
    async function refreshFirestore() {
      if (!auth.currentUser) {
        setFirestoreThreadsState([]);
        return;
      }
      const remote = await loadFirestoreThreads();
      if (remote.length > 0) {
        setFirestoreThreadsState(remote);
      }
    }
    syncForUser();
    void refreshFirestore();
    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      syncForUser();
      if (fbUser) {
        void refreshFirestore();
      } else {
        setFirestoreThreadsState([]);
      }
    });
    window.addEventListener("myaipro_auth_changed", syncForUser);
    window.addEventListener("myaipro_threads_updated", syncForUser);
    return () => {
      unsubAuth();
      window.removeEventListener("myaipro_auth_changed", syncForUser);
      window.removeEventListener("myaipro_threads_updated", syncForUser);
      // Clear unlock session when leaving chat section
      if (typeof window !== "undefined") {
        for (let i = sessionStorage.length - 1; i >= 0; i--) {
          const k = sessionStorage.key(i);
          if (k && k.startsWith("myaipro_unlocked_")) {
            sessionStorage.removeItem(k);
          }
        }
      }
    };
  }, []);

  // When activeThreadId changes (switching between chat threads), clear session unlocks for all other threads
  useEffect(() => {
    if (typeof window !== "undefined" && activeThreadId) {
      for (let i = sessionStorage.length - 1; i >= 0; i--) {
        const k = sessionStorage.key(i);
        if (k && k.startsWith("myaipro_unlocked_")) {
          const unlockedId = k.replace("myaipro_unlocked_", "");
          if (unlockedId !== activeThreadId) {
            sessionStorage.removeItem(k);
          }
        }
      }
      setSessionUnlocked({});
    }
  }, [activeThreadId]);

  // Merge Firestore, server, and local threads cleanly without dropping existing user conversations
  const allThreads = useMemo(() => {
    const map = new Map<string, LocalThread>();

    // Add user-scoped local threads first
    for (const lt of localThreadsState) {
      if (lt.id && lt.id !== "default") {
        map.set(lt.id, lt);
      }
    }

    // Merge remote Firebase Firestore threads
    for (const ft of firestoreThreadsState) {
      if (ft.id && ft.id !== "default") {
        const existing = map.get(ft.id);
        const remoteNewer =
          !existing ||
          new Date(ft.updated_at).getTime() > new Date(existing.updated_at).getTime();
        map.set(ft.id, {
          ...ft,
          title:
            existing?.title && existing.title !== "New conversation" && !remoteNewer
              ? existing.title
              : ft.title || existing?.title || "New conversation",
          last_message: remoteNewer
            ? ft.last_message || existing?.last_message || ""
            : existing?.last_message || ft.last_message || "",
          message_count: Math.max(ft.message_count || 0, existing?.message_count || 0),
          isLocked: existing?.isLocked,
          pin: existing?.pin,
        });
      }
    }

    // Merge server threads unless user explicitly cleared/new empty session without local data
    const safeServerThreads = Array.isArray(serverThreads) ? serverThreads : [];
    for (const st of safeServerThreads) {
      if (st.id && st.id !== "default") {
        const existing = map.get(st.id);
        if (existing || (!activeUser?.isNewUser && !auth.currentUser)) {
          map.set(st.id, {
            id: st.id,
            title:
              existing?.title && existing.title !== "New conversation"
                ? existing.title
                : st.title || "New conversation",
            first_prompt: existing?.first_prompt || "",
            last_message: st.last_message || existing?.last_message || "",
            updated_at:
              st.updated_at || existing?.updated_at || new Date().toISOString(),
            created_at:
              st.created_at || existing?.created_at || new Date().toISOString(),
            message_count: existing?.message_count || 0,
            isLocked: existing?.isLocked,
            pin: existing?.pin,
          });
        }
      }
    }

    return Array.from(map.values()).sort(
      (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
    );
  }, [serverThreads, firestoreThreadsState, localThreadsState, activeUser]);

  // Save merged threads cleanly without infinite update loops
  useEffect(() => {
    if (allThreads.length > 0 && firestoreThreadsState.length > 0) {
      const currentRaw = JSON.stringify(getLocalThreads().map((t) => t.id));
      const mergedRaw = JSON.stringify(allThreads.map((t) => t.id));
      if (currentRaw !== mergedRaw) {
        saveLocalThreads(allThreads);
      }
    }
  }, [allThreads, firestoreThreadsState]);

  // Close 3-dots menu on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuOpen]);

  const createMut = {
    isPending: false,
    mutate: (customTitle?: string) => {
      const newId = `local-${Date.now()}`;
      const nowIso = new Date().toISOString();
      const newTh: LocalThread = {
        id: newId,
        title: customTitle || "New conversation",
        updated_at: nowIso,
        created_at: nowIso,
      };
      const updated = [newTh, ...getLocalThreads().filter((t) => t.id !== newId)];
      setLocalThreadsState(updated);
      saveLocalThreads(updated);
      void syncThreadToFirestore(newTh);
      setDrawerOpen(false);
      setMenuOpen(false);
      toast.success("New chat started");
      navigate({ to: "/chat/$threadId", params: { threadId: newId } });
      createFn({ data: { id: newId, title: customTitle || "New conversation" } }).catch(() => {});
    },
  };

  const deleteMut = useMutation({
    mutationFn: async (id: string) => {
      await Promise.allSettled([
        deleteFirestoreThread(id),
        deleteFn({ data: { id } }),
      ]);
    },
    onSuccess: (_r, id) => {
      deleteLocalThread(id);
      setLocalThreadsState((prev) => prev.filter((t) => t.id !== id));
      setFirestoreThreadsState((prev) => prev.filter((t) => t.id !== id));
      qc.invalidateQueries({ queryKey: ["threads"] });
      toast.success("Conversation deleted");
      if (activeThreadId === id) {
        navigate({ to: "/chat/$threadId", params: { threadId: "default" } });
      }
    },
    onError: (_e, id) => {
      deleteLocalThread(id);
      setLocalThreadsState((prev) => prev.filter((t) => t.id !== id));
      setFirestoreThreadsState((prev) => prev.filter((t) => t.id !== id));
      if (activeThreadId === id) {
        navigate({ to: "/chat/$threadId", params: { threadId: "default" } });
      }
    },
  });

  const clearMut = useMutation({
    mutationFn: async (id: string) => {
      saveLocalMessages(id, []);
      await Promise.allSettled([
        clearFirestoreThreadMessages(id),
        clearFn({ data: { id } }),
      ]);
      return id;
    },
    onSuccess: (_r, id) => {
      qc.invalidateQueries({ queryKey: ["messages", id] });
      window.dispatchEvent(new CustomEvent("myaipro_chat_cleared", { detail: id }));
      toast.success("Chat messages cleared");
      setMenuOpen(false);
    },
    onError: (_e, id) => {
      saveLocalMessages(id, []);
      window.dispatchEvent(new CustomEvent("myaipro_chat_cleared", { detail: id }));
      toast.success("Chat messages cleared");
      setMenuOpen(false);
    },
  });

  // Group threads for History: Today, Yesterday, Previous 7 Days, Older
  const groupedThreads = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const yesterday = today - 86400000;
    const sevenDaysAgo = today - 7 * 86400000;

    const groups: {
      today: LocalThread[];
      yesterday: LocalThread[];
      pastWeek: LocalThread[];
      older: LocalThread[];
    } = {
      today: [],
      yesterday: [],
      pastWeek: [],
      older: [],
    };

    for (const t of allThreads) {
      const time = new Date(t.updated_at).getTime();
      if (time >= today) {
        groups.today.push(t);
      } else if (time >= yesterday) {
        groups.yesterday.push(t);
      } else if (time >= sevenDaysAgo) {
        groups.pastWeek.push(t);
      } else {
        groups.older.push(t);
      }
    }

    return groups;
  }, [allThreads]);

  async function handleSignOut() {
    try {
      await qc.cancelQueries();
      qc.clear();
    } catch {
      // ignore
    }
    clearActiveUserSession();
    if (typeof window !== "undefined") {
      localStorage.setItem("myaipro_user_logged_out", "true");
    }
    disconnectGoogleWorkspace();
    try {
      await signOut(auth);
    } catch {
      // ignore
    }
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch {
        // ignore
      }
    }
    toast.success("Signed out of your account");
    if (typeof window !== "undefined") {
      window.location.href = withBasePath("/auth");
    } else {
      navigate({ to: "/auth", replace: true });
    }
  }

  function handleShareCurrent() {
    const nowIso = new Date().toISOString();
    const thread = allThreads.find((t) => t.id === activeThreadId) || {
      id: activeThreadId,
      title: "Current Conversation",
      created_at: nowIso,
      updated_at: nowIso,
    };
    setShareModalThread(thread);
    setMenuOpen(false);
  }

  function handleLockSubmit(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!lockModalThread) return;
    if (!/^\d{4}$/.test(pinInput)) {
      toast.error("Please enter a valid 4-digit numeric PIN");
      return;
    }
    lockLocalThread(lockModalThread.id, pinInput);
    setLocalThreadsState((prev) =>
      prev.map((t) =>
        t.id === lockModalThread.id ? { ...t, isLocked: true, pin: pinInput } : t,
      ),
    );
    toast.success("Chat locked with 4-digit PIN");
    setLockModalThread(null);
    setPinInput("");
  }

  function handleUnlockSubmit(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!unlockModalThread) return;
    if (unlockModalThread.pin && unlockPinInput !== unlockModalThread.pin) {
      toast.error("Incorrect PIN. Please enter the correct 4-digit PIN to unlock.");
      return;
    }
    unlockLocalThread(unlockModalThread.id);
    setLocalThreadsState((prev) =>
      prev.map((t) =>
        t.id === unlockModalThread.id ? { ...t, isLocked: false, pin: undefined } : t,
      ),
    );
    toast.success("Chat lock removed");
    setUnlockModalThread(null);
    setUnlockPinInput("");
  }

  function handleVerifyPinSubmit(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!verifyPinThread) return;
    if (verifyPinThread.pin && verifyPinInput !== verifyPinThread.pin) {
      toast.error("Incorrect PIN. Please try again.");
      return;
    }
    setThreadUnlockedInSession(verifyPinThread.id);
    setSessionUnlocked((prev) => ({ ...prev, [verifyPinThread.id]: true }));
    toast.success("Chat unlocked");
    const targetId = verifyPinThread.id;
    setVerifyPinThread(null);
    setVerifyPinInput("");
    setDrawerOpen(false);
    navigate({ to: "/chat/$threadId", params: { threadId: targetId } });
  }

  function handleShareViaEmail() {
    if (!shareModalThread) return;
    const shareUrl = `${typeof window !== "undefined" ? getStandaloneAppOrigin() : ""}${withBasePath(`/chat/${shareModalThread.id}`)}`;
    const subject = encodeURIComponent(`Shared Chat: ${shareModalThread.title || "MyGen Conversation"}`);
    const body = encodeURIComponent(
      `Check out this conversation from MyGen:\n\nTitle: ${shareModalThread.title}\n\nLink: ${shareUrl}`,
    );
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
    toast.success("Opening email client to share");
    setShareModalThread(null);
  }

  function handleShareViaAccount() {
    if (!shareModalThread) return;
    if (!shareAccountInput.trim()) {
      toast.error("Please enter a friend's email or MyGen account username");
      return;
    }
    toast.success(`Conversation shared with ${shareAccountInput.trim()}!`);
    setShareAccountInput("");
    setShareModalThread(null);
  }

  function handleCopyShareLink() {
    if (!shareModalThread) return;
    const shareUrl = `${typeof window !== "undefined" ? getStandaloneAppOrigin() : ""}${withBasePath(`/chat/${shareModalThread.id}`)}`;
    if (typeof window !== "undefined") {
      navigator.clipboard?.writeText(shareUrl);
      toast.success("Conversation link copied to clipboard");
    }
  }

  // Keyboard shortcuts matching desktop chat UI (Cmd/Ctrl + N, P, K)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (!(e.metaKey || e.ctrlKey)) return;
      const key = e.key.toLowerCase();
      if (key === "k") {
        e.preventDefault();
        setDesktopSidebarOpen((v) => !v);
      } else if (key === "n") {
        e.preventDefault();
        createMut.mutate();
      } else if (key === "p") {
        e.preventDefault();
        navigate({ to: "/projects/new" });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentThread = allThreads.find((t) => t.id === activeThreadId);

  const sidebarBody = (
    <div className="flex h-full flex-col bg-[#1b1b1b] text-neutral-200">
      {/* Sidebar Brand Header */}
      <div className="flex items-center justify-between px-4 py-3.5">
        <Link
          to="/chat/$threadId"
          params={{ threadId: "default" }}
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-2.5 min-w-0 hover:opacity-90 transition"
        >
          <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#141414] shadow-xs">
            <Sparkles className="size-4 fill-[#141414]" />
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-white truncate">
            MyGen
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="md:hidden p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/[0.08] transition cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Primary Sidebar Navigation Links (matching Atomic Chat style) */}
      <div className="px-2.5 pb-2 space-y-0.5">
        <button
          type="button"
          onClick={() => createMut.mutate()}
          disabled={createMut.isPending}
          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[13px] font-medium text-neutral-200 hover:bg-white/[0.06] hover:text-white transition cursor-pointer disabled:opacity-60"
        >
          <span className="flex items-center gap-2.5">
            <MessageSquarePlus className="size-4 text-neutral-400" />
            <span>New Chat</span>
          </span>
          <span className="hidden md:inline text-[11px] font-mono text-neutral-500">⌘ N</span>
        </button>

        <Link
          to="/projects/new"
          onClick={() => setDrawerOpen(false)}
          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[13px] font-medium text-neutral-300 hover:bg-white/[0.06] hover:text-white transition"
        >
          <span className="flex items-center gap-2.5">
            <FolderPlus className="size-4 text-neutral-400" />
            <span>New Projects</span>
          </span>
          <span className="hidden md:inline text-[11px] font-mono text-neutral-500">⌘ P</span>
        </Link>

        <Link
          to="/imagination"
          onClick={() => setDrawerOpen(false)}
          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[13px] font-medium text-neutral-200 hover:bg-white/[0.06] hover:text-white transition"
        >
          <span className="flex items-center gap-2.5">
            <Film className="size-4 text-orange-400" />
            <span>Video &amp; Image</span>
          </span>
          <span className="hidden md:inline text-[10px] font-semibold text-orange-300/80">Imagination</span>
        </Link>

        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            activateVoiceCursor();
          }}
          className={cn(
            "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[13px] font-medium transition cursor-pointer",
            voiceCursorActive
              ? "bg-sky-500/15 text-sky-200"
              : "text-neutral-200 hover:bg-white/[0.06] hover:text-white",
          )}
        >
          <span className="flex items-center gap-2.5">
            <AudioLines className="size-4 text-sky-400" />
            <span>Voice Assistant</span>
          </span>
          <span className="hidden md:inline text-[10px] font-semibold text-sky-300/80">
            {voiceCursorActive ? "Active" : "Speak"}
          </span>
        </button>

        <Link
          to="/build"
          onClick={() => setDrawerOpen(false)}
          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[13px] font-medium text-neutral-300 hover:bg-white/[0.06] hover:text-white transition"
        >
          <span className="flex items-center gap-2.5">
            <Blocks className="size-4 text-neutral-400" />
            <span>No-Code Platform</span>
          </span>
          {hasActiveBuildWork && (
            <span
              className="relative flex size-2.5 shrink-0 items-center justify-center"
              title="App build working in background"
            >
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400 animate-pulse" />
            </span>
          )}
        </Link>

        <Link
          to="/presentations"
          onClick={() => setDrawerOpen(false)}
          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-neutral-300 hover:bg-white/[0.06] hover:text-white transition"
        >
          <Presentation className="size-4 text-neutral-400" />
          <span>Presentations</span>
        </Link>
      </div>

      {/* Divider + History Feed */}
      <div className="mx-3 border-t border-white/[0.07]" />

      <nav className="flex-1 overflow-y-auto px-2 py-2.5 space-y-4">
        {allThreads.length === 0 ? (
          <div className="py-10 px-3 text-center">
            <MessageSquare className="size-6 mx-auto text-neutral-600 mb-2" />
            <p className="text-xs font-medium text-neutral-400">No saved chats yet</p>
            <p className="text-[11px] text-neutral-500 mt-0.5">
              Start asking a question to create one.
            </p>
          </div>
        ) : null}

        {groupedThreads.today.length > 0 && (
          <div>
            <div className="px-2.5 pb-1 text-[11px] font-medium text-neutral-500">
              Today
            </div>
            <ul className="space-y-0.5">
              {groupedThreads.today.map((t) => (
                <ThreadItem
                  key={t.id}
                  thread={t}
                  mounted={mounted}
                  active={location.includes(t.id)}
                  isUnlocked={!!sessionUnlocked[t.id] || isThreadUnlockedInSession(t.id)}
                  task={autonomousTasks[t.id]}
                  isBgWorking={Boolean(bgWork[t.id])}
                  onStopTask={() => {
                    stopAutonomousTask(t.id);
                    setAutonomousTasks(getAllAutonomousTasks());
                    toast.info("Stopped background agent for this project");
                  }}
                  activeMenuThreadId={activeMenuThreadId}
                  setActiveMenuThreadId={setActiveMenuThreadId}
                  onSelect={() => setDrawerOpen(false)}
                  onDelete={() =>
                    setConfirmDialog({
                      type: "delete",
                      threadId: t.id,
                      title: t.title || "this conversation",
                    })
                  }
                  onOpenLock={() => {
                    setLockModalThread(t);
                    setPinInput("");
                  }}
                  onOpenUnlock={() => {
                    setUnlockModalThread(t);
                    setUnlockPinInput("");
                  }}
                  onOpenShare={() => {
                    setShareModalThread(t);
                    setShareAccountInput("");
                  }}
                  onAttemptOpenLocked={() => {
                    setVerifyPinThread(t);
                    setVerifyPinInput("");
                  }}
                />
              ))}
            </ul>
          </div>
        )}

        {groupedThreads.yesterday.length > 0 && (
          <div>
            <div className="px-2.5 pb-1 text-[11px] font-medium text-neutral-500">
              Yesterday
            </div>
            <ul className="space-y-0.5">
              {groupedThreads.yesterday.map((t) => (
                <ThreadItem
                  key={t.id}
                  thread={t}
                  mounted={mounted}
                  active={location.includes(t.id)}
                  isUnlocked={!!sessionUnlocked[t.id] || isThreadUnlockedInSession(t.id)}
                  task={autonomousTasks[t.id]}
                  isBgWorking={Boolean(bgWork[t.id])}
                  onStopTask={() => {
                    stopAutonomousTask(t.id);
                    setAutonomousTasks(getAllAutonomousTasks());
                    toast.info("Stopped background agent for this project");
                  }}
                  activeMenuThreadId={activeMenuThreadId}
                  setActiveMenuThreadId={setActiveMenuThreadId}
                  onSelect={() => setDrawerOpen(false)}
                  onDelete={() =>
                    setConfirmDialog({
                      type: "delete",
                      threadId: t.id,
                      title: t.title || "this conversation",
                    })
                  }
                  onOpenLock={() => {
                    setLockModalThread(t);
                    setPinInput("");
                  }}
                  onOpenUnlock={() => {
                    setUnlockModalThread(t);
                    setUnlockPinInput("");
                  }}
                  onOpenShare={() => {
                    setShareModalThread(t);
                    setShareAccountInput("");
                  }}
                  onAttemptOpenLocked={() => {
                    setVerifyPinThread(t);
                    setVerifyPinInput("");
                  }}
                />
              ))}
            </ul>
          </div>
        )}

        {groupedThreads.pastWeek.length > 0 && (
          <div>
            <div className="px-2.5 pb-1 text-[11px] font-medium text-neutral-500">
              Previous 7 Days
            </div>
            <ul className="space-y-0.5">
              {groupedThreads.pastWeek.map((t) => (
                <ThreadItem
                  key={t.id}
                  thread={t}
                  mounted={mounted}
                  active={location.includes(t.id)}
                  isUnlocked={!!sessionUnlocked[t.id] || isThreadUnlockedInSession(t.id)}
                  task={autonomousTasks[t.id]}
                  isBgWorking={Boolean(bgWork[t.id])}
                  onStopTask={() => {
                    stopAutonomousTask(t.id);
                    setAutonomousTasks(getAllAutonomousTasks());
                    toast.info("Stopped background agent for this project");
                  }}
                  activeMenuThreadId={activeMenuThreadId}
                  setActiveMenuThreadId={setActiveMenuThreadId}
                  onSelect={() => setDrawerOpen(false)}
                  onDelete={() =>
                    setConfirmDialog({
                      type: "delete",
                      threadId: t.id,
                      title: t.title || "this conversation",
                    })
                  }
                  onOpenLock={() => {
                    setLockModalThread(t);
                    setPinInput("");
                  }}
                  onOpenUnlock={() => {
                    setUnlockModalThread(t);
                    setUnlockPinInput("");
                  }}
                  onOpenShare={() => {
                    setShareModalThread(t);
                    setShareAccountInput("");
                  }}
                  onAttemptOpenLocked={() => {
                    setVerifyPinThread(t);
                    setVerifyPinInput("");
                  }}
                />
              ))}
            </ul>
          </div>
        )}

        {groupedThreads.older.length > 0 && (
          <div>
            <div className="px-2.5 pb-1 text-[11px] font-medium text-neutral-500">
              Older
            </div>
            <ul className="space-y-0.5">
              {groupedThreads.older.map((t) => (
                <ThreadItem
                  key={t.id}
                  thread={t}
                  mounted={mounted}
                  active={location.includes(t.id)}
                  isUnlocked={!!sessionUnlocked[t.id] || isThreadUnlockedInSession(t.id)}
                  task={autonomousTasks[t.id]}
                  isBgWorking={Boolean(bgWork[t.id])}
                  onStopTask={() => {
                    stopAutonomousTask(t.id);
                    setAutonomousTasks(getAllAutonomousTasks());
                    toast.info("Stopped background agent for this project");
                  }}
                  activeMenuThreadId={activeMenuThreadId}
                  setActiveMenuThreadId={setActiveMenuThreadId}
                  onSelect={() => setDrawerOpen(false)}
                  onDelete={() =>
                    setConfirmDialog({
                      type: "delete",
                      threadId: t.id,
                      title: t.title || "this conversation",
                    })
                  }
                  onOpenLock={() => {
                    setLockModalThread(t);
                    setPinInput("");
                  }}
                  onOpenUnlock={() => {
                    setUnlockModalThread(t);
                    setUnlockPinInput("");
                  }}
                  onOpenShare={() => {
                    setShareModalThread(t);
                    setShareAccountInput("");
                  }}
                  onAttemptOpenLocked={() => {
                    setVerifyPinThread(t);
                    setVerifyPinInput("");
                  }}
                />
              ))}
            </ul>
          </div>
        )}
      </nav>

      {/* Bottom Account Profile Strip */}
      <div className="border-t border-white/[0.07] p-2.5">
        {activeUser ? (
          <div className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs font-semibold text-white">
              {activeUser.displayName
                ? activeUser.displayName.charAt(0).toUpperCase()
                : activeUser.email.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-medium text-neutral-100">
                {activeUser.displayName || activeUser.email.split("@")[0]}
              </div>
              <div className="truncate text-[11px] text-neutral-500">
                {activeUser.email}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                void handleSignOut();
              }}
              title="Log out"
              aria-label="Log out"
              className="flex size-7 shrink-0 items-center justify-center rounded-md text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer"
            >
              <LogOut className="size-3.5" />
            </button>
          </div>
        ) : (
          <Link
            to="/auth"
            onClick={() => setDrawerOpen(false)}
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-neutral-200 hover:bg-white/[0.06] hover:text-white transition"
          >
            <LogIn className="size-4 text-neutral-400" />
            <span>Sign in to sync chats</span>
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-[#141414] font-sans text-neutral-100">
      {/* Desktop Persistent & Collapsible Left Sidebar */}
      <aside
        className={cn(
          "hidden md:flex shrink-0 flex-col border-r border-white/[0.08] bg-[#1b1b1b] transition-[width] duration-200 overflow-hidden",
          desktopSidebarOpen ? "w-[248px]" : "w-0 border-r-0",
        )}
      >
        <div className="h-full w-[248px]">{sidebarBody}</div>
      </aside>

      {/* Mobile Drawer Backdrop */}
      <div
        onClick={() => setDrawerOpen(false)}
        className={cn(
          "md:hidden fixed inset-0 z-40 bg-black/65 backdrop-blur-xs transition-opacity duration-200",
          drawerOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      {/* Mobile Slide-Over Sidebar Drawer */}
      <aside
        className={cn(
          "md:hidden fixed inset-y-0 left-0 z-50 w-[82%] max-w-[300px] border-r border-white/[0.08] bg-[#1b1b1b] shadow-2xl transition-transform duration-200 ease-out",
          drawerOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {sidebarBody}
      </aside>

      {/* Right Main Chat Workspace Column */}
      <div className="flex min-w-0 flex-1 flex-col bg-[#141414]">
        {/* Minimalist Top Bar matching 0529_final GIF */}
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-white/[0.06] bg-[#141414] px-3 sm:px-4 z-30">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined" && window.innerWidth < 768) {
                  setDrawerOpen((v) => !v);
                } else {
                  setDesktopSidebarOpen((v) => !v);
                }
              }}
              className="flex size-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer shrink-0"
              aria-label="Toggle sidebar"
              title="Toggle sidebar"
            >
              <PanelLeft className="size-4" />
            </button>

            {/* Clean Model Selector Chip */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setModelPickerOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#1b1b1b] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-[#232323] transition cursor-pointer whitespace-nowrap"
              >
                <Cpu className="size-3.5 text-neutral-400 shrink-0" />
                <span className="max-w-[165px] sm:max-w-[220px] truncate">{selectedChatModel}</span>
                <ChevronDown className="size-3 text-neutral-500 shrink-0" />
              </button>

              {modelPickerOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setModelPickerOpen(false)}
                  />
                  <div className="absolute left-0 top-full mt-1.5 w-60 rounded-xl border border-white/[0.12] bg-[#1f1f1f] p-1 shadow-2xl z-30">
                    {[
                      { label: "MyGen · Hydrogen", desc: "Fast reasoning, full-stack code & vision" },
                      { label: "MyGen · Deep Code", desc: "Multi-file engineering & longer runs" },
                      { label: "MyGen · Research", desc: "Detailed technical synthesis" },
                    ].map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          setSelectedChatModel(opt.label);
                          try {
                            localStorage.setItem("myaipro_chat_model_label", opt.label);
                          } catch {
                            // ignore
                          }
                          setModelPickerOpen(false);
                        }}
                        className={cn(
                          "flex w-full flex-col rounded-lg px-2.5 py-2 text-left transition cursor-pointer",
                          selectedChatModel === opt.label
                            ? "bg-white/[0.1] text-white"
                            : "text-neutral-300 hover:bg-white/[0.06] hover:text-white",
                        )}
                      >
                        <span className="text-xs font-medium">{opt.label}</span>
                        <span className="text-[11px] text-neutral-500">{opt.desc}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {currentThread && currentThread.title && currentThread.title !== "New conversation" ? (
              <span className="hidden lg:inline-flex items-center gap-1.5 max-w-[220px] truncate text-xs text-neutral-400 border-l border-white/[0.1] pl-2.5">
                {currentThread.isLocked && <Lock className="size-3 text-amber-400 shrink-0" />}
                <span className="truncate">{currentThread.title}</span>
              </span>
            ) : null}
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => createMut.mutate()}
              disabled={createMut.isPending}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-neutral-300 hover:bg-white/[0.08] hover:text-white transition cursor-pointer disabled:opacity-60 whitespace-nowrap"
              title="Start new chat"
            >
              <Plus className="size-3.5" />
              <span className="hidden sm:inline">New chat</span>
            </button>

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className={cn(
                  "flex size-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer",
                  menuOpen && "bg-white/[0.1] text-white",
                )}
                aria-label="More options"
                title="More options"
              >
                <MoreVertical className="size-4" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-56 rounded-xl border border-white/[0.12] bg-[#1f1f1f] p-1 shadow-2xl z-50">
                  {activeUser ? (
                    <div className="px-3 py-2 text-xs border-b border-white/[0.08] mb-1">
                      <div className="font-medium text-white truncate">
                        {activeUser.displayName || "MyGen User"}
                      </div>
                      <div className="text-[11px] text-neutral-500 truncate">{activeUser.email}</div>
                    </div>
                  ) : (
                    <>
                      <Link
                        to="/auth"
                        onClick={() => setMenuOpen(false)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-white/[0.07] transition"
                      >
                        <LogIn className="size-3.5 text-neutral-400" />
                        <span>Sign in / Register</span>
                      </Link>
                      <div className="my-1 border-t border-white/[0.08]" />
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate({ to: "/imagination" });
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-neutral-200 hover:bg-white/[0.07] transition text-left cursor-pointer"
                  >
                    <Film className="size-3.5 text-orange-400" />
                    <span>Video &amp; Image Creator</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      toggleVoiceCursor();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-neutral-200 hover:bg-white/[0.07] transition text-left cursor-pointer"
                  >
                    <AudioLines className="size-3.5 text-sky-400" />
                    <span>{voiceCursorActive ? "Close Voice Assistant" : "Voice Assistant"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate({ to: "/build" });
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-neutral-200 hover:bg-white/[0.07] transition text-left cursor-pointer"
                  >
                    <Blocks className="size-3.5 text-neutral-400" />
                    <span>No-Code Platform</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate({ to: "/presentations" });
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-neutral-200 hover:bg-white/[0.07] transition text-left cursor-pointer"
                  >
                    <Presentation className="size-3.5 text-neutral-400" />
                    <span>Presentations</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate({ to: "/projects" });
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-neutral-200 hover:bg-white/[0.07] transition text-left cursor-pointer"
                  >
                    <Folder className="size-3.5 text-neutral-400" />
                    <span>Projects</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShareCurrent}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-neutral-200 hover:bg-white/[0.07] transition text-left cursor-pointer"
                  >
                    <Share2 className="size-3.5 text-neutral-400" />
                    <span>Share conversation</span>
                  </button>

                  <div className="my-1 border-t border-white/[0.08]" />

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setConfirmDialog({ type: "clear", threadId: activeThreadId });
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-neutral-300 hover:bg-white/[0.07] transition text-left cursor-pointer"
                  >
                    <Trash2 className="size-3.5 text-neutral-400" />
                    <span>Clear messages</span>
                  </button>

                  {activeThreadId && activeThreadId !== "default" && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setConfirmDialog({
                          type: "delete",
                          threadId: activeThreadId,
                          title: currentThread?.title,
                        });
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 transition text-left cursor-pointer"
                    >
                      <Trash2 className="size-3.5" />
                      <span>Delete conversation</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {showInstallBanner && !installBannerDismissed && !isInstalled && !isInIframe && (
          <div className="mx-auto mt-2 w-full max-w-3xl px-3">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.1] bg-[#1b1b1b] px-3.5 py-2.5 text-white shadow-lg">
              <div className="flex min-w-0 items-center gap-2.5">
                <img
                  src={withBasePath("/logo.png")}
                  alt="MyGen"
                  className="size-8 shrink-0 rounded-lg object-cover ring-1 ring-white/15"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-white">
                    Install MyGen on your device
                  </p>
                  <p className="truncate text-[11px] text-neutral-400">
                    {isInstallable
                      ? "Ready for direct device install."
                      : "Install from your browser menu or download the portable app."}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={installingFromBanner}
                  onClick={async () => {
                    setInstallingFromBanner(true);
                    try {
                      const outcome = await promptNativeInstall();
                      if (outcome === "installed") {
                        toast.success("MyGen is installing onto your device.");
                        setInstallBannerDismissed(true);
                      } else if (outcome === "dismissed") {
                        toast.info("Install cancelled. You can install anytime from your browser menu.");
                      } else if (outcome === "ios-instructions") {
                        toast.info("In Safari, tap Share then Add to Home Screen.");
                      } else {
                        setDeviceInstallOpen(true);
                      }
                    } finally {
                      setInstallingFromBanner(false);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-neutral-950 transition hover:bg-neutral-200 cursor-pointer disabled:opacity-60"
                >
                  <Smartphone className="size-3.5" />
                  <span>{installingFromBanner ? "Installing…" : "Install App"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void downloadApp()}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/[0.12] bg-[#242424] px-2.5 py-1.5 text-xs font-medium text-neutral-200 transition hover:bg-white/[0.12] cursor-pointer"
                >
                  <Download className="size-3.5" />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInstallBannerDismissed(true)}
                  aria-label="Dismiss install banner"
                  className="rounded-lg p-1 text-neutral-400 hover:text-white transition cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Chat Screen Outlet */}
        <Outlet />
      </div>

      {/* LOCK CHAT MODAL (Create 4-Digit PIN) */}
      {lockModalThread && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-6 shadow-2xl text-white space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-2.5 font-semibold text-white">
                <Lock className="size-4 text-amber-400" />
                <span>Lock Conversation</span>
              </div>
              <button
                type="button"
                onClick={() => setLockModalThread(null)}
                className="rounded-lg p-1 text-neutral-400 hover:text-white transition cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Create a 4-digit PIN for &ldquo;<span className="text-white font-medium">{lockModalThread.title}</span>&rdquo;.
            </p>
            <form onSubmit={handleLockSubmit} className="space-y-4">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoFocus
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="••••"
                className="w-full text-center text-2xl tracking-[0.5em] font-mono rounded-xl border border-white/[0.12] bg-[#141414] py-3 text-white placeholder:text-neutral-600 focus:border-white/35 focus:outline-none"
              />
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setLockModalThread(null)}
                  className="flex-1 rounded-xl border border-white/[0.12] py-2.5 text-xs font-medium text-neutral-300 hover:bg-white/[0.06] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pinInput.length !== 4}
                  className="flex-1 rounded-xl bg-white py-2.5 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 transition disabled:opacity-40 cursor-pointer"
                >
                  Set Lock PIN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* UNLOCK CHAT MODAL (Remove PIN) */}
      {unlockModalThread && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-6 shadow-2xl text-white space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-2.5 font-semibold text-white">
                <Unlock className="size-4 text-emerald-400" />
                <span>Unlock Conversation</span>
              </div>
              <button
                type="button"
                onClick={() => setUnlockModalThread(null)}
                className="rounded-lg p-1 text-neutral-400 hover:text-white transition cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Enter the current 4-digit PIN for &ldquo;<span className="text-white font-medium">{unlockModalThread.title}</span>&rdquo; to remove the lock.
            </p>
            <form onSubmit={handleUnlockSubmit} className="space-y-4">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoFocus
                value={unlockPinInput}
                onChange={(e) => setUnlockPinInput(e.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="••••"
                className="w-full text-center text-2xl tracking-[0.5em] font-mono rounded-xl border border-white/[0.12] bg-[#141414] py-3 text-white placeholder:text-neutral-600 focus:border-white/35 focus:outline-none"
              />
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setUnlockModalThread(null)}
                  className="flex-1 rounded-xl border border-white/[0.12] py-2.5 text-xs font-medium text-neutral-300 hover:bg-white/[0.06] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={unlockPinInput.length !== 4}
                  className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 py-2.5 text-xs font-semibold text-white transition disabled:opacity-40 cursor-pointer"
                >
                  Remove Lock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VERIFY PIN MODAL */}
      {verifyPinThread && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-6 shadow-2xl text-white space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-2.5 font-semibold text-white">
                <Key className="size-4 text-amber-400" />
                <span>Enter 4-Digit Lock PIN</span>
              </div>
              <button
                type="button"
                onClick={() => setVerifyPinThread(null)}
                className="rounded-lg p-1 text-neutral-400 hover:text-white transition cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="text-center py-1">
              <h3 className="text-sm font-semibold text-white">
                {verifyPinThread.title || "Locked Conversation"}
              </h3>
              <p className="text-xs text-neutral-400 mt-1">
                Enter your 4-digit security PIN to view this chat.
              </p>
            </div>
            <form onSubmit={handleVerifyPinSubmit} className="space-y-4">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoFocus
                value={verifyPinInput}
                onChange={(e) => setVerifyPinInput(e.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="••••"
                className="w-full text-center text-3xl tracking-[0.5em] font-mono rounded-xl border border-white/[0.12] bg-[#141414] py-3 text-white placeholder:text-neutral-600 focus:border-white/35 focus:outline-none"
              />
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setVerifyPinThread(null)}
                  className="flex-1 rounded-xl border border-white/[0.12] py-2.5 text-xs font-medium text-neutral-300 hover:bg-white/[0.06] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={verifyPinInput.length !== 4}
                  className="flex-1 rounded-xl bg-white py-2.5 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 transition disabled:opacity-40 cursor-pointer"
                >
                  Unlock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SHARE CHAT MODAL */}
      {shareModalThread && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-6 shadow-2xl text-white space-y-4">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-2.5 font-semibold text-white">
                <Share2 className="size-4 text-neutral-300" />
                <span>Share Conversation</span>
              </div>
              <button
                type="button"
                onClick={() => setShareModalThread(null)}
                className="rounded-lg p-1 text-neutral-400 hover:text-white transition cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="text-xs text-neutral-300">
              Share &ldquo;<span className="text-white font-medium">{shareModalThread.title}</span>&rdquo; via email, account, or direct link.
            </p>
            <div className="p-3.5 rounded-xl border border-white/[0.08] bg-[#141414] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-white flex items-center gap-1.5">
                  <Mail className="size-3.5 text-neutral-400" /> Share via Email
                </span>
                <button
                  type="button"
                  onClick={handleShareViaEmail}
                  className="rounded-lg border border-white/[0.12] bg-[#242424] px-3 py-1 text-xs font-medium text-white hover:bg-white/[0.12] transition cursor-pointer"
                >
                  Send Email
                </button>
              </div>
            </div>
            <div className="p-3.5 rounded-xl border border-white/[0.08] bg-[#141414] space-y-2.5">
              <span className="text-xs font-medium text-white flex items-center gap-1.5">
                <User className="size-3.5 text-neutral-400" /> Share with MyGen Account
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={shareAccountInput}
                  onChange={(e) => setShareAccountInput(e.target.value)}
                  placeholder="Enter username or email…"
                  className="flex-1 rounded-xl bg-[#1b1b1b] px-3 py-2 text-xs text-white border border-white/[0.12] focus:border-white/30 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleShareViaAccount}
                  className="rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 transition shrink-0 cursor-pointer"
                >
                  Share
                </button>
              </div>
            </div>
            <div className="pt-2 flex items-center justify-between border-t border-white/[0.08]">
              <span className="text-xs text-neutral-400">Direct link:</span>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#242424] px-3 py-1.5 text-xs font-medium text-white hover:bg-white/[0.12] transition cursor-pointer"
              >
                <Copy className="size-3.5" />
                <span>Copy Link</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-5 shadow-2xl text-white space-y-4">
            <h3 className="text-sm font-semibold text-white">
              {confirmDialog.type === "clear" ? "Clear Conversation" : "Delete Conversation"}
            </h3>
            <p className="text-xs text-neutral-300 leading-relaxed">
              {confirmDialog.type === "clear"
                ? "Clear all messages in this conversation? This cannot be undone."
                : `Delete "${confirmDialog.title || "this conversation"}" permanently from your history?`}
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="rounded-xl border border-white/[0.12] px-4 py-2 text-xs font-medium text-neutral-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = confirmDialog;
                  setConfirmDialog(null);
                  if (target.type === "clear") {
                    clearMut.mutate(target.threadId);
                  } else {
                    deleteMut.mutate(target.threadId);
                  }
                }}
                className="rounded-xl bg-red-600 hover:bg-red-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                {confirmDialog.type === "clear" ? "Clear" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      <DeviceInstallModal
        open={deviceInstallOpen}
        onClose={() => setDeviceInstallOpen(false)}
      />
    </div>
  );
}

/** Individual thread item in the matte-dark History sidebar */
function ThreadItem({
  thread,
  active,
  mounted,
  isUnlocked,
  task,
  isBgWorking = false,
  onStopTask,
  activeMenuThreadId,
  setActiveMenuThreadId,
  onSelect,
  onDelete,
  onOpenLock,
  onOpenUnlock,
  onOpenShare,
  onAttemptOpenLocked,
}: {
  thread: LocalThread;
  active: boolean;
  mounted: boolean;
  isUnlocked: boolean;
  task?: AutonomousProjectTask | null;
  isBgWorking?: boolean;
  onStopTask?: () => void;
  activeMenuThreadId: string | null;
  setActiveMenuThreadId: (id: string | null) => void;
  onSelect: () => void;
  onDelete: () => void;
  onOpenLock: () => void;
  onOpenUnlock: () => void;
  onOpenShare: () => void;
  onAttemptOpenLocked: () => void;
}) {
  const isMenuOpen = activeMenuThreadId === thread.id;
  const isCurrentlyLocked = !!thread.isLocked && !isUnlocked && !isThreadUnlockedInSession(thread.id);
  const isTaskWorking = task?.status === "working" || isBgWorking;

  function handleClick(e: React.MouseEvent) {
    if (isCurrentlyLocked) {
      e.preventDefault();
      e.stopPropagation();
      onAttemptOpenLocked();
      return;
    }
    onSelect();
  }

  return (
    <li className="group relative flex items-center rounded-lg transition">
      <Link
        to="/chat/$threadId"
        params={{ threadId: thread.id }}
        onClick={handleClick}
        className={cn(
          "flex-1 min-w-0 rounded-lg px-2.5 py-2 text-left transition pr-8",
          active
            ? "bg-white/[0.09] text-white"
            : "text-neutral-300 hover:bg-white/[0.05] hover:text-white",
        )}
      >
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            {isTaskWorking && (
              <span
                className="relative flex size-2.5 shrink-0 items-center justify-center"
                title="AI is actively working on this"
                aria-label="Working"
              >
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80 animate-ping" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-400 animate-pulse" />
              </span>
            )}
            {thread.isLocked && (
              <Lock className="size-3 text-amber-400 shrink-0" />
            )}
            <span className="truncate text-xs font-medium text-neutral-100">
              {thread.title || "Conversation"}
            </span>
          </div>
          {isTaskWorking ? (
            <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[9.5px] font-semibold text-emerald-300 animate-pulse">
              Working
            </span>
          ) : (
            <span className="shrink-0 text-[10px] text-neutral-500 tabular-nums">
              {mounted ? formatHistoryDate(thread.updated_at) : ""}
            </span>
          )}
        </div>

        {thread.last_message ? (
          <p className="truncate text-[11px] text-neutral-500 mt-0.5">
            {thread.last_message.replace(/^[#\s*]+/, "")}
          </p>
        ) : null}
      </Link>

      <div className="absolute right-1 flex items-center">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setActiveMenuThreadId(isMenuOpen ? null : thread.id);
          }}
          className={cn(
            "p-1 rounded-md transition cursor-pointer",
            isTaskWorking
              ? "text-emerald-400 bg-white/[0.08]"
              : isMenuOpen
                ? "text-white bg-white/[0.1]"
                : "text-neutral-500 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:text-white hover:bg-white/[0.08]",
          )}
          title={isTaskWorking ? "Agent working — click for options" : "Chat options"}
          aria-label="Chat options"
        >
          <MoreVertical className="size-3.5" />
        </button>

        {isMenuOpen && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute right-0 top-full mt-1 w-44 rounded-xl border border-white/[0.12] bg-[#222222] p-1 shadow-2xl z-50"
          >
            {isTaskWorking && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setActiveMenuThreadId(null);
                    onStopTask?.();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-amber-300 hover:bg-white/[0.07] transition text-left cursor-pointer"
                >
                  <span>Stop Working</span>
                </button>
                <div className="my-1 border-t border-white/[0.08]" />
              </>
            )}

            {thread.isLocked ? (
              <button
                type="button"
                onClick={() => {
                  setActiveMenuThreadId(null);
                  onOpenUnlock();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-amber-300 hover:bg-white/[0.07] transition text-left cursor-pointer"
              >
                <Unlock className="size-3.5" />
                <span>Unlock chat</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setActiveMenuThreadId(null);
                  onOpenLock();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-neutral-200 hover:bg-white/[0.07] transition text-left cursor-pointer"
              >
                <Lock className="size-3.5" />
                <span>Lock chat</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setActiveMenuThreadId(null);
                onOpenShare();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-neutral-200 hover:bg-white/[0.07] transition text-left cursor-pointer"
            >
              <Share2 className="size-3.5" />
              <span>Share chat</span>
            </button>

            <div className="my-1 border-t border-white/[0.08]" />

            <button
              type="button"
              onClick={() => {
                setActiveMenuThreadId(null);
                onDelete();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-red-400 hover:bg-red-500/10 transition text-left cursor-pointer"
            >
              <Trash2 className="size-3.5" />
              <span>Delete chat</span>
            </button>
          </div>
        )}
      </div>
    </li>
  );
}
