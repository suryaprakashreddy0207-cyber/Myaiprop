import { i as __toESM } from "./rolldown-runtime-BtDSRbSq.js";
import { $ as Lock, B as Share2, Dt as useMutation, Gt as Outlet, H as RotateCcw, Ht as supabase, L as Smartphone, M as Trash2, P as Telescope, S as DeviceInstallModal, St as getStandaloneAppOrigin, T as cn, Tt as toast, Vt as useQueryClient, W as Plus, Wt as useServerFn, X as MessageSquare, Z as Menu, dt as Copy, et as LockOpen, j as User, k as X, mt as CircleCheck, ot as Folder, qt as useNavigate, ut as Download, wt as usePWAInstall, yt as createLucideIcon } from "./index-CLPoAEha.js";
import { t as useRouterState } from "./useRouterState-U2mbhEKz.js";
import { t as Link } from "./link-ysFiM28q.js";
import { r as require_react } from "./useRouter-C_YJGQG8.js";
import { n as Presentation, r as useQuery, t as SlidersVertical } from "./sliders-vertical-v0Bwf3Cq.js";
import { S as signOut, n as auth, v as onAuthStateChanged } from "./firebase-BxXcowVJ.js";
import { r as withBasePath } from "./base-path-guZXxoQf.js";
import { C as unlockLocalThread, D as deleteThread, S as setThreadUnlockedInSession, T as createThread, _ as getLocalThreads, a as stopAutonomousTask, b as saveLocalMessages, c as deleteFirestoreThread, f as syncThreadToFirestore, k as listThreads, m as formatHistoryDate, n as getAllAutonomousTasks, o as EditMyAIModal, p as deleteLocalThread, s as clearFirestoreThreadMessages, u as loadFirestoreThreads, v as isThreadUnlockedInSession, w as clearThread, x as saveLocalThreads, y as lockLocalThread } from "./autonomous-task-store-XuKRoabP.js";
import { r as getActiveUserSession, t as clearActiveUserSession } from "./user-session-BtXpMigD.js";
import { d as EllipsisVertical, n as disconnectGoogleWorkspace, u as LogOut } from "./google-auth-DTz2Nok8.js";
import { c as Blocks } from "./custom-ai-theme-C6WlpgxN.js";
import { t as History } from "./history-DHKb1bjf.js";
import { t as Search } from "./search-pSIimIH3.js";
import { n as Key, t as PWAInstallCard } from "./pwa-install-card-B58KEmUp.js";
import { t as Mail } from "./mail-QF_S22ue.js";
import { t as Settings } from "./settings-CNXVKLRo.js";
import { t as ChevronRight } from "./chevron-right-DoV0KqwN.js";
import { t as require_jsx_runtime } from "./jsx-runtime-iS9gvXLo.js";
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var FolderPlus = createLucideIcon("folder-plus", [
	["path", {
		d: "M12 10v6",
		key: "1bos4e"
	}],
	["path", {
		d: "M9 13h6",
		key: "1uhe8q"
	}],
	["path", {
		d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
		key: "1kt360"
	}]
]);
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var House = createLucideIcon("house", [["path", {
	d: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8",
	key: "5wwlr5"
}], ["path", {
	d: "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
	key: "r6nss1"
}]]);
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var LogIn = createLucideIcon("log-in", [
	["path", {
		d: "m10 17 5-5-5-5",
		key: "1bsop3"
	}],
	["path", {
		d: "M15 12H3",
		key: "6jk70r"
	}],
	["path", {
		d: "M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4",
		key: "u53s6r"
	}]
]);
// src/components/app-settings-modal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AppSettingsModal({ open, onClose, activeUser, onOpenCustomizeAI, onOpenDeviceInstaller, onSignOut }) {
	const { isInstalled } = usePWAInstall();
	if (!open) return null;
	const accountInitial = activeUser?.displayName ? activeUser.displayName.charAt(0).toUpperCase() : activeUser?.email ? activeUser.email.charAt(0).toUpperCase() : "M";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-in fade-in duration-150",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			onClick: (e) => e.stopPropagation(),
			className: "flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-blue-500/25 bg-[#081226] text-slate-100 shadow-2xl",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "app-settings-title",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-b border-blue-500/15 px-6 py-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "app-settings-title",
						className: "text-lg font-semibold tracking-tight text-white",
						children: "Settings"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 text-xs text-slate-400",
						children: "App installation, workspace preferences, and account"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "flex size-10 items-center justify-center rounded-xl text-slate-400 hover:bg-white/5 hover:text-white transition cursor-pointer",
						"aria-label": "Close settings",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex-1 overflow-y-auto px-6 py-5 space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-medium text-slate-400",
								children: "Device App"
							}), !isInstalled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PWAInstallCard, { variant: "dark" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3.5 rounded-2xl border border-emerald-500/25 bg-emerald-950/20 p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: withBasePath("/logo.png"),
									alt: "My AI Pro Logo",
									className: "size-11 shrink-0 rounded-xl object-cover ring-1 ring-emerald-400/30"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 text-sm font-semibold text-emerald-300",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "App Installed" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-0.5 text-xs text-slate-300",
										children: "Running My AI Pro directly from your device."
									})]
								})]
							})]
						}),
						(onOpenCustomizeAI || onOpenDeviceInstaller) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-medium text-slate-400",
								children: "Workspace & Devices"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "divide-y divide-blue-500/15 overflow-hidden rounded-2xl border border-blue-500/20 bg-[#0b1833]",
								children: [onOpenCustomizeAI && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										onClose();
										onOpenCustomizeAI();
									},
									className: "flex w-full min-h-[56px] items-center justify-between gap-3 px-4 py-3 text-left hover:bg-white/[0.03] transition cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3.5 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-600/20 text-blue-400",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersVertical, { className: "size-4" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-sm font-medium text-white",
												children: "Customize My AI & Theme"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs text-slate-400 truncate",
												children: "Navigation modules, palette, and response style"
											})]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4 shrink-0 text-slate-500" })]
								}), onOpenDeviceInstaller && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										onClose();
										onOpenDeviceInstaller();
									},
									className: "flex w-full min-h-[56px] items-center justify-between gap-3 px-4 py-3 text-left hover:bg-white/[0.03] transition cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3.5 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-600/20 text-blue-400",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "size-4" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-sm font-medium text-white",
												children: "Mobile & Smart TV Installer"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs text-slate-400 truncate",
												children: "Send app installer to another phone or TV"
											})]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4 shrink-0 text-slate-500" })]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-medium text-slate-400",
								children: "Account"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "divide-y divide-blue-500/15 overflow-hidden rounded-2xl border border-blue-500/20 bg-[#0b1833]",
								children: [activeUser ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3.5 px-4 py-3.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white",
										children: accountInitial
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-sm font-medium text-white truncate",
											children: activeUser.displayName || "My AI Pro User"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-xs text-slate-400 truncate",
											children: [
												activeUser.email,
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													children: " · "
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-emerald-400",
													children: "Cloud sync active"
												})
											]
										})]
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/auth",
									onClick: onClose,
									className: "flex min-h-[52px] items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-blue-300 hover:bg-white/[0.03] hover:text-white transition",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "size-4 text-blue-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sign in to sync chats & history" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4 text-slate-500" })]
								}), onSignOut && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										onClose();
										onSignOut();
									},
									className: "flex w-full min-h-[48px] items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-red-400 hover:bg-red-500/10 transition cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Log out" })]
									})
								})]
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex items-center justify-end border-t border-blue-500/15 bg-[#070e20]/60 px-6 py-3.5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "min-h-[40px] rounded-xl bg-white/10 px-5 py-2 text-xs font-semibold text-white hover:bg-white/15 transition cursor-pointer",
						children: "Done"
					})
				})
			]
		})
	});
}
// src/routes/_authenticated/chat.tsx?tsr-split=component
function ChatLayout() {
	const [drawerOpen, setDrawerOpen] = (0, import_react.useState)(false);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [menuOpen, setMenuOpen] = (0, import_react.useState)(false);
	const menuRef = (0, import_react.useRef)(null);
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
	const [settingsOpen, setSettingsOpen] = (0, import_react.useState)(false);
	const [editMyAIOpen, setEditMyAIOpen] = (0, import_react.useState)(false);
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
	const currentThread = allThreads.find((t) => t.id === activeThreadId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-[100dvh] w-full flex-col overflow-hidden bg-[#070e20] font-sans text-blue-100",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				onClick: () => setDrawerOpen(false),
				className: cn("fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300", drawerOpen ? "opacity-100" : "pointer-events-none opacity-0")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: cn("fixed inset-y-0 left-0 z-50 flex w-[88%] max-w-[340px] flex-col bg-[#081226]/98 border-r border-blue-500/20 text-white shadow-2xl backdrop-blur-xl transition-transform duration-300 ease-out", drawerOpen ? "translate-x-0" : "-translate-x-full"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between p-4 border-b border-blue-500/20 bg-[#070e20]/60",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: withBasePath("/logo.png"),
								alt: "My AI Pro Logo",
								className: "size-10 shrink-0 object-cover rounded-xl shadow-md shadow-orange-500/30"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-serif text-lg font-semibold text-white leading-tight",
									children: "My AI Pro"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-blue-300/70 flex items-center gap-1 truncate",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "size-3 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: activeUser ? activeUser.email : "Chat History"
									})]
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setDrawerOpen(false),
							className: "p-1.5 rounded-lg text-blue-300/70 hover:text-white hover:bg-blue-600/20 transition",
							"aria-label": "Close drawer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => createMut.mutate(),
							disabled: createMut.isPending,
							className: "flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 py-2.5 px-4 text-sm font-medium text-white shadow-lg shadow-blue-500/25 active:scale-[0.98] transition disabled:opacity-60 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4 stroke-[2.5]" }), " Start New Chat"]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "px-3 pb-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex items-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 size-3.5 text-blue-300/50 pointer-events-none" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: searchQuery,
									onChange: (e) => setSearchQuery(e.target.value),
									placeholder: "Search chat history...",
									className: "w-full rounded-xl bg-[#0c1938] py-2 pl-8 pr-3 text-xs text-white placeholder:text-blue-300/40 border border-blue-500/25 focus:border-blue-400 focus:outline-none transition shadow-inner"
								}),
								searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => setSearchQuery(""),
									className: "absolute right-2 text-blue-300/70 hover:text-white p-0.5",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3" })
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						className: "flex-1 overflow-y-auto px-2 py-1 space-y-4",
						children: [
							allThreads.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-12 px-4 text-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "size-8 mx-auto text-blue-300/30 mb-2" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-medium text-white",
										children: "No conversations saved yet"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-blue-300/60 mt-0.5",
										children: "Every chat you start and finish is preserved here automatically."
									})
								]
							}) : null,
							groupedThreads.today.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-blue-300/60",
								children: "Today"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-1",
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
								className: "px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-blue-300/60",
								children: "Yesterday"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-1",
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
								className: "px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-blue-300/60",
								children: "Previous 7 Days"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-1",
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
								className: "px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-blue-300/60",
								children: "Older History"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-1",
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-t border-blue-500/20 p-2.5 space-y-0.5 bg-[#070e20]/60",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => {
									setDrawerOpen(false);
									navigate({
										to: "/chat/$threadId",
										params: { threadId: "default" }
									});
								},
								className: "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-blue-200 hover:text-white hover:bg-blue-600/20 transition text-left",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "size-3.5 text-blue-400" }), " Home"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/projects",
								onClick: () => setDrawerOpen(false),
								className: "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs text-blue-200/80 hover:text-white hover:bg-blue-600/20 transition",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, { className: "size-3.5 text-blue-400" }), " Projects"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/build",
								onClick: () => setDrawerOpen(false),
								className: "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs text-blue-200/80 hover:text-white hover:bg-blue-600/20 transition",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Blocks, { className: "size-3.5 text-blue-400" }), " No-code platform"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/research",
								onClick: () => setDrawerOpen(false),
								className: "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs text-blue-200/80 hover:text-white hover:bg-blue-600/20 transition",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Telescope, { className: "size-3.5 text-blue-400" }), " Deep Research"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/presentations",
								onClick: () => setDrawerOpen(false),
								className: "flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs text-blue-200/80 hover:text-white hover:bg-blue-600/20 transition",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Presentation, { className: "size-3.5 text-blue-400" }), " Slide Presentations"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setDrawerOpen(false);
									setSettingsOpen(true);
								},
								className: "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-blue-200/90 hover:text-white hover:bg-blue-600/20 transition cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "size-3.5 text-blue-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Settings" })]
								}), !isInstalled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-1 text-[10px] font-medium text-cyan-300",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Install app" })]
								})]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex h-14 shrink-0 items-center justify-between border-b border-blue-500/20 bg-[#081226]/90 backdrop-blur-md px-3 sm:px-4 z-30",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setDrawerOpen(true),
							className: "flex items-center gap-1.5 rounded-xl p-2 text-blue-200 hover:bg-blue-600/20 hover:text-white transition active:scale-95 cursor-pointer",
							"aria-label": "Open History Menu",
							title: "Chat History",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "size-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline text-xs font-medium text-blue-300",
								children: "History"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => {
								navigate({
									to: "/chat/$threadId",
									params: { threadId: "default" }
								});
							},
							className: cn("flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition active:scale-95 cursor-pointer", activeThreadId === "default" ? "bg-blue-600/20 text-blue-300 font-semibold ring-1 ring-blue-500/40" : "text-blue-300/80 hover:bg-blue-600/15 hover:text-white"),
							"aria-label": "Home Screen",
							title: "Home Screen",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline",
								children: "Home"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/chat/$threadId",
							params: { threadId: "default" },
							className: "flex items-center gap-2 pl-1 hover:opacity-85 transition",
							title: "Go to Home Screen",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-serif text-lg font-bold tracking-tight text-white flex items-center gap-1.5 cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "My AI Pro" })
							})
						}),
						currentThread && currentThread.title && currentThread.title !== "New conversation" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "hidden md:inline-flex items-center gap-1.5 max-w-[240px] truncate text-xs text-blue-200/80 border-l border-blue-500/25 pl-2",
							children: [currentThread.isLocked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "size-3 text-amber-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: currentThread.title
							})]
						}) : null
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => createMut.mutate(),
							disabled: createMut.isPending,
							className: "flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium bg-blue-600/20 border border-blue-500/30 text-blue-200 hover:bg-blue-600/30 hover:text-white active:scale-95 transition disabled:opacity-60 cursor-pointer",
							title: "Start New Chat (saves current)",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden xs:inline",
								children: "New chat"
							})]
						}),
						activeUser ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/auth",
							className: "flex items-center gap-1.5 rounded-xl border border-blue-500/30 bg-[#0c1938] px-2.5 py-1 text-xs text-white hover:bg-[#12234e] transition",
							title: `Signed in as ${activeUser.displayName || activeUser.email}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex size-5 items-center justify-center rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 text-white text-[10px] font-bold",
								children: activeUser.displayName ? activeUser.displayName.charAt(0).toUpperCase() : activeUser.email.charAt(0).toUpperCase()
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden md:inline max-w-[80px] truncate font-medium",
								children: activeUser.displayName || activeUser.email.split("@")[0]
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/auth",
							className: "flex items-center gap-1.5 rounded-xl border border-blue-500/40 bg-blue-600/20 px-2.5 py-1.5 text-xs font-semibold text-blue-300 hover:bg-blue-600/30 active:scale-95 transition",
							title: "Sign in or register to sync your chats",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sign in" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							ref: menuRef,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setMenuOpen(!menuOpen),
								className: cn("rounded-xl p-2 text-blue-200 hover:bg-blue-600/20 hover:text-white active:scale-95 transition cursor-pointer", menuOpen && "bg-blue-600/25 text-white"),
								"aria-label": "More options",
								title: "More options",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EllipsisVertical, { className: "size-5" })
							}), menuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "absolute right-0 top-full mt-1.5 w-60 rounded-2xl border border-blue-500/30 bg-[#0c1938] p-1.5 shadow-2xl shadow-blue-950/80 z-50 animate-in fade-in zoom-in-95 duration-150",
								children: [
									activeUser ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "px-3 py-2 text-xs border-b border-blue-500/20 mb-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-white truncate",
											children: activeUser.displayName || "My AI User"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-blue-300/70 truncate",
											children: activeUser.email
										})]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: "/auth",
										onClick: () => setMenuOpen(false),
										className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-blue-300 hover:bg-blue-600/20 transition text-left",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "size-4 text-blue-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: "Sign In / Register" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-blue-300/60 font-normal",
											children: "Sync chats & history across devices"
										})] })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "my-1 border-t border-blue-500/20" })] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => {
											setMenuOpen(false);
											navigate({ to: "/projects/new" });
										},
										className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-blue-600/20 transition text-left",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, { className: "size-4 text-blue-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold",
											children: "Create a project"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-blue-300/60 font-normal",
											children: "Organize chats, files & sources"
										})] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "my-1 border-t border-blue-500/20" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => {
											setMenuOpen(false);
											navigate({ to: "/projects" });
										},
										className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-blue-600/20 transition text-left",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, { className: "size-4 text-blue-300/70" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-medium",
											children: "Projects"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-blue-300/60 font-normal",
											children: "All, created & shared projects"
										})] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "my-1 border-t border-blue-500/20" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => {
											setMenuOpen(false);
											createMut.mutate();
										},
										className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-blue-600/20 transition text-left",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4 text-blue-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold",
											children: "New chat"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-blue-300/60 font-normal",
											children: "Saves old chat in history"
										})] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => {
											setMenuOpen(false);
											setDrawerOpen(true);
										},
										className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-blue-600/20 transition text-left",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "size-4 text-blue-300/70" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: "Chat history" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-blue-300/60 font-normal",
											children: "View all saved conversations"
										})] })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: handleShareCurrent,
										className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-blue-600/20 transition text-left",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "size-4 text-blue-300/70" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Share conversation" })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "my-1 border-t border-blue-500/20" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setMenuOpen(false);
											setSettingsOpen(true);
										},
										className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-blue-600/20 transition text-left cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "size-4 text-cyan-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0 flex-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "font-semibold",
												children: "Settings"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[10px] text-blue-300/60 font-normal",
												children: !isInstalled ? "Download app & preferences" : "App, account & AI preferences"
											})]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => {
											setMenuOpen(false);
											setConfirmDialog({
												type: "clear",
												threadId: activeThreadId
											});
										},
										className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-blue-200 hover:bg-blue-600/20 transition text-left cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-4 text-blue-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Clear messages" })]
									}),
									activeThreadId && activeThreadId !== "default" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										onClick: () => {
											setMenuOpen(false);
											setConfirmDialog({
												type: "delete",
												threadId: activeThreadId,
												title: currentThread?.title
											});
										},
										className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-red-400 hover:bg-red-500/10 transition text-left cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delete conversation" })]
									})
								]
							})]
						})
					]
				})]
			}),
			showInstallBanner && !installBannerDismissed && !isInstalled && !isInIframe && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mx-auto mt-2 w-full max-w-4xl px-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-blue-500/30 bg-[#0c1a3a] px-3.5 py-2.5 text-white shadow-lg shadow-blue-950/40",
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
								className: "truncate text-[11px] text-blue-200/80",
								children: isInstallable ? "Ready for direct device install with the official app icon." : "Install from your browser menu or download the portable app."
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
										} else if (outcome === "dismissed") toast.info("Install cancelled. You can install anytime from Settings.");
										else if (outcome === "ios-instructions") toast.info("In Safari, tap Share then Add to Home Screen.");
										else setDeviceInstallOpen(true);
									} finally {
										setInstallingFromBanner(false);
									}
								},
								className: "inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-500 cursor-pointer disabled:opacity-60",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: installingFromBanner ? "Installing..." : "Install App Now" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void downloadApp(),
								className: "inline-flex items-center gap-1 rounded-xl border border-blue-400/25 bg-[#070e20] px-2.5 py-1.5 text-xs font-medium text-blue-100 transition hover:bg-blue-950/60 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setInstallBannerDismissed(true),
								"aria-label": "Dismiss install banner",
								className: "rounded-lg p-1 text-blue-300/70 hover:text-white transition cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}),
			lockModalThread && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-in fade-in",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-2xl border border-blue-500/30 bg-[#0c1938] p-6 shadow-2xl shadow-blue-950 text-white space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between border-b border-blue-500/20 pb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 font-semibold text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "p-1.5 rounded-lg bg-amber-500/20 text-amber-400",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "size-4" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Lock Conversation" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setLockModalThread(null),
								className: "rounded-lg p-1 text-blue-300/70 hover:text-white transition",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-blue-200/80 leading-relaxed",
							children: [
								"Create a 4-digit PIN for “",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-white font-medium",
									children: lockModalThread.title
								}),
								"”. Next time you open this chat, you will be prompted to enter this PIN."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleLockSubmit,
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-[11px] font-medium uppercase tracking-wider text-blue-300/80 mb-1.5",
								children: "Enter 4-Digit PIN"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "password",
								inputMode: "numeric",
								maxLength: 4,
								autoFocus: true,
								value: pinInput,
								onChange: (e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 4)),
								placeholder: "••••",
								className: "w-full text-center text-2xl tracking-[0.5em] font-mono rounded-xl border border-blue-500/30 bg-[#070e20] py-3 text-white placeholder:text-blue-300/30 focus:border-blue-400 focus:outline-none"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setLockModalThread(null),
									className: "flex-1 rounded-xl border border-blue-500/30 py-2.5 text-xs font-medium text-blue-200 hover:bg-blue-600/10 transition",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: pinInput.length !== 4,
									className: "flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-500/20 transition disabled:opacity-50",
									children: "Set Lock PIN"
								})]
							})]
						})
					]
				})
			}),
			unlockModalThread && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-in fade-in",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-2xl border border-blue-500/30 bg-[#0c1938] p-6 shadow-2xl shadow-blue-950 text-white space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between border-b border-blue-500/20 pb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 font-semibold text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockOpen, { className: "size-4" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Unlock Conversation" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setUnlockModalThread(null),
								className: "rounded-lg p-1 text-blue-300/70 hover:text-white transition",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-blue-200/80 leading-relaxed",
							children: [
								"Enter the current 4-digit PIN for “",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-white font-medium",
									children: unlockModalThread.title
								}),
								"” to remove the lock completely."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleUnlockSubmit,
							className: "space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-[11px] font-medium uppercase tracking-wider text-blue-300/80 mb-1.5",
								children: "Enter 4-Digit PIN"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "password",
								inputMode: "numeric",
								maxLength: 4,
								autoFocus: true,
								value: unlockPinInput,
								onChange: (e) => setUnlockPinInput(e.target.value.replace(/\D/g, "").slice(0, 4)),
								placeholder: "••••",
								className: "w-full text-center text-2xl tracking-[0.5em] font-mono rounded-xl border border-blue-500/30 bg-[#070e20] py-3 text-white placeholder:text-blue-300/30 focus:border-blue-400 focus:outline-none"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setUnlockModalThread(null),
									className: "flex-1 rounded-xl border border-blue-500/30 py-2.5 text-xs font-medium text-blue-200 hover:bg-blue-600/10 transition",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: unlockPinInput.length !== 4,
									className: "flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 py-2.5 text-xs font-semibold text-white shadow-lg transition disabled:opacity-50",
									children: "Remove Lock"
								})]
							})]
						})
					]
				})
			}),
			verifyPinThread && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md animate-in fade-in",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-2xl border border-blue-500/30 bg-[#0c1938] p-6 shadow-2xl shadow-blue-950 text-white space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between border-b border-blue-500/20 pb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 font-semibold text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "p-1.5 rounded-lg bg-amber-500/20 text-amber-400",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Key, { className: "size-4" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Enter 4-Digit Lock PIN" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setVerifyPinThread(null),
								className: "rounded-lg p-1 text-blue-300/70 hover:text-white transition",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-center py-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "inline-flex p-3 rounded-full bg-amber-500/15 text-amber-400 mb-2",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "size-6" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-semibold text-white",
									children: verifyPinThread.title || "This conversation is locked"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-blue-200/70 mt-1",
									children: "Enter your 4-digit security PIN to access and read this chat."
								})
							]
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
								className: "w-full text-center text-3xl tracking-[0.5em] font-mono rounded-xl border border-blue-500/30 bg-[#070e20] py-3 text-white placeholder:text-blue-300/30 focus:border-blue-400 focus:outline-none"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setVerifyPinThread(null),
									className: "flex-1 rounded-xl border border-blue-500/30 py-2.5 text-xs font-medium text-blue-200 hover:bg-blue-600/10 transition",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: verifyPinInput.length !== 4,
									className: "flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-500/20 transition disabled:opacity-50",
									children: "Unlock & View"
								})]
							})]
						})
					]
				})
			}),
			shareModalThread && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-in fade-in",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md rounded-2xl border border-blue-500/30 bg-[#0c1938] p-6 shadow-2xl shadow-blue-950 text-white space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between border-b border-blue-500/20 pb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 font-semibold text-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "p-1.5 rounded-lg bg-blue-500/20 text-blue-400",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "size-4" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Share Conversation" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShareModalThread(null),
								className: "rounded-lg p-1 text-blue-300/70 hover:text-white transition",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-blue-200/80",
							children: [
								"Share “",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-white font-medium",
									children: shareModalThread.title
								}),
								"” with friends or colleagues using email or their My AI Pro account."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3.5 rounded-xl border border-blue-500/20 bg-[#070e20]/60 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-medium text-white flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "size-3.5 text-blue-400" }), " Share via Email"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleShareViaEmail,
									className: "rounded-lg bg-blue-600/30 border border-blue-400/30 px-3 py-1 text-xs font-medium text-blue-200 hover:bg-blue-600/50 hover:text-white transition",
									children: "Send Email Invite"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-blue-300/60",
								children: "Launches your email app with a formatted invitation and direct conversation link."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3.5 rounded-xl border border-blue-500/20 bg-[#070e20]/60 space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs font-medium text-white flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "size-3.5 text-indigo-400" }), " Share with My AI Pro Account"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: shareAccountInput,
									onChange: (e) => setShareAccountInput(e.target.value),
									placeholder: "Enter username or email...",
									className: "flex-1 rounded-xl bg-[#0c1938] px-3 py-2 text-xs text-white border border-blue-500/30 focus:border-blue-400 focus:outline-none"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleShareViaAccount,
									className: "rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-110 transition shrink-0",
									children: "Share"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-2 flex items-center justify-between border-t border-blue-500/20",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-blue-300/70",
								children: "Or copy direct link:"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleCopyShareLink,
								className: "flex items-center gap-1.5 rounded-xl border border-blue-500/30 bg-[#0c1938] px-3 py-1.5 text-xs font-medium text-blue-200 hover:text-white hover:bg-blue-600/20 transition cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Copy Link" })]
							})]
						})
					]
				})
			}),
			confirmDialog && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-in fade-in",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-2xl border border-blue-500/30 bg-[#0c1938] p-5 shadow-2xl text-white space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-semibold text-white",
							children: confirmDialog.type === "clear" ? "Clear Conversation" : "Delete Conversation"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-blue-200/80 leading-relaxed",
							children: confirmDialog.type === "clear" ? "Clear all messages in this conversation? This cannot be undone." : `Delete "${confirmDialog.title || "this conversation"}" permanently from your history?`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-end gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setConfirmDialog(null),
								className: "rounded-xl border border-blue-500/30 px-4 py-2 text-xs font-medium text-blue-200 hover:text-white cursor-pointer",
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppSettingsModal, {
				open: settingsOpen,
				onClose: () => setSettingsOpen(false),
				activeUser,
				onOpenCustomizeAI: () => setEditMyAIOpen(true),
				onOpenDeviceInstaller: () => setDeviceInstallOpen(true),
				onSignOut: handleSignOut
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EditMyAIModal, {
				open: editMyAIOpen,
				onClose: () => setEditMyAIOpen(false)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeviceInstallModal, {
				open: deviceInstallOpen,
				onClose: () => setDeviceInstallOpen(false)
			})
		]
	});
}
/** Individual thread item in the History drawer with animated 3-dots indicator for active tasks, lock badge, and options */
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
		className: "group relative flex items-center rounded-xl transition",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/chat/$threadId",
			params: { threadId: thread.id },
			onClick: handleClick,
			className: cn("flex-1 min-w-0 rounded-xl px-3 py-2 text-left transition pr-10", active ? "bg-blue-600/25 text-white ring-1 ring-blue-500/40" : "text-blue-200/80 hover:bg-blue-600/15 hover:text-white"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-1 mb-0.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 min-w-0",
					children: [
						thread.isLocked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							title: "Locked conversation",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "size-3 text-amber-400 shrink-0" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate text-xs font-semibold text-white",
							children: thread.title || "Conversation"
						}),
						isTaskWorking && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 px-1.5 py-0.2 text-[9px] font-semibold text-cyan-300 shrink-0 animate-pulse",
							title: `AI working on ${task?.projectName || "project"} (${task?.currentPhase})`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-1 rounded-full bg-cyan-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Working" })]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "shrink-0 text-[10px] text-blue-300/60",
					children: mounted ? formatHistoryDate(thread.updated_at) : ""
				})]
			}), thread.last_message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "truncate text-[11px] text-blue-300/70 font-normal",
				children: thread.last_message.replace(/^[#\s*]+/, "")
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] text-blue-300/40 italic",
				children: "Empty chat"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "absolute right-1.5 flex items-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: (e) => {
					e.preventDefault();
					e.stopPropagation();
					setActiveMenuThreadId(isMenuOpen ? null : thread.id);
				},
				className: cn("p-1.5 rounded-lg transition cursor-pointer relative", isTaskWorking ? "text-cyan-300 bg-cyan-500/15 ring-1 ring-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.4)] hover:bg-cyan-500/25" : isMenuOpen ? "text-white bg-blue-600/20" : "text-blue-300/70 hover:text-white hover:bg-blue-600/20"),
				title: isTaskWorking ? "AI Agent is actively working on this project (Click for options)" : "Chat options",
				"aria-label": "Chat options",
				children: isTaskWorking ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-0.5 px-0.5",
					title: "Agent working",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "size-1 rounded-full bg-cyan-400 animate-bounce",
							style: { animationDelay: "0ms" }
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "size-1 rounded-full bg-cyan-300 animate-bounce",
							style: { animationDelay: "150ms" }
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "size-1 rounded-full bg-cyan-200 animate-bounce",
							style: { animationDelay: "300ms" }
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EllipsisVertical, { className: "size-3.5" })
			}), isMenuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				onClick: (e) => e.stopPropagation(),
				className: "absolute right-0 top-full mt-1 w-48 rounded-xl border border-blue-500/30 bg-[#0c1938] p-1.5 shadow-2xl shadow-blue-950 z-50 animate-in fade-in zoom-in-95",
				children: [
					isTaskWorking && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "px-2.5 py-1.5 rounded-lg bg-cyan-950/60 border border-cyan-500/30 text-[11px] text-cyan-200 mb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-semibold text-cyan-300 flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-1.5 rounded-full bg-cyan-400 animate-ping" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Autonomous Agent Active" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-[10px] text-cyan-300/80 capitalize mt-0.5",
								children: ["Phase: ", task?.currentPhase]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setActiveMenuThreadId(null);
								onStopTask?.();
							},
							className: "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-amber-300 hover:bg-amber-500/15 transition text-left cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-3.5 text-amber-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Stop Working" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "my-1 border-t border-blue-500/20" })
					] }),
					thread.isLocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setActiveMenuThreadId(null);
							onOpenUnlock();
						},
						className: "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-amber-300 hover:bg-amber-500/10 transition text-left cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockOpen, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Unlock the chat" })]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setActiveMenuThreadId(null);
							onOpenLock();
						},
						className: "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-blue-200 hover:bg-blue-600/20 hover:text-white transition text-left cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Lock the chat" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setActiveMenuThreadId(null);
							onOpenShare();
						},
						className: "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-blue-200 hover:bg-blue-600/20 hover:text-white transition text-left cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Share the chat" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "my-1 border-t border-blue-500/20" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							setActiveMenuThreadId(null);
							onDelete();
						},
						className: "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-red-400 hover:bg-red-500/10 transition text-left cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delete the chat" })]
					})
				]
			})]
		})]
	});
}
export { ChatLayout as component };
