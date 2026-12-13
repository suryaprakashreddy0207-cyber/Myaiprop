import { o as __toESM } from "../_runtime.mjs";
import { B as getStandaloneAppOrigin, D as DeviceInstallModal, H as usePWAInstall, L as cn, z as useServerFn } from "./router-B7OpMlde.mjs";
import { b as signOut, f as onAuthStateChanged } from "../_libs/firebase__auth.mjs";
import { g as supabase, n as auth } from "./client-B7V_UhXt.mjs";
import { r as withBasePath } from "./ssr.mjs";
import { C as saveLocalMessages, E as stopAutonomousTask, O as syncThreadToFirestore, T as setThreadUnlockedInSession, _ as listThreads, a as deleteFirestoreThread, b as lockLocalThread, c as deleteThread, d as getAllAutonomousTasks, g as isThreadUnlockedInSession, i as createThread, k as unlockLocalThread, l as formatHistoryDate, m as getLocalThreads, n as clearThread, o as deleteLocalThread, t as clearFirestoreThreadMessages, w as saveLocalThreads, y as loadFirestoreThreads } from "./autonomous-task-store-Kx0-9lnS.mjs";
import { r as getActiveUserSession, t as clearActiveUserSession } from "./user-session-CZdEoAIG.mjs";
import { n as disconnectGoogleWorkspace } from "./google-auth-BrUZ46H_.mjs";
import { a as require_jsx_runtime, i as useQueryClient, n as useQuery, o as require_react, t as useMutation } from "../_libs/react+tanstack__react-query.mjs";
import { S as useNavigate, b as Link, g as Outlet, p as useRouterState } from "../_libs/@tanstack/react-router+[...].mjs";
import "../_libs/firebase.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { $ as Presentation, At as LockOpen, C as Telescope, Dt as LogOut, Et as Mail, Kn as Blocks, Nn as ChevronDown, Ot as LogIn, R as Share2, Rt as Key, St as MessageSquarePlus, U as Search, Yt as Folder, Zt as FolderPlus, _n as Cpu, c as User, dn as Download, ft as PanelLeft, g as Trash2, j as Smartphone, k as Sparkles, kt as Lock, n as X, nt as Plus, un as EllipsisVertical, vn as Copy, xt as MessageSquare } from "../_libs/lucide-react.mjs";
// node_modules/.nitro/vite/services/ssr/assets/chat-C0bwoUFj.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ChatLayout() {
	const [drawerOpen, setDrawerOpen] = (0, import_react.useState)(false);
	const [desktopSidebarOpen, setDesktopSidebarOpen] = (0, import_react.useState)(true);
	const [searchOpen, setSearchOpen] = (0, import_react.useState)(false);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [menuOpen, setMenuOpen] = (0, import_react.useState)(false);
	const [modelPickerOpen, setModelPickerOpen] = (0, import_react.useState)(false);
	const [selectedChatModel, setSelectedChatModel] = (0, import_react.useState)(() => {
		if (typeof window === "undefined") return "My AI Pro · Hydrogen";
		return localStorage.getItem("myaipro_chat_model_label") || "My AI Pro · Hydrogen";
	});
	const menuRef = (0, import_react.useRef)(null);
	const searchInputRef = (0, import_react.useRef)(null);
	const navigate = useNavigate();
	const qc = useQueryClient();
	const location = useRouterState({ select: (s) => s.location.pathname });
	const activeThreadId = (0, import_react.useMemo)(() => {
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
				return await listFn() || [];
			} catch {
				return [];
			}
		},
		retry: false
	});
	const [localThreadsState, setLocalThreadsState] = (0, import_react.useState)([]);
	const [firestoreThreadsState, setFirestoreThreadsState] = (0, import_react.useState)([]);
	const [activeUser, setActiveUser] = (0, import_react.useState)(null);
	const [mounted, setMounted] = (0, import_react.useState)(false);
	const [activeMenuThreadId, setActiveMenuThreadId] = (0, import_react.useState)(null);
	const [lockModalThread, setLockModalThread] = (0, import_react.useState)(null);
	const [pinInput, setPinInput] = (0, import_react.useState)("");
	const [unlockModalThread, setUnlockModalThread] = (0, import_react.useState)(null);
	const [unlockPinInput, setUnlockPinInput] = (0, import_react.useState)("");
	const [verifyPinThread, setVerifyPinThread] = (0, import_react.useState)(null);
	const [verifyPinInput, setVerifyPinInput] = (0, import_react.useState)("");
	const [shareModalThread, setShareModalThread] = (0, import_react.useState)(null);
	const [shareAccountInput, setShareAccountInput] = (0, import_react.useState)("");
	const [confirmDialog, setConfirmDialog] = (0, import_react.useState)(null);
	const [sessionUnlocked, setSessionUnlocked] = (0, import_react.useState)({});
	const [autonomousTasks, setAutonomousTasks] = (0, import_react.useState)({});
	const [deviceInstallOpen, setDeviceInstallOpen] = (0, import_react.useState)(false);
	const [showInstallBanner, setShowInstallBanner] = (0, import_react.useState)(false);
	const [installBannerDismissed, setInstallBannerDismissed] = (0, import_react.useState)(false);
	const [installingFromBanner, setInstallingFromBanner] = (0, import_react.useState)(false);
	const { isInstalled, isInstallable, isInIframe, promptNativeInstall, downloadApp } = usePWAInstall();
	(0, import_react.useEffect)(() => {
		if (typeof window !== "undefined") {
			if (new URLSearchParams(window.location.search).get("install") === "1") setShowInstallBanner(true);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		setAutonomousTasks(getAllAutonomousTasks());
		function handleTaskUpdate() {
			setAutonomousTasks(getAllAutonomousTasks());
		}
		window.addEventListener("myaipro_autonomous_task_updated", handleTaskUpdate);
		const interval = setInterval(() => {
			setAutonomousTasks(getAllAutonomousTasks());
		}, 4e3);
		return () => {
			window.removeEventListener("myaipro_autonomous_task_updated", handleTaskUpdate);
			clearInterval(interval);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		setMounted(true);
		if (typeof window !== "undefined") for (let i = sessionStorage.length - 1; i >= 0; i--) {
			const k = sessionStorage.key(i);
			if (k && k.startsWith("myaipro_unlocked_")) sessionStorage.removeItem(k);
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
			if (remote.length > 0) setFirestoreThreadsState(remote);
		}
		syncForUser();
		refreshFirestore();
		const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
			syncForUser();
			if (fbUser) refreshFirestore();
			else setFirestoreThreadsState([]);
		});
		window.addEventListener("myaipro_auth_changed", syncForUser);
		window.addEventListener("myaipro_threads_updated", syncForUser);
		return () => {
			unsubAuth();
			window.removeEventListener("myaipro_auth_changed", syncForUser);
			window.removeEventListener("myaipro_threads_updated", syncForUser);
			if (typeof window !== "undefined") for (let i = sessionStorage.length - 1; i >= 0; i--) {
				const k = sessionStorage.key(i);
				if (k && k.startsWith("myaipro_unlocked_")) sessionStorage.removeItem(k);
			}
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (typeof window !== "undefined" && activeThreadId) {
			for (let i = sessionStorage.length - 1; i >= 0; i--) {
				const k = sessionStorage.key(i);
				if (k && k.startsWith("myaipro_unlocked_")) {
					if (k.replace("myaipro_unlocked_", "") !== activeThreadId) sessionStorage.removeItem(k);
				}
			}
			setSessionUnlocked({});
		}
	}, [activeThreadId]);
	const allThreads = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const lt of localThreadsState) if (lt.id && lt.id !== "default") map.set(lt.id, lt);
		for (const ft of firestoreThreadsState) if (ft.id && ft.id !== "default") {
			const existing = map.get(ft.id);
			const remoteNewer = !existing || new Date(ft.updated_at).getTime() > new Date(existing.updated_at).getTime();
			map.set(ft.id, {
				...ft,
				title: existing?.title && existing.title !== "New conversation" && !remoteNewer ? existing.title : ft.title || existing?.title || "New conversation",
				last_message: remoteNewer ? ft.last_message || existing?.last_message || "" : existing?.last_message || ft.last_message || "",
				message_count: Math.max(ft.message_count || 0, existing?.message_count || 0),
				isLocked: existing?.isLocked,
				pin: existing?.pin
			});
		}
		const safeServerThreads = Array.isArray(serverThreads) ? serverThreads : [];
		for (const st of safeServerThreads) if (st.id && st.id !== "default") {
			const existing = map.get(st.id);
			if (existing || !activeUser?.isNewUser && !auth.currentUser) map.set(st.id, {
				id: st.id,
				title: existing?.title && existing.title !== "New conversation" ? existing.title : st.title || "New conversation",
				first_prompt: existing?.first_prompt || "",
				last_message: st.last_message || existing?.last_message || "",
				updated_at: st.updated_at || existing?.updated_at || (/* @__PURE__ */ new Date()).toISOString(),
				created_at: st.created_at || existing?.created_at || (/* @__PURE__ */ new Date()).toISOString(),
				message_count: existing?.message_count || 0,
				isLocked: existing?.isLocked,
				pin: existing?.pin
			});
		}
		return Array.from(map.values()).sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
	}, [
		serverThreads,
		firestoreThreadsState,
		localThreadsState,
		activeUser
	]);
	(0, import_react.useEffect)(() => {
		if (allThreads.length > 0 && firestoreThreadsState.length > 0) {
			if (JSON.stringify(getLocalThreads().map((t) => t.id)) !== JSON.stringify(allThreads.map((t) => t.id))) saveLocalThreads(allThreads);
		}
	}, [allThreads, firestoreThreadsState]);
	(0, import_react.useEffect)(() => {
		function handleClickOutside(event) {
			if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false);
		}
		if (menuOpen) document.addEventListener("mousedown", handleClickOutside);
		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, [menuOpen]);
	const createMut = {
		isPending: false,
		mutate: (customTitle) => {
			const newId = `local-${Date.now()}`;
			const nowIso = (/* @__PURE__ */ new Date()).toISOString();
			const newTh = {
				id: newId,
				title: customTitle || "New conversation",
				updated_at: nowIso,
				created_at: nowIso
			};
			const updated = [newTh, ...getLocalThreads().filter((t) => t.id !== newId)];
			setLocalThreadsState(updated);
			saveLocalThreads(updated);
			syncThreadToFirestore(newTh);
			setDrawerOpen(false);
			setMenuOpen(false);
			toast.success("New chat started");
			navigate({
				to: "/chat/$threadId",
				params: { threadId: newId }
			});
			createFn({ data: {
				id: newId,
				title: customTitle || "New conversation"
			} }).catch(() => {});
		}
	};
	const deleteMut = useMutation({
		mutationFn: async (id) => {
			await Promise.allSettled([deleteFirestoreThread(id), deleteFn({ data: { id } })]);
		},
		onSuccess: (_r, id) => {
			deleteLocalThread(id);
			setLocalThreadsState((prev) => prev.filter((t) => t.id !== id));
			setFirestoreThreadsState((prev) => prev.filter((t) => t.id !== id));
			qc.invalidateQueries({ queryKey: ["threads"] });
			toast.success("Conversation deleted");
			if (activeThreadId === id) navigate({
				to: "/chat/$threadId",
				params: { threadId: "default" }
			});
		},
		onError: (_e, id) => {
			deleteLocalThread(id);
			setLocalThreadsState((prev) => prev.filter((t) => t.id !== id));
			setFirestoreThreadsState((prev) => prev.filter((t) => t.id !== id));
			if (activeThreadId === id) navigate({
				to: "/chat/$threadId",
				params: { threadId: "default" }
			});
		}
	});
	const clearMut = useMutation({
		mutationFn: async (id) => {
			saveLocalMessages(id, []);
			await Promise.allSettled([clearFirestoreThreadMessages(id), clearFn({ data: { id } })]);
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
		}
	});
	const groupedThreads = (0, import_react.useMemo)(() => {
		const filtered = allThreads.filter((t) => {
			if (!searchQuery.trim()) return true;
			const q = searchQuery.toLowerCase();
			return t.title.toLowerCase().includes(q) || t.last_message && t.last_message.toLowerCase().includes(q);
		});
		const now = /* @__PURE__ */ new Date();
		const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
		const yesterday = today - 864e5;
		const sevenDaysAgo = today - 6048e5;
		const groups = {
			today: [],
			yesterday: [],
			pastWeek: [],
			older: []
		};
		for (const t of filtered) {
			const time = new Date(t.updated_at).getTime();
			if (time >= today) groups.today.push(t);
			else if (time >= yesterday) groups.yesterday.push(t);
			else if (time >= sevenDaysAgo) groups.pastWeek.push(t);
			else groups.older.push(t);
		}
		return groups;
	}, [allThreads, searchQuery]);
	async function handleSignOut() {
		try {
			await qc.cancelQueries();
			qc.clear();
		} catch {}
		clearActiveUserSession();
		if (typeof window !== "undefined") localStorage.setItem("myaipro_user_logged_out", "true");
		disconnectGoogleWorkspace();
		try {
			await signOut(auth);
		} catch {}
		try {
			await supabase.auth.signOut();
		} catch {}
		toast.success("Signed out of your account");
		if (typeof window !== "undefined") window.location.href = withBasePath("/auth");
		else navigate({
			to: "/auth",
			replace: true
		});
	}
	function handleShareCurrent() {
		const nowIso = (/* @__PURE__ */ new Date()).toISOString();
		const thread = allThreads.find((t) => t.id === activeThreadId) || {
			id: activeThreadId,
			title: "Current Conversation",
			created_at: nowIso,
			updated_at: nowIso
		};
		setShareModalThread(thread);
		setMenuOpen(false);
	}
	function handleLockSubmit(e) {
		if (e) e.preventDefault();
		if (!lockModalThread) return;
		if (!/^\d{4}$/.test(pinInput)) {
			toast.error("Please enter a valid 4-digit numeric PIN");
			return;
		}
		lockLocalThread(lockModalThread.id, pinInput);
		setLocalThreadsState((prev) => prev.map((t) => t.id === lockModalThread.id ? {
			...t,
			isLocked: true,
			pin: pinInput
		} : t));
		toast.success("Chat locked with 4-digit PIN");
		setLockModalThread(null);
		setPinInput("");
	}
	function handleUnlockSubmit(e) {
		if (e) e.preventDefault();
		if (!unlockModalThread) return;
		if (unlockModalThread.pin && unlockPinInput !== unlockModalThread.pin) {
			toast.error("Incorrect PIN. Please enter the correct 4-digit PIN to unlock.");
			return;
		}
		unlockLocalThread(unlockModalThread.id);
		setLocalThreadsState((prev) => prev.map((t) => t.id === unlockModalThread.id ? {
			...t,
			isLocked: false,
			pin: void 0
		} : t));
		toast.success("Chat lock removed");
		setUnlockModalThread(null);
		setUnlockPinInput("");
	}
	function handleVerifyPinSubmit(e) {
		if (e) e.preventDefault();
		if (!verifyPinThread) return;
		if (verifyPinThread.pin && verifyPinInput !== verifyPinThread.pin) {
			toast.error("Incorrect PIN. Please try again.");
			return;
		}
		setThreadUnlockedInSession(verifyPinThread.id);
		setSessionUnlocked((prev) => ({
			...prev,
			[verifyPinThread.id]: true
		}));
		toast.success("Chat unlocked");
		const targetId = verifyPinThread.id;
		setVerifyPinThread(null);
		setVerifyPinInput("");
		setDrawerOpen(false);
		navigate({
			to: "/chat/$threadId",
			params: { threadId: targetId }
		});
	}
	function handleShareViaEmail() {
		if (!shareModalThread) return;
		const shareUrl = `${typeof window !== "undefined" ? getStandaloneAppOrigin() : ""}${withBasePath(`/chat/${shareModalThread.id}`)}`;
		const subject = encodeURIComponent(`Shared Chat: ${shareModalThread.title || "My AI Pro Conversation"}`);
		const body = encodeURIComponent(`Check out this conversation from My AI Pro:\n\nTitle: ${shareModalThread.title}\n\nLink: ${shareUrl}`);
		window.location.href = `mailto:?subject=${subject}&body=${body}`;
		toast.success("Opening email client to share");
		setShareModalThread(null);
	}
	function handleShareViaAccount() {
		if (!shareModalThread) return;
		if (!shareAccountInput.trim()) {
			toast.error("Please enter a friend's email or My AI Pro account username");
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
	(0, import_react.useEffect)(() => {
		function onKeyDown(e) {
			if (!(e.metaKey || e.ctrlKey)) return;
			const key = e.key.toLowerCase();
			if (key === "k") {
				e.preventDefault();
				setDesktopSidebarOpen(true);
				setSearchOpen(true);
				setTimeout(() => searchInputRef.current?.focus(), 60);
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
	}, []);
	const currentThread = allThreads.find((t) => t.id === activeThreadId);
	const sidebarBody = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-full flex-col bg-[#1b1b1b] text-neutral-200",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between px-4 py-3.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/chat/$threadId",
					params: { threadId: "default" },
					onClick: () => setDrawerOpen(false),
					className: "flex items-center gap-2.5 min-w-0 hover:opacity-90 transition",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#141414] shadow-xs",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4 fill-[#141414]" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[15px] font-semibold tracking-tight text-white truncate",
						children: "My AI Pro"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setDrawerOpen(false),
					className: "md:hidden p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/[0.08] transition cursor-pointer",
					"aria-label": "Close sidebar",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-2.5 pb-2 space-y-0.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => createMut.mutate(),
						disabled: createMut.isPending,
						className: "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[13px] font-medium text-neutral-200 hover:bg-white/[0.06] hover:text-white transition cursor-pointer disabled:opacity-60",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquarePlus, { className: "size-4 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New Chat" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden md:inline text-[11px] font-mono text-neutral-500",
							children: "⌘ N"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/projects/new",
						onClick: () => setDrawerOpen(false),
						className: "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[13px] font-medium text-neutral-300 hover:bg-white/[0.06] hover:text-white transition",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, { className: "size-4 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New Projects" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden md:inline text-[11px] font-mono text-neutral-500",
							children: "⌘ P"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setSearchOpen((v) => !v);
							setTimeout(() => searchInputRef.current?.focus(), 60);
						},
						className: cn("flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[13px] font-medium transition cursor-pointer", searchOpen || searchQuery ? "bg-white/[0.07] text-white" : "text-neutral-300 hover:bg-white/[0.06] hover:text-white"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-4 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Search" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden md:inline text-[11px] font-mono text-neutral-500",
							children: "⌘ K"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/build",
						onClick: () => setDrawerOpen(false),
						className: "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-neutral-300 hover:bg-white/[0.06] hover:text-white transition",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Blocks, { className: "size-4 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "No-Code Platform" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/research",
						onClick: () => setDrawerOpen(false),
						className: "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-neutral-300 hover:bg-white/[0.06] hover:text-white transition",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Telescope, { className: "size-4 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Deep Research" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/presentations",
						onClick: () => setDrawerOpen(false),
						className: "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-neutral-300 hover:bg-white/[0.06] hover:text-white transition",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Presentation, { className: "size-4 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Presentations" })]
					})
				]
			}),
			(searchOpen || searchQuery.trim().length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-3 pb-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative flex items-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-2.5 size-3.5 text-neutral-500 pointer-events-none" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							ref: searchInputRef,
							type: "text",
							value: searchQuery,
							onChange: (e) => setSearchQuery(e.target.value),
							placeholder: "Search chats…",
							className: "w-full rounded-lg bg-[#242424] py-1.5 pl-8 pr-7 text-xs text-white placeholder:text-neutral-500 border border-white/[0.08] focus:border-white/25 focus:outline-none transition"
						}),
						searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSearchQuery(""),
							className: "absolute right-2 text-neutral-400 hover:text-white p-0.5 cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3" })
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-3 border-t border-white/[0.07]" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				className: "flex-1 overflow-y-auto px-2 py-2.5 space-y-4",
				children: [
					allThreads.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-10 px-3 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "size-6 mx-auto text-neutral-600 mb-2" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-medium text-neutral-400",
								children: "No saved chats yet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-neutral-500 mt-0.5",
								children: "Start asking a question to create one."
							})
						]
					}) : null,
					groupedThreads.today.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "px-2.5 pb-1 text-[11px] font-medium text-neutral-500",
						children: "Today"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-0.5",
						children: groupedThreads.today.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThreadItem, {
							thread: t,
							mounted,
							active: location.includes(t.id),
							isUnlocked: !!sessionUnlocked[t.id] || isThreadUnlockedInSession(t.id),
							task: autonomousTasks[t.id],
							onStopTask: () => {
								stopAutonomousTask(t.id);
								setAutonomousTasks(getAllAutonomousTasks());
								toast.info("Stopped background agent for this project");
							},
							activeMenuThreadId,
							setActiveMenuThreadId,
							onSelect: () => setDrawerOpen(false),
							onDelete: () => setConfirmDialog({
								type: "delete",
								threadId: t.id,
								title: t.title || "this conversation"
							}),
							onOpenLock: () => {
								setLockModalThread(t);
								setPinInput("");
							},
							onOpenUnlock: () => {
								setUnlockModalThread(t);
								setUnlockPinInput("");
							},
							onOpenShare: () => {
								setShareModalThread(t);
								setShareAccountInput("");
							},
							onAttemptOpenLocked: () => {
								setVerifyPinThread(t);
								setVerifyPinInput("");
							}
						}, t.id))
					})] }),
					groupedThreads.yesterday.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "px-2.5 pb-1 text-[11px] font-medium text-neutral-500",
						children: "Yesterday"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-0.5",
						children: groupedThreads.yesterday.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThreadItem, {
							thread: t,
							mounted,
							active: location.includes(t.id),
							isUnlocked: !!sessionUnlocked[t.id] || isThreadUnlockedInSession(t.id),
							task: autonomousTasks[t.id],
							onStopTask: () => {
								stopAutonomousTask(t.id);
								setAutonomousTasks(getAllAutonomousTasks());
								toast.info("Stopped background agent for this project");
							},
							activeMenuThreadId,
							setActiveMenuThreadId,
							onSelect: () => setDrawerOpen(false),
							onDelete: () => setConfirmDialog({
								type: "delete",
								threadId: t.id,
								title: t.title || "this conversation"
							}),
							onOpenLock: () => {
								setLockModalThread(t);
								setPinInput("");
							},
							onOpenUnlock: () => {
								setUnlockModalThread(t);
								setUnlockPinInput("");
							},
							onOpenShare: () => {
								setShareModalThread(t);
								setShareAccountInput("");
							},
							onAttemptOpenLocked: () => {
								setVerifyPinThread(t);
								setVerifyPinInput("");
							}
						}, t.id))
					})] }),
					groupedThreads.pastWeek.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "px-2.5 pb-1 text-[11px] font-medium text-neutral-500",
						children: "Previous 7 Days"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-0.5",
						children: groupedThreads.pastWeek.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThreadItem, {
							thread: t,
							mounted,
							active: location.includes(t.id),
							isUnlocked: !!sessionUnlocked[t.id] || isThreadUnlockedInSession(t.id),
							task: autonomousTasks[t.id],
							onStopTask: () => {
								stopAutonomousTask(t.id);
								setAutonomousTasks(getAllAutonomousTasks());
								toast.info("Stopped background agent for this project");
							},
							activeMenuThreadId,
							setActiveMenuThreadId,
							onSelect: () => setDrawerOpen(false),
							onDelete: () => setConfirmDialog({
								type: "delete",
								threadId: t.id,
								title: t.title || "this conversation"
							}),
							onOpenLock: () => {
								setLockModalThread(t);
								setPinInput("");
							},
							onOpenUnlock: () => {
								setUnlockModalThread(t);
								setUnlockPinInput("");
							},
							onOpenShare: () => {
								setShareModalThread(t);
								setShareAccountInput("");
							},
							onAttemptOpenLocked: () => {
								setVerifyPinThread(t);
								setVerifyPinInput("");
							}
						}, t.id))
					})] }),
					groupedThreads.older.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "px-2.5 pb-1 text-[11px] font-medium text-neutral-500",
						children: "Older"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-0.5",
						children: groupedThreads.older.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThreadItem, {
							thread: t,
							mounted,
							active: location.includes(t.id),
							isUnlocked: !!sessionUnlocked[t.id] || isThreadUnlockedInSession(t.id),
							task: autonomousTasks[t.id],
							onStopTask: () => {
								stopAutonomousTask(t.id);
								setAutonomousTasks(getAllAutonomousTasks());
								toast.info("Stopped background agent for this project");
							},
							activeMenuThreadId,
							setActiveMenuThreadId,
							onSelect: () => setDrawerOpen(false),
							onDelete: () => setConfirmDialog({
								type: "delete",
								threadId: t.id,
								title: t.title || "this conversation"
							}),
							onOpenLock: () => {
								setLockModalThread(t);
								setPinInput("");
							},
							onOpenUnlock: () => {
								setUnlockModalThread(t);
								setUnlockPinInput("");
							},
							onOpenShare: () => {
								setShareModalThread(t);
								setShareAccountInput("");
							},
							onAttemptOpenLocked: () => {
								setVerifyPinThread(t);
								setVerifyPinInput("");
							}
						}, t.id))
					})] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-t border-white/[0.07] p-2.5",
				children: activeUser ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex size-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs font-semibold text-white",
							children: activeUser.displayName ? activeUser.displayName.charAt(0).toUpperCase() : activeUser.email.charAt(0).toUpperCase()
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "truncate text-xs font-medium text-neutral-100",
								children: activeUser.displayName || activeUser.email.split("@")[0]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "truncate text-[11px] text-neutral-500",
								children: activeUser.email
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setDrawerOpen(false);
								handleSignOut();
							},
							title: "Log out",
							"aria-label": "Log out",
							className: "flex size-7 shrink-0 items-center justify-center rounded-md text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-3.5" })
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/auth",
					onClick: () => setDrawerOpen(false),
					className: "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-neutral-200 hover:bg-white/[0.06] hover:text-white transition",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "size-4 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sign in to sync chats" })]
				})
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-[100dvh] w-full overflow-hidden bg-[#141414] font-sans text-neutral-100",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
				className: cn("hidden md:flex shrink-0 flex-col border-r border-white/[0.08] bg-[#1b1b1b] transition-[width] duration-200 overflow-hidden", desktopSidebarOpen ? "w-[248px]" : "w-0 border-r-0"),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-full w-[248px]",
					children: sidebarBody
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				onClick: () => setDrawerOpen(false),
				className: cn("md:hidden fixed inset-0 z-40 bg-black/65 backdrop-blur-xs transition-opacity duration-200", drawerOpen ? "opacity-100" : "pointer-events-none opacity-0")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
				className: cn("md:hidden fixed inset-y-0 left-0 z-50 w-[82%] max-w-[300px] border-r border-white/[0.08] bg-[#1b1b1b] shadow-2xl transition-transform duration-200 ease-out", drawerOpen ? "translate-x-0" : "-translate-x-full"),
				children: sidebarBody
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 flex-1 flex-col bg-[#141414]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "flex h-12 shrink-0 items-center justify-between border-b border-white/[0.06] bg-[#141414] px-3 sm:px-4 z-30",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 min-w-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										if (typeof window !== "undefined" && window.innerWidth < 768) setDrawerOpen((v) => !v);
										else setDesktopSidebarOpen((v) => !v);
									},
									className: "flex size-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer shrink-0",
									"aria-label": "Toggle sidebar",
									title: "Toggle sidebar",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelLeft, { className: "size-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setModelPickerOpen((v) => !v),
										className: "inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#1b1b1b] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-[#232323] transition cursor-pointer whitespace-nowrap",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cpu, { className: "size-3.5 text-neutral-400 shrink-0" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "max-w-[165px] sm:max-w-[220px] truncate",
												children: selectedChatModel
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "size-3 text-neutral-500 shrink-0" })
										]
									}), modelPickerOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "fixed inset-0 z-20",
										onClick: () => setModelPickerOpen(false)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "absolute left-0 top-full mt-1.5 w-60 rounded-xl border border-white/[0.12] bg-[#1f1f1f] p-1 shadow-2xl z-30",
										children: [
											{
												label: "My AI Pro · Hydrogen",
												desc: "Fast reasoning, full-stack code & vision"
											},
											{
												label: "My AI Pro · Deep Code",
												desc: "Multi-file engineering & longer runs"
											},
											{
												label: "My AI Pro · Research",
												desc: "Detailed technical synthesis"
											}
										].map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												setSelectedChatModel(opt.label);
												try {
													localStorage.setItem("myaipro_chat_model_label", opt.label);
												} catch {}
												setModelPickerOpen(false);
											},
											className: cn("flex w-full flex-col rounded-lg px-2.5 py-2 text-left transition cursor-pointer", selectedChatModel === opt.label ? "bg-white/[0.1] text-white" : "text-neutral-300 hover:bg-white/[0.06] hover:text-white"),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-medium",
												children: opt.label
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] text-neutral-500",
												children: opt.desc
											})]
										}, opt.label))
									})] })]
								}),
								currentThread && currentThread.title && currentThread.title !== "New conversation" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "hidden lg:inline-flex items-center gap-1.5 max-w-[220px] truncate text-xs text-neutral-400 border-l border-white/[0.1] pl-2.5",
									children: [currentThread.isLocked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "size-3 text-amber-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: currentThread.title
									})]
								}) : null
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => createMut.mutate(),
								disabled: createMut.isPending,
								className: "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-neutral-300 hover:bg-white/[0.08] hover:text-white transition cursor-pointer disabled:opacity-60 whitespace-nowrap",
								title: "Start new chat",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden sm:inline",
									children: "New chat"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								ref: menuRef,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setMenuOpen((v) => !v),
									className: cn("flex size-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/[0.08] hover:text-white transition cursor-pointer", menuOpen && "bg-white/[0.1] text-white"),
									"aria-label": "More options",
									title: "More options",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EllipsisVertical, { className: "size-4" })
								}), menuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "absolute right-0 top-full mt-1.5 w-56 rounded-xl border border-white/[0.12] bg-[#1f1f1f] p-1 shadow-2xl z-50",
									children: [
										activeUser ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "px-3 py-2 text-xs border-b border-white/[0.08] mb-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-medium text-white truncate",
												children: activeUser.displayName || "My AI User"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[11px] text-neutral-500 truncate",
												children: activeUser.email
											})]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
											to: "/auth",
											onClick: () => setMenuOpen(false),
											className: "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-neutral-200 hover:bg-white/[0.07] transition",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "size-3.5 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sign in / Register" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "my-1 border-t border-white/[0.08]" })] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												setMenuOpen(false);
												navigate({ to: "/build" });
											},
											className: "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-neutral-200 hover:bg-white/[0.07] transition text-left cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Blocks, { className: "size-3.5 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "No-Code Platform" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												setMenuOpen(false);
												navigate({ to: "/research" });
											},
											className: "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-neutral-200 hover:bg-white/[0.07] transition text-left cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Telescope, { className: "size-3.5 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Deep Research" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												setMenuOpen(false);
												navigate({ to: "/presentations" });
											},
											className: "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-neutral-200 hover:bg-white/[0.07] transition text-left cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Presentation, { className: "size-3.5 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Presentations" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												setMenuOpen(false);
												navigate({ to: "/projects" });
											},
											className: "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-neutral-200 hover:bg-white/[0.07] transition text-left cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, { className: "size-3.5 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Projects" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handleShareCurrent,
											className: "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-neutral-200 hover:bg-white/[0.07] transition text-left cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "size-3.5 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Share conversation" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "my-1 border-t border-white/[0.08]" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												setMenuOpen(false);
												setConfirmDialog({
													type: "clear",
													threadId: activeThreadId
												});
											},
											className: "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-neutral-300 hover:bg-white/[0.07] transition text-left cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5 text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Clear messages" })]
										}),
										activeThreadId && activeThreadId !== "default" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												setMenuOpen(false);
												setConfirmDialog({
													type: "delete",
													threadId: activeThreadId,
													title: currentThread?.title
												});
											},
											className: "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 transition text-left cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delete conversation" })]
										})
									]
								})]
							})]
						})]
					}),
					showInstallBanner && !installBannerDismissed && !isInstalled && !isInIframe && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto mt-2 w-full max-w-3xl px-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/[0.1] bg-[#1b1b1b] px-3.5 py-2.5 text-white shadow-lg",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex min-w-0 items-center gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: withBasePath("/logo.png"),
									alt: "My AI Pro",
									className: "size-8 shrink-0 rounded-lg object-cover ring-1 ring-white/15"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-xs font-semibold text-white",
										children: "Install My AI Pro on your device"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-[11px] text-neutral-400",
										children: isInstallable ? "Ready for direct device install." : "Install from your browser menu or download the portable app."
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: installingFromBanner,
										onClick: async () => {
											setInstallingFromBanner(true);
											try {
												const outcome = await promptNativeInstall();
												if (outcome === "installed") {
													toast.success("My AI Pro is installing onto your device.");
													setInstallBannerDismissed(true);
												} else if (outcome === "dismissed") toast.info("Install cancelled. You can install anytime from your browser menu.");
												else if (outcome === "ios-instructions") toast.info("In Safari, tap Share then Add to Home Screen.");
												else setDeviceInstallOpen(true);
											} finally {
												setInstallingFromBanner(false);
											}
										},
										className: "inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-neutral-950 transition hover:bg-neutral-200 cursor-pointer disabled:opacity-60",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: installingFromBanner ? "Installing…" : "Install App" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => void downloadApp(),
										className: "inline-flex items-center gap-1 rounded-lg border border-white/[0.12] bg-[#242424] px-2.5 py-1.5 text-xs font-medium text-neutral-200 transition hover:bg-white/[0.12] cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setInstallBannerDismissed(true),
										"aria-label": "Dismiss install banner",
										className: "rounded-lg p-1 text-neutral-400 hover:text-white transition cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
									})
								]
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
				]
			}),
			lockModalThread && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-6 shadow-2xl text-white space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between border-b border-white/[0.08] pb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 font-semibold text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "size-4 text-amber-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Lock Conversation" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setLockModalThread(null),
								className: "rounded-lg p-1 text-neutral-400 hover:text-white transition cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-neutral-300 leading-relaxed",
							children: [
								"Create a 4-digit PIN for “",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-white font-medium",
									children: lockModalThread.title
								}),
								"”."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleLockSubmit,
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "password",
								inputMode: "numeric",
								maxLength: 4,
								autoFocus: true,
								value: pinInput,
								onChange: (e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 4)),
								placeholder: "••••",
								className: "w-full text-center text-2xl tracking-[0.5em] font-mono rounded-xl border border-white/[0.12] bg-[#141414] py-3 text-white placeholder:text-neutral-600 focus:border-white/35 focus:outline-none"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setLockModalThread(null),
									className: "flex-1 rounded-xl border border-white/[0.12] py-2.5 text-xs font-medium text-neutral-300 hover:bg-white/[0.06] transition cursor-pointer",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: pinInput.length !== 4,
									className: "flex-1 rounded-xl bg-white py-2.5 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 transition disabled:opacity-40 cursor-pointer",
									children: "Set Lock PIN"
								})]
							})]
						})
					]
				})
			}),
			unlockModalThread && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-6 shadow-2xl text-white space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between border-b border-white/[0.08] pb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 font-semibold text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockOpen, { className: "size-4 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Unlock Conversation" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setUnlockModalThread(null),
								className: "rounded-lg p-1 text-neutral-400 hover:text-white transition cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-neutral-300 leading-relaxed",
							children: [
								"Enter the current 4-digit PIN for “",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-white font-medium",
									children: unlockModalThread.title
								}),
								"” to remove the lock."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleUnlockSubmit,
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "password",
								inputMode: "numeric",
								maxLength: 4,
								autoFocus: true,
								value: unlockPinInput,
								onChange: (e) => setUnlockPinInput(e.target.value.replace(/\D/g, "").slice(0, 4)),
								placeholder: "••••",
								className: "w-full text-center text-2xl tracking-[0.5em] font-mono rounded-xl border border-white/[0.12] bg-[#141414] py-3 text-white placeholder:text-neutral-600 focus:border-white/35 focus:outline-none"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setUnlockModalThread(null),
									className: "flex-1 rounded-xl border border-white/[0.12] py-2.5 text-xs font-medium text-neutral-300 hover:bg-white/[0.06] transition cursor-pointer",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: unlockPinInput.length !== 4,
									className: "flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 py-2.5 text-xs font-semibold text-white transition disabled:opacity-40 cursor-pointer",
									children: "Remove Lock"
								})]
							})]
						})
					]
				})
			}),
			verifyPinThread && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-6 shadow-2xl text-white space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between border-b border-white/[0.08] pb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 font-semibold text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Key, { className: "size-4 text-amber-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Enter 4-Digit Lock PIN" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setVerifyPinThread(null),
								className: "rounded-lg p-1 text-neutral-400 hover:text-white transition cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-center py-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-white",
								children: verifyPinThread.title || "Locked Conversation"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-neutral-400 mt-1",
								children: "Enter your 4-digit security PIN to view this chat."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleVerifyPinSubmit,
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "password",
								inputMode: "numeric",
								maxLength: 4,
								autoFocus: true,
								value: verifyPinInput,
								onChange: (e) => setVerifyPinInput(e.target.value.replace(/\D/g, "").slice(0, 4)),
								placeholder: "••••",
								className: "w-full text-center text-3xl tracking-[0.5em] font-mono rounded-xl border border-white/[0.12] bg-[#141414] py-3 text-white placeholder:text-neutral-600 focus:border-white/35 focus:outline-none"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setVerifyPinThread(null),
									className: "flex-1 rounded-xl border border-white/[0.12] py-2.5 text-xs font-medium text-neutral-300 hover:bg-white/[0.06] transition cursor-pointer",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: verifyPinInput.length !== 4,
									className: "flex-1 rounded-xl bg-white py-2.5 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 transition disabled:opacity-40 cursor-pointer",
									children: "Unlock"
								})]
							})]
						})
					]
				})
			}),
			shareModalThread && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-6 shadow-2xl text-white space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between border-b border-white/[0.08] pb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 font-semibold text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "size-4 text-neutral-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Share Conversation" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShareModalThread(null),
								className: "rounded-lg p-1 text-neutral-400 hover:text-white transition cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-neutral-300",
							children: [
								"Share “",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-white font-medium",
									children: shareModalThread.title
								}),
								"” via email, account, or direct link."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-3.5 rounded-xl border border-white/[0.08] bg-[#141414] space-y-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-medium text-white flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "size-3.5 text-neutral-400" }), " Share via Email"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleShareViaEmail,
									className: "rounded-lg border border-white/[0.12] bg-[#242424] px-3 py-1 text-xs font-medium text-white hover:bg-white/[0.12] transition cursor-pointer",
									children: "Send Email"
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3.5 rounded-xl border border-white/[0.08] bg-[#141414] space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs font-medium text-white flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "size-3.5 text-neutral-400" }), " Share with My AI Pro Account"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: shareAccountInput,
									onChange: (e) => setShareAccountInput(e.target.value),
									placeholder: "Enter username or email…",
									className: "flex-1 rounded-xl bg-[#1b1b1b] px-3 py-2 text-xs text-white border border-white/[0.12] focus:border-white/30 focus:outline-none"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleShareViaAccount,
									className: "rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-neutral-950 hover:bg-neutral-200 transition shrink-0 cursor-pointer",
									children: "Share"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-2 flex items-center justify-between border-t border-white/[0.08]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-neutral-400",
								children: "Direct link:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleCopyShareLink,
								className: "flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#242424] px-3 py-1.5 text-xs font-medium text-white hover:bg-white/[0.12] transition cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Copy Link" })]
							})]
						})
					]
				})
			}),
			confirmDialog && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-2xl border border-white/[0.12] bg-[#1b1b1b] p-5 shadow-2xl text-white space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-semibold text-white",
							children: confirmDialog.type === "clear" ? "Clear Conversation" : "Delete Conversation"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-neutral-300 leading-relaxed",
							children: confirmDialog.type === "clear" ? "Clear all messages in this conversation? This cannot be undone." : `Delete "${confirmDialog.title || "this conversation"}" permanently from your history?`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-end gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setConfirmDialog(null),
								className: "rounded-xl border border-white/[0.12] px-4 py-2 text-xs font-medium text-neutral-300 hover:text-white cursor-pointer",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									const target = confirmDialog;
									setConfirmDialog(null);
									if (target.type === "clear") clearMut.mutate(target.threadId);
									else deleteMut.mutate(target.threadId);
								},
								className: "rounded-xl bg-red-600 hover:bg-red-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer",
								children: confirmDialog.type === "clear" ? "Clear" : "Delete"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeviceInstallModal, {
				open: deviceInstallOpen,
				onClose: () => setDeviceInstallOpen(false)
			})
		]
	});
}
/** Individual thread item in the matte-dark History sidebar */
function ThreadItem({ thread, active, mounted, isUnlocked, task, onStopTask, activeMenuThreadId, setActiveMenuThreadId, onSelect, onDelete, onOpenLock, onOpenUnlock, onOpenShare, onAttemptOpenLocked }) {
	const isMenuOpen = activeMenuThreadId === thread.id;
	const isCurrentlyLocked = !!thread.isLocked && !isUnlocked && !isThreadUnlockedInSession(thread.id);
	const isTaskWorking = task?.status === "working";
	function handleClick(e) {
		if (isCurrentlyLocked) {
			e.preventDefault();
			e.stopPropagation();
			onAttemptOpenLocked();
			return;
		}
		onSelect();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "group relative flex items-center rounded-lg transition",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/chat/$threadId",
			params: { threadId: thread.id },
			onClick: handleClick,
			className: cn("flex-1 min-w-0 rounded-lg px-2.5 py-2 text-left transition pr-8", active ? "bg-white/[0.09] text-white" : "text-neutral-300 hover:bg-white/[0.05] hover:text-white"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 min-w-0",
					children: [thread.isLocked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "size-3 text-amber-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate text-xs font-medium text-neutral-100",
						children: thread.title || "Conversation"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "shrink-0 text-[10px] text-neutral-500 tabular-nums",
					children: mounted ? formatHistoryDate(thread.updated_at) : ""
				})]
			}), thread.last_message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "truncate text-[11px] text-neutral-500 mt-0.5",
				children: thread.last_message.replace(/^[#\s*]+/, "")
			}) : null]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "absolute right-1 flex items-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: (e) => {
					e.preventDefault();
					e.stopPropagation();
					setActiveMenuThreadId(isMenuOpen ? null : thread.id);
				},
				className: cn("p-1 rounded-md transition cursor-pointer", isTaskWorking ? "text-emerald-400 bg-white/[0.08]" : isMenuOpen ? "text-white bg-white/[0.1]" : "text-neutral-500 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 hover:text-white hover:bg-white/[0.08]"),
				title: isTaskWorking ? "Agent working — click for options" : "Chat options",
				"aria-label": "Chat options",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EllipsisVertical, { className: "size-3.5" })
			}), isMenuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				onClick: (e) => e.stopPropagation(),
				className: "absolute right-0 top-full mt-1 w-44 rounded-xl border border-white/[0.12] bg-[#222222] p-1 shadow-2xl z-50",
				children: [
					isTaskWorking && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setActiveMenuThreadId(null);
							onStopTask?.();
						},
						className: "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-amber-300 hover:bg-white/[0.07] transition text-left cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Stop Working" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "my-1 border-t border-white/[0.08]" })] }),
					thread.isLocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setActiveMenuThreadId(null);
							onOpenUnlock();
						},
						className: "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-amber-300 hover:bg-white/[0.07] transition text-left cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockOpen, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Unlock chat" })]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setActiveMenuThreadId(null);
							onOpenLock();
						},
						className: "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-neutral-200 hover:bg-white/[0.07] transition text-left cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Lock chat" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setActiveMenuThreadId(null);
							onOpenShare();
						},
						className: "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-neutral-200 hover:bg-white/[0.07] transition text-left cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Share chat" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "my-1 border-t border-white/[0.08]" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setActiveMenuThreadId(null);
							onDelete();
						},
						className: "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-red-400 hover:bg-red-500/10 transition text-left cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delete chat" })]
					})
				]
			})]
		})]
	});
}
export { ChatLayout as component };
