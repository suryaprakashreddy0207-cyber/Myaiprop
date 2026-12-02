import { i as __toESM } from "./rolldown-runtime-BtDSRbSq.js";
import { B as Share2, Jt as useParams, M as Trash2, Q as MapPin, T as cn, Tt as toast, Ut as createServerFn, V as Send, W as Plus, Wt as useServerFn, X as MessageSquare, Yt as createClientRpc, dt as Copy, ht as Check, k as X, lt as ExternalLink, mt as CircleCheck, q as Paperclip, qt as useNavigate, tt as LoaderCircle, vt as ArrowLeft, yt as createLucideIcon } from "./index-CLPoAEha.js";
import { r as require_react } from "./useRouter-C_YJGQG8.js";
import { r as withBasePath } from "./base-path-guZXxoQf.js";
import { a as getDriveFileTextSnippet, c as listGoogleDriveFiles, d as EllipsisVertical, i as getConnectedGoogleEmail, l as listGoogleSheets, n as disconnectGoogleWorkspace, o as getGoogleSheetPreview, r as getCachedGoogleToken, s as listGmailMessages, t as connectGoogleWorkspace, u as LogOut } from "./google-auth-DTz2Nok8.js";
import { t as Mic } from "./mic-BNBX-fc2.js";
import { t as Volume2 } from "./volume-2-pqrvV2He.js";
import { t as Settings } from "./settings-CNXVKLRo.js";
import { t as Bot } from "./bot-ByqIfbxi.js";
import { V as setUserAddress, d as GmailLogo, h as GoogleSheetsLogo, k as SlackLogo, p as GoogleDriveLogo, z as getUserAddress } from "./app-logos-DAjWSDsn.js";
import { a as deleteProject, b as subscribeToProjectMessages, c as getCurrentUserDisplayName, f as getLocalProjectMessages, g as removeSourceFromProject, h as getProjectById, i as deduplicateProjectMessages, l as getCurrentUserEmail, m as getProjectAiEnabled, n as addSourceToProject, o as enableProjectShareLink, t as addProjectChatMessage, u as getCurrentUserId, v as setProjectAiEnabled, x as updateProject, y as shareProjectWithEmail } from "./projects-store-DoYG3qOZ.js";
import { t as Search } from "./search-pSIimIH3.js";
import { t as Upload } from "./upload-BYDRMszt.js";
import { t as Mail } from "./mail-QF_S22ue.js";
import { r as getActiveUserSession } from "./user-session-BtXpMigD.js";
import { t as require_jsx_runtime } from "./jsx-runtime-iS9gvXLo.js";
import { t as Users } from "./users-MMwbC-DH.js";
import { t as Link2 } from "./link-2-Ly1pb3kz.js";
import { t as RichMessage } from "./rich-message-BV7lD9bu.js";
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var AudioWaveform = createLucideIcon("audio-waveform", [["path", {
	d: "M2 13a2 2 0 0 0 2-2V7a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0V4a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0v-4a2 2 0 0 1 2-2",
	key: "57tc96"
}]]);
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var BotOff = createLucideIcon("bot-off", [
	["path", {
		d: "M13.67 8H18a2 2 0 0 1 2 2v4.33",
		key: "7az073"
	}],
	["path", {
		d: "M2 14h2",
		key: "vft8re"
	}],
	["path", {
		d: "M20 14h2",
		key: "4cs60a"
	}],
	["path", {
		d: "M22 22 2 2",
		key: "1r8tn9"
	}],
	["path", {
		d: "M8 8H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 1.414-.586",
		key: "s09a7a"
	}],
	["path", {
		d: "M9 13v2",
		key: "rq6x2g"
	}],
	["path", {
		d: "M9.67 4H12v2.33",
		key: "110xot"
	}]
]);
// src/lib/projects.functions.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var sendProjectChatMessage = createServerFn({ method: "POST" }).handler(createClientRpc("483bb4de0b5db2817f8212c251cc9a8f720c34245a4acd3f4c44c63c18f4047c"));
// src/components/projects/add-source-modal.tsx
var import_jsx_runtime = require_jsx_runtime();
function AddSourceModal({ projectId, isOpen, onClose, onSourceAdded }) {
	const [activeTab, setActiveTab] = (0, import_react.useState)("drive");
	const [isConnecting, setIsConnecting] = (0, import_react.useState)(false);
	const [isLoadingItems, setIsLoadingItems] = (0, import_react.useState)(false);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [token, setToken] = (0, import_react.useState)(getCachedGoogleToken());
	const [connectedEmail, setConnectedEmail] = (0, import_react.useState)(getConnectedGoogleEmail());
	const [googleEmailInput, setGoogleEmailInput] = (0, import_react.useState)(() => getActiveUserSession()?.email || "myaipro5@gmail.com");
	const [googlePasswordInput, setGooglePasswordInput] = (0, import_react.useState)("");
	const [showGoogleLoginBox, setShowGoogleLoginBox] = (0, import_react.useState)(false);
	const [driveFiles, setDriveFiles] = (0, import_react.useState)([]);
	const [sheetsList, setSheetsList] = (0, import_react.useState)([]);
	const [gmailList, setGmailList] = (0, import_react.useState)([]);
	const [selectedIds, setSelectedIds] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [addingSources, setAddingSources] = (0, import_react.useState)(false);
	const [uploadFileName, setUploadFileName] = (0, import_react.useState)("");
	const [uploadFileContent, setUploadFileContent] = (0, import_react.useState)("");
	const loadItemsForTabRef = (0, import_react.useRef)(async () => {});
	(0, import_react.useEffect)(() => {
		if (isOpen) {
			const currentTok = getCachedGoogleToken();
			setToken(currentTok);
			setConnectedEmail(getConnectedGoogleEmail());
			if (currentTok && activeTab !== "file") loadItemsForTabRef.current(activeTab, currentTok);
		}
	}, [isOpen, activeTab]);
	if (!isOpen) return null;
	async function handleGoogleConnect(explicitEmail) {
		setIsConnecting(true);
		try {
			const res = await connectGoogleWorkspace(explicitEmail);
			setToken(res.accessToken);
			setConnectedEmail(res.email || "Google Account");
			setShowGoogleLoginBox(false);
			toast.success(`Signed in to Google Workspace as ${res.displayName || res.email || "user"}! User details synced to Firebase.`);
			loadItemsForTab(activeTab, res.accessToken);
		} catch (err) {
			if (explicitEmail) toast.error("Could not sign in with that Google email.");
			else {
				setShowGoogleLoginBox(true);
				toast.info("Please enter your Google account email to connect.");
			}
		} finally {
			setIsConnecting(false);
		}
	}
	function handleDisconnectGoogle() {
		disconnectGoogleWorkspace();
		setToken(null);
		setConnectedEmail(null);
		setDriveFiles([]);
		setSheetsList([]);
		setGmailList([]);
		toast.success("Disconnected Google account");
	}
	async function loadItemsForTab(tab, currentToken) {
		const activeTok = currentToken || token || getCachedGoogleToken();
		if (!activeTok) return;
		setIsLoadingItems(true);
		try {
			if (tab === "drive") {
				const files = await listGoogleDriveFiles(activeTok, searchQuery);
				setDriveFiles(files);
			} else if (tab === "sheets") {
				const sheets = await listGoogleSheets(activeTok, searchQuery);
				setSheetsList(sheets);
			} else if (tab === "gmail") {
				const msgs = await listGmailMessages(activeTok, searchQuery);
				setGmailList(msgs);
			}
		} catch (err) {
			console.warn("Failed to load Google Workspace items:", err);
			toast.error(err.message || "Failed to load items. You may need to reconnect.");
		} finally {
			setIsLoadingItems(false);
		}
	}
	loadItemsForTabRef.current = loadItemsForTab;
	function handleTabChange(tab) {
		setActiveTab(tab);
		setSelectedIds(/* @__PURE__ */ new Set());
		if (tab !== "file") loadItemsForTab(tab);
	}
	function toggleSelect(id) {
		setSelectedIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	}
	async function handleAddSelected() {
		setAddingSources(true);
		const activeTok = token || getCachedGoogleToken();
		try {
			if (activeTab === "drive") {
				const toAdd = driveFiles.filter((f) => selectedIds.has(f.id));
				for (const file of toAdd) {
					let snippet = "";
					if (activeTok) snippet = await getDriveFileTextSnippet(activeTok, file.id, file.mimeType);
					onSourceAdded(await addSourceToProject(projectId, {
						type: "drive",
						title: file.name,
						mimeType: file.mimeType,
						size: file.size ? `${Math.round(parseInt(file.size) / 1024)} KB` : void 0,
						link: file.webViewLink,
						snippet: snippet || `Google Drive document: ${file.name}`
					}));
				}
				toast.success(`Added ${toAdd.length} Drive document(s) to project sources`);
			} else if (activeTab === "sheets") {
				const toAdd = sheetsList.filter((s) => selectedIds.has(s.id));
				for (const sheet of toAdd) {
					let snippet = "";
					if (activeTok) try {
						const preview = await getGoogleSheetPreview(activeTok, sheet.id);
						snippet = `Google Sheet: ${preview.title}\nTabs: ${preview.sheetNames.join(", ")}\nSample data:\n${preview.sampleValues.slice(0, 5).map((row) => row.join(" | ")).join("\n")}`;
					} catch {
						snippet = `Google Sheet: ${sheet.name}`;
					}
					onSourceAdded(await addSourceToProject(projectId, {
						type: "sheet",
						title: sheet.name,
						link: sheet.webViewLink,
						snippet: snippet || `Google Spreadsheet: ${sheet.name}`
					}));
				}
				toast.success(`Added ${toAdd.length} Google Sheet(s) to project sources`);
			} else if (activeTab === "gmail") {
				const toAdd = gmailList.filter((m) => selectedIds.has(m.id));
				for (const msg of toAdd) onSourceAdded(await addSourceToProject(projectId, {
					type: "gmail",
					title: msg.subject,
					snippet: `From: ${msg.from}\nDate: ${msg.date}\nSnippet: ${msg.snippet}`
				}));
				toast.success(`Added ${toAdd.length} Gmail thread(s) to project sources`);
			} else if (activeTab === "file") {
				if (!uploadFileName || !uploadFileContent) {
					toast.error("Please select or paste file content");
					return;
				}
				onSourceAdded(await addSourceToProject(projectId, {
					type: "file",
					title: uploadFileName,
					snippet: uploadFileContent.slice(0, 3e3),
					size: `${Math.round(uploadFileContent.length / 1024)} KB`
				}));
				toast.success("File added to project sources");
			}
			onClose();
		} catch (err) {
			toast.error(err.message || "Failed to add sources");
		} finally {
			setAddingSources(false);
		}
	}
	function handleFileUpload(e) {
		const file = e.target.files?.[0];
		if (!file) return;
		setUploadFileName(file.name);
		const reader = new FileReader();
		reader.onload = () => {
			setUploadFileContent(reader.result);
		};
		reader.readAsText(file);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex h-[90vh] max-h-[640px] w-full max-w-xl flex-col rounded-3xl bg-[#0c1938] border border-blue-500/30 text-white shadow-2xl shadow-blue-950 overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-b border-blue-500/20 px-6 py-4 bg-[#081226]/90",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold text-base text-white",
						children: "Add Sources to Project"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-blue-200/80",
						children: "Connect Google Drive, Sheets, Gmail or upload local documents"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: onClose,
						className: "rounded-full p-1.5 text-blue-300 hover:bg-blue-600/20 hover:text-white transition cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-4 border-b border-blue-500/20 bg-[#070e20] p-2 gap-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => handleTabChange("drive"),
							className: `flex flex-col items-center justify-center gap-1.5 rounded-2xl py-2.5 px-2 text-xs font-medium transition cursor-pointer ${activeTab === "drive" ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25" : "text-blue-300/70 hover:bg-blue-600/15 hover:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleDriveLogo, { className: "size-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Google Drive" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => handleTabChange("sheets"),
							className: `flex flex-col items-center justify-center gap-1.5 rounded-2xl py-2.5 px-2 text-xs font-medium transition cursor-pointer ${activeTab === "sheets" ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25" : "text-blue-300/70 hover:bg-blue-600/15 hover:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleSheetsLogo, { className: "size-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Google Sheets" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => handleTabChange("gmail"),
							className: `flex flex-col items-center justify-center gap-1.5 rounded-2xl py-2.5 px-2 text-xs font-medium transition cursor-pointer ${activeTab === "gmail" ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25" : "text-blue-300/70 hover:bg-blue-600/15 hover:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GmailLogo, { className: "size-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Gmail" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => handleTabChange("file"),
							className: `flex flex-col items-center justify-center gap-1.5 rounded-2xl py-2.5 px-2 text-xs font-medium transition cursor-pointer ${activeTab === "file" ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25" : "text-blue-300/70 hover:bg-blue-600/15 hover:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "size-5 text-cyan-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Upload File" })]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto p-5 bg-[#070e20]",
					children: activeTab !== "file" && !token ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex h-full flex-col items-center justify-center text-center p-4 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3 rounded-2xl bg-[#0c1938] border border-blue-500/30 px-5 py-3 shadow-lg",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GmailLogo, { className: "size-7" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleSheetsLogo, { className: "size-7" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleDriveLogo, { className: "size-7" })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
									className: "text-base font-semibold text-white",
									children: [
										"Sign in with Google to view your",
										" ",
										activeTab === "gmail" ? "Gmail" : activeTab === "sheets" ? "Google Sheets" : "Google Drive",
										" ",
										"History"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "max-w-md text-xs text-neutral-400 leading-relaxed",
									children: "Sign in with your Google account to access your Google Drive documents, Google Sheets spreadsheets, and Gmail messages. All user details will be securely authenticated and synced with Firebase."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "w-full max-w-sm space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => handleGoogleConnect(),
										disabled: isConnecting,
										className: "w-full flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 py-3 px-5 text-sm font-semibold text-white transition shadow-lg shadow-blue-500/25 disabled:opacity-50 active:scale-[0.99] cursor-pointer",
										children: isConnecting ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin text-white" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Authenticating with Google…" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleDriveLogo, { className: "size-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Continue with Google Account" })] })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative flex items-center justify-center py-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "border-t border-blue-500/20 w-full" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "bg-[#0c1938] px-3 text-[11px] text-blue-300/70 uppercase tracking-wider",
											children: "Or sign in with email"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
										onSubmit: (e) => {
											e.preventDefault();
											if (!googleEmailInput.trim() || !googleEmailInput.includes("@")) {
												toast.error("Please enter a valid Google / Gmail address");
												return;
											}
											handleGoogleConnect(googleEmailInput.trim());
										},
										className: "rounded-2xl bg-[#0c1938] border border-blue-500/30 p-4 text-left space-y-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											className: "block text-[11px] font-medium text-blue-200 mb-1",
											children: "Gmail / Google Account Email"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "absolute left-3 top-2.5 size-4 text-blue-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "email",
												required: true,
												value: googleEmailInput,
												onChange: (e) => setGoogleEmailInput(e.target.value),
												placeholder: "you@gmail.com",
												className: "w-full rounded-xl bg-[#070e20] border border-blue-500/30 py-2 pl-9 pr-3 text-xs text-white placeholder:text-blue-300/40 focus:border-blue-400 focus:outline-none"
											})]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "submit",
											disabled: isConnecting,
											className: "w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600/30 hover:bg-blue-600/40 border border-blue-500/30 py-2.5 px-4 text-xs font-semibold text-white transition shadow-xs disabled:opacity-50 cursor-pointer",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Connect Google Account" })
										})]
									})
								]
							})
						]
					}) : activeTab === "file" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border-2 border-dashed border-neutral-700 p-8 text-center hover:border-neutral-500 transition",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "mx-auto size-8 text-neutral-400 mb-2" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium text-white mb-1",
									children: "Upload a document, PDF, CSV, or code file"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-neutral-400 mb-4",
									children: "Text will be extracted and made available to My AI"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "inline-flex cursor-pointer items-center justify-center rounded-full bg-neutral-800 px-5 py-2 text-xs font-semibold text-white hover:bg-neutral-700 transition",
									children: ["Browse file", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "file",
										accept: ".txt,.md,.json,.csv,.pdf,.py,.ts,.tsx,.js",
										className: "hidden",
										onChange: handleFileUpload
									})]
								}),
								uploadFileName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-3 text-xs text-emerald-400 font-medium",
									children: [
										"✓ Selected: ",
										uploadFileName,
										" (",
										Math.round(uploadFileContent.length / 1024),
										" KB)"
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-medium text-neutral-400 mb-1",
							children: "Or paste text directly"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							rows: 4,
							value: uploadFileContent,
							onChange: (e) => {
								setUploadFileContent(e.target.value);
								if (!uploadFileName) setUploadFileName("Pasted-Notes.txt");
							},
							placeholder: "Paste research, meeting notes, project specs, or spreadsheet rows here…",
							className: "w-full rounded-2xl bg-neutral-900 border border-neutral-800 p-3 text-xs text-white placeholder:text-neutral-500 focus:border-neutral-600 focus:outline-none"
						})] })]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between rounded-2xl bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-2 rounded-full bg-emerald-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "truncate font-medium text-emerald-300",
										children: ["Logged in: ", connectedEmail || "Google Workspace"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleDisconnectGoogle,
									className: "inline-flex items-center gap-1 rounded-lg bg-neutral-900/80 px-2.5 py-1 text-[11px] font-medium text-neutral-300 hover:text-white transition",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Switch Account" })]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-2.5 size-4 text-neutral-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: searchQuery,
										onChange: (e) => setSearchQuery(e.target.value),
										onKeyDown: (e) => e.key === "Enter" && loadItemsForTab(activeTab),
										placeholder: `Search ${activeTab === "drive" ? "Google Drive files..." : activeTab === "sheets" ? "Google Sheets..." : "Gmail messages..."}`,
										className: "w-full rounded-full bg-neutral-900 border border-neutral-800 py-2 pl-9 pr-4 text-xs text-white placeholder:text-neutral-500 focus:border-neutral-600 focus:outline-none"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => loadItemsForTab(activeTab),
									disabled: isLoadingItems,
									className: "rounded-full bg-neutral-800 px-3.5 py-2 text-xs font-medium text-neutral-200 hover:bg-neutral-700 transition disabled:opacity-50",
									children: isLoadingItems ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : "Refresh"
								})]
							}),
							isLoadingItems ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-16 text-center text-xs text-neutral-400 flex flex-col items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-6 animate-spin text-neutral-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Loading from Google Workspace…" })]
							}) : activeTab === "drive" ? driveFiles.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "py-12 text-center text-xs text-neutral-500",
								children: "No files found in Google Drive. Try searching or create files in Drive."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-1.5",
								children: driveFiles.map((file) => {
									const selected = selectedIds.has(file.id);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										onClick: () => toggleSelect(file.id),
										className: `flex cursor-pointer items-center justify-between rounded-2xl p-3 border transition ${selected ? "bg-neutral-800/90 border-neutral-600" : "bg-neutral-900/70 border-neutral-800/60 hover:bg-neutral-800/40"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleDriveLogo, { className: "size-5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "truncate text-xs font-medium text-white",
													children: file.name
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] text-neutral-400 truncate",
													children: file.mimeType.replace("application/vnd.google-apps.", "")
												})]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `flex size-5 shrink-0 items-center justify-center rounded-full border transition ${selected ? "bg-white border-white text-black" : "border-neutral-600 bg-neutral-800"}`,
											children: selected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 stroke-[3]" })
										})]
									}, file.id);
								})
							}) : activeTab === "sheets" ? sheetsList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "py-12 text-center text-xs text-neutral-500",
								children: "No Google Spreadsheets found."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-1.5",
								children: sheetsList.map((sheet) => {
									const selected = selectedIds.has(sheet.id);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										onClick: () => toggleSelect(sheet.id),
										className: `flex cursor-pointer items-center justify-between rounded-2xl p-3 border transition ${selected ? "bg-neutral-800/90 border-neutral-600" : "bg-neutral-900/70 border-neutral-800/60 hover:bg-neutral-800/40"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleSheetsLogo, { className: "size-5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "truncate text-xs font-medium text-white",
													children: sheet.name
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] text-neutral-400",
													children: "Spreadsheet"
												})]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `flex size-5 shrink-0 items-center justify-center rounded-full border transition ${selected ? "bg-white border-white text-black" : "border-neutral-600 bg-neutral-800"}`,
											children: selected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 stroke-[3]" })
										})]
									}, sheet.id);
								})
							}) : activeTab === "gmail" ? gmailList.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "py-12 text-center text-xs text-neutral-500",
								children: "No Gmail messages found matching search."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-1.5",
								children: gmailList.map((msg) => {
									const selected = selectedIds.has(msg.id);
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										onClick: () => toggleSelect(msg.id),
										className: `flex cursor-pointer items-center justify-between rounded-2xl p-3 border transition ${selected ? "bg-neutral-800/90 border-neutral-600" : "bg-neutral-900/70 border-neutral-800/60 hover:bg-neutral-800/40"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-3 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GmailLogo, { className: "size-5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "truncate text-xs font-medium text-white",
													children: msg.subject
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[10px] text-neutral-400 truncate",
													children: [
														"From: ",
														msg.from,
														" • ",
														msg.snippet
													]
												})]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: `flex size-5 shrink-0 items-center justify-center rounded-full border transition ${selected ? "bg-white border-white text-black" : "border-neutral-600 bg-neutral-800"}`,
											children: selected && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 stroke-[3]" })
										})]
									}, msg.id);
								})
							}) : null
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-t border-blue-500/20 px-6 py-4 bg-[#081226]/90",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: onClose,
						className: "rounded-full px-4 py-2 text-xs font-medium text-blue-300/70 hover:text-white hover:bg-blue-600/20 transition cursor-pointer",
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: handleAddSelected,
						disabled: addingSources || (activeTab === "file" ? !uploadFileContent : selectedIds.size === 0),
						className: "flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 px-5 py-2 text-xs font-semibold text-white transition shadow-md shadow-blue-500/25 disabled:opacity-40 active:scale-95 cursor-pointer",
						children: addingSources ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }), "Adding Sources..."] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["Add ", activeTab === "file" ? "File" : `${selectedIds.size} Selected`] })
					})]
				})
			]
		})
	});
}
// src/components/projects/share-project-modal.tsx
function ShareProjectModal({ project, isOpen, onClose, onUpdated }) {
	const [email, setEmail] = (0, import_react.useState)("");
	const [isSharing, setIsSharing] = (0, import_react.useState)(false);
	const [isCopyingLink, setIsCopyingLink] = (0, import_react.useState)(false);
	const [linkCopied, setLinkCopied] = (0, import_react.useState)(false);
	const [shareUrl, setShareUrl] = (0, import_react.useState)(() => typeof window !== "undefined" ? `${window.location.origin}${withBasePath(`/shared/${encodeURIComponent(project.id)}`)}` : withBasePath(`/shared/${encodeURIComponent(project.id)}`));
	const [lastShareResult, setLastShareResult] = (0, import_react.useState)(null);
	if (!isOpen) return null;
	const senderName = getCurrentUserDisplayName();
	const senderEmail = getCurrentUserEmail();
	async function handleShareEmail(e) {
		e.preventDefault();
		const emails = email.split(/[,;\s]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
		if (emails.length === 0 || emails.some((em) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))) {
			toast.error("Please enter a valid email address.");
			return;
		}
		setIsSharing(true);
		try {
			let sentCount = 0;
			for (const em of emails) {
				const res = await shareProjectWithEmail(project.id, em);
				if (res.emailSent) sentCount++;
				setLastShareResult({
					email: em,
					emailSent: res.emailSent
				});
			}
			if (sentCount > 0) toast.success(`Project shared with ${emails.join(", ")} and email notification sent.`);
			else toast.success(`Project shared with ${emails.join(", ")}. It now appears in their "Shared with you" tab.`);
			setEmail("");
			onUpdated?.();
		} catch (err) {
			toast.error(err.message || "Failed to share project");
		} finally {
			setIsSharing(false);
		}
	}
	async function handleCopyShareLink() {
		setIsCopyingLink(true);
		try {
			const url = await enableProjectShareLink(project.id);
			setShareUrl(url);
			await navigator.clipboard?.writeText(url);
			setLinkCopied(true);
			toast.success("Shareable project link copied!");
			onUpdated?.();
			setTimeout(() => setLinkCopied(false), 2500);
		} catch (err) {
			toast.error(err?.message || "Could not copy share link");
		} finally {
			setIsCopyingLink(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex w-full max-w-md flex-col rounded-2xl bg-[#0c1938] border border-blue-500/30 text-white shadow-2xl shadow-blue-950 p-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between pb-4 border-b border-blue-500/20",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-300",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "size-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-semibold text-sm text-white",
								children: "Share Project"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-blue-200/80 truncate",
								children: project.title
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "rounded-lg p-1.5 text-blue-300 hover:bg-blue-600/20 hover:text-white transition cursor-pointer",
						"aria-label": "Close modal",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-5 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-blue-200/80 leading-relaxed",
							children: [
								"Invite people by email from",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-white",
									children: senderName
								}),
								" (",
								senderEmail,
								") or share a direct link so collaborators can access this project."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleShareEmail,
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-blue-200",
								children: "Invite People by Email"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-blue-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										value: email,
										onChange: (e) => setEmail(e.target.value),
										placeholder: "colleague@example.com",
										className: "w-full rounded-xl bg-[#070e20] border border-blue-500/30 py-2.5 pl-9 pr-3 text-xs text-white placeholder:text-blue-300/40 focus:border-blue-400 focus:outline-none"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: isSharing || !email.trim(),
									className: "rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2.5 text-xs font-semibold text-white transition disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0",
									children: isSharing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : "Send Invite"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-blue-200",
								children: "Direct Share Link"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 rounded-xl bg-[#070e20] border border-blue-500/30 p-1.5 pl-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, { className: "size-3.5 text-cyan-400 shrink-0" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] text-blue-200/85 truncate flex-1 select-all",
										children: shareUrl
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handleCopyShareLink,
										disabled: isCopyingLink,
										className: "inline-flex items-center gap-1.5 rounded-lg bg-cyan-600/25 hover:bg-cyan-600/40 border border-cyan-400/30 px-3 py-1.5 text-[11px] font-medium text-cyan-200 transition cursor-pointer shrink-0",
										children: isCopyingLink ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3 animate-spin" }) : linkCopied ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3 text-emerald-400" }), "Copied"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-3" }), "Copy Link"] })
									})
								]
							})]
						}),
						lastShareResult && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-4 shrink-0 mt-0.5 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Shared with ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: lastShareResult.email }),
								" under your name (",
								senderName,
								").",
								lastShareResult.emailSent ? " Email notification delivered." : " Added to their Shared with you tab."
							] })]
						}),
						project.sharedWith && project.sharedWith.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] font-medium text-blue-300 mb-2 flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "size-3.5 text-cyan-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"Shared with (",
								project.sharedWith.length,
								")"
							] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-1.5 max-h-36 overflow-y-auto pr-1",
							children: project.sharedWith.map((em, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between rounded-xl bg-[#070e20] border border-blue-500/20 px-3 py-2 text-xs text-blue-200",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: em
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] text-emerald-300/90 shrink-0 ml-2",
									children: "Collaborator"
								})]
							}, idx))
						})] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pt-3 border-t border-blue-500/20 flex justify-end",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "rounded-xl bg-blue-600/20 border border-blue-500/30 px-4 py-2 text-xs font-medium text-blue-200 hover:text-white hover:bg-blue-600/30 transition cursor-pointer whitespace-nowrap shrink-0",
						children: "Done"
					})
				})
			]
		})
	});
}
// src/components/projects/project-settings-modal.tsx
function ProjectSettingsModal({ project, isOpen, onClose, onUpdated }) {
	const [title, setTitle] = (0, import_react.useState)(project.title);
	const [description, setDescription] = (0, import_react.useState)(project.description || "");
	const [instructions, setInstructions] = (0, import_react.useState)(project.instructions || "");
	const [address, setAddress] = (0, import_react.useState)(project.address || getUserAddress());
	const [isSaving, setIsSaving] = (0, import_react.useState)(false);
	const [confirmingDelete, setConfirmingDelete] = (0, import_react.useState)(false);
	const [isDeleting, setIsDeleting] = (0, import_react.useState)(false);
	const navigate = useNavigate();
	if (!isOpen) return null;
	async function handleSave(e) {
		e.preventDefault();
		if (!title.trim()) return;
		setIsSaving(true);
		try {
			const updates = {
				title: title.trim(),
				description: description.trim(),
				instructions: instructions.trim(),
				address: address.trim()
			};
			if (address.trim()) setUserAddress(address.trim());
			await updateProject(project.id, updates);
			onUpdated({
				...project,
				...updates
			});
			toast.success("Project settings saved");
			onClose();
		} catch (err) {
			toast.error(err.message || "Failed to update project");
		} finally {
			setIsSaving(false);
		}
	}
	async function handleConfirmDelete() {
		setIsDeleting(true);
		try {
			await deleteProject(project.id);
			toast.success(`Deleted "${project.title}"`);
			onClose();
			navigate({ to: "/projects" });
		} catch (err) {
			toast.error(err.message || "Failed to delete project");
			setIsDeleting(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative flex w-full max-w-lg flex-col rounded-2xl bg-[#0c1938] border border-blue-500/30 text-white shadow-2xl shadow-blue-950 p-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between pb-4 border-b border-blue-500/20",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-9 items-center justify-center rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-300",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "size-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold text-sm text-white",
						children: "Project Settings"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-blue-200/80",
						children: "Configure instructions, address and details"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					className: "rounded-lg p-1.5 text-blue-300 hover:bg-blue-600/20 hover:text-white transition cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleSave,
				className: "py-4 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "block text-xs font-medium text-blue-200 mb-1.5",
						children: "Project Name"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						required: true,
						value: title,
						onChange: (e) => setTitle(e.target.value),
						className: "w-full rounded-xl bg-[#070e20] border border-blue-500/30 p-2.5 text-xs text-white placeholder:text-blue-300/40 focus:border-blue-400 focus:outline-none"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "block text-xs font-medium text-blue-200 mb-1.5",
						children: "Description (optional)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: description,
						onChange: (e) => setDescription(e.target.value),
						placeholder: "What is this project about?",
						className: "w-full rounded-xl bg-[#070e20] border border-blue-500/30 p-2.5 text-xs text-white placeholder:text-blue-300/40 focus:border-blue-400 focus:outline-none"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-medium text-blue-200",
							children: "Project Address / Location"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								const defaultAddr = getUserAddress();
								setAddress(defaultAddr);
								toast.success("Default address loaded!");
							},
							className: "text-[11px] text-amber-400 hover:underline flex items-center gap-1 font-medium cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "size-3 text-amber-400" }), " Auto-fill default address"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "text",
						value: address,
						onChange: (e) => setAddress(e.target.value),
						placeholder: "e.g. Indiranagar, Bengaluru, Karnataka 560038, India",
						className: "w-full rounded-xl bg-[#070e20] border border-blue-500/30 p-2.5 text-xs text-white placeholder:text-blue-300/40 focus:border-blue-400 focus:outline-none"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-medium text-blue-200 mb-1.5",
							children: "Custom Instructions for My AI"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							rows: 3,
							value: instructions,
							onChange: (e) => setInstructions(e.target.value),
							placeholder: "Provide specific guidelines, rules, tone, or context for My AI when chatting inside this project...",
							className: "w-full rounded-xl bg-[#070e20] border border-blue-500/30 p-3 text-xs text-white placeholder:text-blue-300/40 focus:border-blue-400 focus:outline-none"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] text-blue-300/60 mt-1",
							children: "My AI will follow these instructions during every conversation in this project."
						})
					] }),
					confirmingDelete ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 space-y-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-red-200",
							children: [
								"Delete ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-white",
									children: project.title
								}),
								" permanently? This cannot be undone."
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-end gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setConfirmingDelete(false),
								disabled: isDeleting,
								className: "rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white cursor-pointer whitespace-nowrap",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleConfirmDelete,
								disabled: isDeleting,
								className: "flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-500 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer whitespace-nowrap",
								children: [isDeleting ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Confirm Delete" })]
							})]
						})]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pt-2 flex items-center justify-between border-t border-blue-500/20",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setConfirmingDelete(true),
							className: "flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition cursor-pointer whitespace-nowrap shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delete Project" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onClose,
								className: "rounded-xl px-4 py-1.5 text-xs font-medium text-blue-300/70 hover:text-white hover:bg-blue-600/20 transition cursor-pointer whitespace-nowrap shrink-0",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "submit",
								disabled: isSaving || !title.trim(),
								className: "flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 px-5 py-2 text-xs font-semibold text-white transition active:scale-95 disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0",
								children: [isSaving ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Save" })]
							})]
						})]
					})
				]
			})]
		})
	});
}
// src/routes/_authenticated/projects.$projectId.tsx?tsr-split=component
function ProjectDetailPage() {
	const { projectId } = useParams({ from: "/_authenticated/projects/$projectId" });
	const navigate = useNavigate();
	const [project, setProject] = (0, import_react.useState)(null);
	const [activeTab, setActiveTab] = (0, import_react.useState)("chats");
	const [messages, setMessages] = (0, import_react.useState)([]);
	const [input, setInput] = (0, import_react.useState)("");
	const [sending, setSending] = (0, import_react.useState)(false);
	const [listening, setListening] = (0, import_react.useState)(false);
	const [menuOpen, setMenuOpen] = (0, import_react.useState)(false);
	const [aiEnabled, setAiEnabled] = (0, import_react.useState)(() => getProjectAiEnabled(projectId));
	const currentUserEmail = (0, import_react.useMemo)(() => getCurrentUserEmail(), []);
	const currentUserId = (0, import_react.useMemo)(() => getCurrentUserId(), []);
	const currentUserName = (0, import_react.useMemo)(() => {
		const clean = currentUserEmail.split("@")[0] || "User";
		return clean.charAt(0).toUpperCase() + clean.slice(1);
	}, [currentUserEmail]);
	const [addSourceOpen, setAddSourceOpen] = (0, import_react.useState)(false);
	const [shareOpen, setShareOpen] = (0, import_react.useState)(false);
	const [settingsOpen, setSettingsOpen] = (0, import_react.useState)(false);
	const [confirmAction, setConfirmAction] = (0, import_react.useState)(null);
	const [confirmBusy, setConfirmBusy] = (0, import_react.useState)(false);
	const scrollRef = (0, import_react.useRef)(null);
	const recognitionRef = (0, import_react.useRef)(null);
	const menuRef = (0, import_react.useRef)(null);
	const hasWebSpeechCapturedRef = (0, import_react.useRef)(false);
	const lastCapturedSpeechRef = (0, import_react.useRef)("");
	const preMicInputRef = (0, import_react.useRef)("");
	const askServerFn = useServerFn(sendProjectChatMessage);
	(0, import_react.useEffect)(() => {
		getProjectById(projectId).then((p) => {
			if (p) setProject(p);
		});
		setMessages(getLocalProjectMessages(projectId));
		setAiEnabled(getProjectAiEnabled(projectId));
		const unsubMsgs = subscribeToProjectMessages(projectId, (liveMsgs) => {
			setMessages(liveMsgs);
		});
		return () => {
			unsubMsgs();
		};
	}, [projectId]);
	(0, import_react.useEffect)(() => {
		function handleMsgsUpdated(e) {
			if (!e.detail?.projectId || e.detail.projectId === projectId) setMessages((prev) => deduplicateProjectMessages([...prev, ...getLocalProjectMessages(projectId)]));
		}
		function handleAiToggled(e) {
			if (!e.detail?.projectId || e.detail.projectId === projectId) setAiEnabled(e.detail.enabled);
		}
		function handleStorage() {
			setMessages(getLocalProjectMessages(projectId));
			setAiEnabled(getProjectAiEnabled(projectId));
		}
		window.addEventListener("myaipro_project_msgs_updated", handleMsgsUpdated);
		window.addEventListener("myaipro_project_ai_toggled", handleAiToggled);
		window.addEventListener("storage", handleStorage);
		return () => {
			window.removeEventListener("myaipro_project_msgs_updated", handleMsgsUpdated);
			window.removeEventListener("myaipro_project_ai_toggled", handleAiToggled);
			window.removeEventListener("storage", handleStorage);
		};
	}, [projectId]);
	(0, import_react.useEffect)(() => {
		if (activeTab === "chats") scrollRef.current?.scrollTo({
			top: scrollRef.current.scrollHeight,
			behavior: "smooth"
		});
	}, [
		messages,
		sending,
		activeTab
	]);
	(0, import_react.useEffect)(() => {
		function handleClickOutside(event) {
			if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false);
		}
		if (menuOpen) document.addEventListener("mousedown", handleClickOutside);
		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, [menuOpen]);
	const sourcesContext = (0, import_react.useMemo)(() => {
		if (!project?.sources || project.sources.length === 0) return "";
		return project.sources.map((s) => `[Source: ${s.type.toUpperCase()}] ${s.title}${s.snippet ? `\nContent summary: ${s.snippet.slice(0, 800)}` : ""}`).join("\n\n");
	}, [project?.sources]);
	async function handleSendMessage(overrideText) {
		const text = (overrideText ?? input).trim();
		if (!text || sending) return;
		if (activeTab !== "chats") setActiveTab("chats");
		setInput("");
		const msgId = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
		const senderMeta = {
			id: msgId,
			senderName: currentUserName,
			senderEmail: currentUserEmail,
			senderId: currentUserId
		};
		const userMsg = {
			id: msgId,
			role: "user",
			content: text,
			created_at: (/* @__PURE__ */ new Date()).toISOString(),
			senderName: currentUserName,
			senderEmail: currentUserEmail,
			senderId: currentUserId
		};
		setMessages((prev) => deduplicateProjectMessages([...prev, userMsg]));
		try {
			addProjectChatMessage(projectId, "user", text, senderMeta).catch(() => {});
		} catch {}
		if (!aiEnabled) return;
		setSending(true);
		let replyText = "";
		try {
			const history = messages.slice(-6).map((m) => ({
				role: m.role,
				content: m.content
			}));
			replyText = (await askServerFn({ data: {
				projectId,
				projectTitle: project?.title || "Project",
				projectInstructions: project?.instructions,
				sourcesContext,
				userMessage: text,
				conversationHistory: history
			} }))?.reply || "";
		} catch (err) {
			try {
				const guestId = localStorage.getItem("myaipro_guest_id") || "guest-user";
				const promptWithProject = `[Project Context: "${project?.title || "Project"}"]\n${text}`;
				const chatRes = await fetch(withBasePath("/api/chat"), {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						"x-guest-id": guestId
					},
					body: JSON.stringify({
						threadId: `proj-${projectId}`,
						messages: [{
							role: "user",
							content: promptWithProject
						}]
					})
				});
				if (chatRes.ok) {
					const chatData = await chatRes.json();
					replyText = chatData.content || chatData.message?.content || "";
				}
			} catch {}
		}
		if (!replyText) replyText = `Regarding your message: I've noted this for project "${project?.title || "Project"}". How can I assist further?`;
		try {
			const botMsg = await addProjectChatMessage(projectId, "assistant", replyText, { senderName: "My AI Assistant" });
			setMessages((prev) => {
				if (prev.some((m) => m.id === botMsg.id || m.role === "assistant" && m.content === replyText)) return prev;
				return [...prev, botMsg];
			});
		} catch {
			setMessages((prev) => [...prev, {
				id: `asst-${Date.now()}`,
				role: "assistant",
				content: replyText,
				senderName: "My AI Assistant",
				created_at: (/* @__PURE__ */ new Date()).toISOString()
			}]);
		} finally {
			setSending(false);
		}
	}
	async function handleVoiceInput() {
		if (listening) {
			if (recognitionRef.current) try {
				recognitionRef.current.stop();
			} catch {}
			setListening(false);
			return;
		}
		preMicInputRef.current = input.trim();
		hasWebSpeechCapturedRef.current = false;
		lastCapturedSpeechRef.current = "";
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: {
				echoCancellation: { ideal: true },
				noiseSuppression: { ideal: false },
				autoGainControl: { ideal: true }
			} });
			const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
			if (SR) try {
				const rec = new SR();
				rec.lang = navigator.language || "en-US";
				rec.interimResults = true;
				rec.continuous = true;
				rec.maxAlternatives = 1;
				recognitionRef.current = rec;
				rec.onresult = (evt) => {
					let full = "";
					for (let i = 0; i < evt.results.length; i++) {
						const seg = (evt.results[i][0]?.transcript || "").trim();
						if (seg) full = full ? `${full} ${seg}` : seg;
					}
					if (full) {
						hasWebSpeechCapturedRef.current = true;
						lastCapturedSpeechRef.current = full;
						const prefix = preMicInputRef.current;
						setInput(prefix ? `${prefix} ${full}` : full);
					}
				};
				rec.start();
			} catch {}
			let mimeType = "";
			for (const c of [
				"audio/webm;codecs=opus",
				"audio/webm",
				"audio/ogg;codecs=opus",
				"audio/mp4"
			]) if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(c)) {
				mimeType = c;
				break;
			}
			const mr = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
			const chunks = [];
			mr.ondataavailable = (e) => {
				if (e.data && e.data.size > 0) chunks.push(e.data);
			};
			mr.onstop = async () => {
				stream.getTracks().forEach((t) => t.stop());
				if (!hasWebSpeechCapturedRef.current && !lastCapturedSpeechRef.current && chunks.length > 0) {
					const blob = new Blob(chunks, { type: mr.mimeType || "audio/webm" });
					if (blob.size > 300) {
						const reader = new FileReader();
						reader.onload = async () => {
							const dataUrl = reader.result;
							try {
								const res = await fetch(withBasePath("/api/transcribe"), {
									method: "POST",
									headers: { "Content-Type": "application/json" },
									body: JSON.stringify({ audioDataUrl: dataUrl })
								});
								if (res.ok) {
									const cleanText = ((await res.json())?.transcript || "").trim();
									if (cleanText) {
										const prefix = preMicInputRef.current;
										setInput(prefix ? `${prefix} ${cleanText}` : cleanText);
										toast.success("Voice transcribed into project chat");
									}
								}
							} catch {}
						};
						reader.readAsDataURL(blob);
					}
				}
			};
			mr.start(250);
			setListening(true);
			toast.info("Listening — Speak your question, tap mic to finish");
		} catch {
			toast.error("Microphone permission required for voice recording.");
			setListening(false);
		}
	}
	function speakText(text) {
		if (typeof window === "undefined" || !("speechSynthesis" in window)) {
			toast.error("Speech synthesis not supported.");
			return;
		}
		window.speechSynthesis.cancel();
		const clean = text.replace(/```[\s\S]*?```/g, "Code block omitted.").replace(/[*_#`~[\]()]/g, "").slice(0, 500);
		const u = new SpeechSynthesisUtterance(clean);
		u.rate = 1.05;
		window.speechSynthesis.speak(u);
	}
	async function handleRemoveSource(sourceId) {
		const target = project?.sources?.find((s) => s.id === sourceId);
		setConfirmAction({
			type: "remove_source",
			sourceId,
			title: target?.title || "this source"
		});
	}
	async function executeConfirmAction() {
		if (!confirmAction) return;
		setConfirmBusy(true);
		try {
			if (confirmAction.type === "remove_source") {
				await removeSourceFromProject(projectId, confirmAction.sourceId);
				setProject((prev) => prev ? {
					...prev,
					sources: (prev.sources || []).filter((s) => s.id !== confirmAction.sourceId)
				} : null);
				toast.success("Source removed");
				setConfirmAction(null);
			} else if (confirmAction.type === "delete_project") {
				await deleteProject(projectId);
				toast.success(`Deleted "${project?.title || "project"}"`);
				setConfirmAction(null);
				navigate({ to: "/projects" });
			}
		} catch (err) {
			toast.error(err?.message || "Action failed");
		} finally {
			setConfirmBusy(false);
		}
	}
	function renderSourceIcon(type) {
		switch (type) {
			case "drive": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleDriveLogo, { className: "size-6 shrink-0" });
			case "sheet": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleSheetsLogo, { className: "size-6 shrink-0" });
			case "gmail": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GmailLogo, { className: "size-6 shrink-0" });
			default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, { className: "size-5 text-neutral-400 shrink-0" });
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative flex h-[100dvh] w-full flex-col bg-[#070e20] text-blue-100 font-sans overflow-hidden",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-none absolute inset-0 overflow-hidden z-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute top-0 left-1/3 size-[420px] rounded-full bg-blue-600/10 blur-[140px]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute bottom-10 right-10 size-[360px] rounded-full bg-indigo-600/10 blur-[140px]" })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between px-4 bg-[#081226]/90 backdrop-blur-md border-b border-blue-500/20",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => navigate({ to: "/projects" }),
						className: "flex size-10 items-center justify-center rounded-full bg-blue-600/20 border border-blue-500/30 text-blue-200 hover:text-white hover:bg-blue-600/30 transition active:scale-95 cursor-pointer",
						"aria-label": "Back to projects",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-5" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col items-center min-w-0 max-w-[260px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-base font-semibold text-white truncate w-full text-center",
							children: project?.title || "Project"
						}), project?.sharedByName && project.sharedByEmail?.toLowerCase() !== currentUserEmail.toLowerCase() ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[11px] text-cyan-300 truncate max-w-full",
							children: ["Shared by ", project.sharedByName]
						}) : project?.address && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1 text-[10px] text-blue-300/70 truncate max-w-full",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "size-2.5 text-amber-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: project.address
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						ref: menuRef,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setMenuOpen(!menuOpen),
							className: "flex size-10 items-center justify-center rounded-full bg-blue-600/20 border border-blue-500/30 text-blue-200 hover:text-white hover:bg-blue-600/30 transition active:scale-95 cursor-pointer",
							"aria-label": "Project options",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EllipsisVertical, { className: "size-5" })
						}), menuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute right-0 top-full mt-2 w-60 rounded-2xl border border-blue-500/30 bg-[#0c1938] p-1.5 shadow-2xl shadow-blue-950 z-50 animate-in fade-in zoom-in-95 duration-150",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => {
										const nextState = !aiEnabled;
										setAiEnabled(nextState);
										setProjectAiEnabled(projectId, nextState);
										setMenuOpen(false);
										if (!nextState) toast.success("AI is now turned OFF. You can chat with your team & friends!");
										else toast.success("AI Assistant turned ON. AI will respond to queries.");
									},
									className: "flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-blue-600/20 transition text-left cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2.5",
										children: [aiEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BotOff, { className: "size-4 text-amber-400" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bot, { className: "size-4 text-emerald-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: aiEnabled ? "Turn off AI (Team only)" : "Turn on AI Assistant" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: cn("text-[10px] px-1.5 py-0.5 rounded-full font-bold", aiEnabled ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"),
										children: aiEnabled ? "ON" : "OFF"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "my-1 border-t border-blue-500/20" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => {
										setMenuOpen(false);
										setShareOpen(true);
									},
									className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-blue-600/20 transition text-left cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "size-4 text-blue-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Share project" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => {
										setMenuOpen(false);
										setAddSourceOpen(true);
									},
									className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-blue-600/20 transition text-left cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4 text-blue-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add sources" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => {
										setMenuOpen(false);
										setSettingsOpen(true);
									},
									className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-blue-600/20 transition text-left cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, { className: "size-4 text-blue-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Project settings" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "my-1 border-t border-blue-500/20" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => {
										setMenuOpen(false);
										setConfirmAction({ type: "delete_project" });
									},
									className: "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-red-400 hover:bg-red-500/15 hover:text-red-300 transition text-left cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delete project" })]
								})
							]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative z-10 flex items-center justify-between px-4 pt-3 pb-2 border-b border-blue-500/20 bg-[#081226]/80 backdrop-blur-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 rounded-full bg-[#0c1938] border border-blue-500/25 p-1 shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setActiveTab("chats"),
						className: `rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${activeTab === "chats" ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm" : "text-blue-300/70 hover:text-white"}`,
						children: "Chats"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setActiveTab("sources"),
						className: `flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap ${activeTab === "sources" ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm" : "text-blue-300/70 hover:text-white"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sources" }), project?.sources && project.sources.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex size-4 items-center justify-center rounded-full bg-blue-500/30 text-[10px] text-cyan-300 font-medium tabular-nums",
							children: project.sources.length
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => {
						const next = !aiEnabled;
						setAiEnabled(next);
						setProjectAiEnabled(projectId, next);
						if (!next) toast.success("AI turned OFF. You are chatting with your team & friends!");
						else toast.success("AI assistant enabled.");
					},
					className: cn("flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold border transition cursor-pointer", aiEnabled ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20" : "bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20"),
					title: aiEnabled ? "Click to turn off AI" : "Click to turn on AI",
					children: aiEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-1.5 rounded-full bg-emerald-400 animate-pulse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "AI Active" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BotOff, { className: "size-3 text-amber-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Team Chat (AI Off)" })] })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "relative z-10 flex-1 overflow-y-auto flex flex-col",
				children: activeTab === "chats" ? messages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "my-auto flex flex-col items-center justify-center text-center px-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex size-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white mb-4 shadow-lg shadow-blue-500/30",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, { className: "size-7" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-semibold text-white mb-1.5",
							children: "No chats yet"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-blue-200/80",
							children: !aiEnabled ? "Chat with your team and friends. AI is currently turned off." : "Start chatting below with project context"
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					ref: scrollRef,
					className: "flex-1 overflow-y-auto px-4 py-6 space-y-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "max-w-2xl mx-auto w-full space-y-4",
						children: [
							!aiEnabled && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-amber-500/10 border border-amber-500/30 p-3 flex items-center justify-between gap-3 text-xs text-amber-200 shadow-sm animate-in fade-in duration-150",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BotOff, { className: "size-4 text-amber-400 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold text-amber-300",
										children: "Team Chat Mode Active"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-amber-200/80",
										children: "AI is turned off. Whatever you chat here is shared with your team and friends without AI responding."
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => {
										setAiEnabled(true);
										setProjectAiEnabled(projectId, true);
										toast.success("AI Assistant re-enabled");
									},
									className: "shrink-0 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 px-2.5 py-1 text-[11px] font-bold cursor-pointer transition",
									children: "Turn on AI"
								})]
							}),
							messages.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `flex items-center gap-1.5 mb-1 px-1 text-[11px] ${m.role === "user" ? "justify-end text-blue-200/70" : "text-cyan-300/80"}`,
										children: [m.role === "assistant" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bot, { className: "size-3 text-cyan-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-cyan-300",
											children: "My AI"
										})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "flex size-4 items-center justify-center rounded-full bg-blue-600 text-[9px] font-bold text-white uppercase shadow-xs",
											children: (m.senderName || m.senderEmail || "U")[0]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium text-blue-200",
											children: m.senderEmail && m.senderEmail.toLowerCase() === currentUserEmail.toLowerCase() ? "You" : m.senderName || (m.senderEmail ? m.senderEmail.split("@")[0] : "Team Member")
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] text-blue-300/40",
											children: new Date(m.created_at).toLocaleTimeString([], {
												hour: "2-digit",
												minute: "2-digit"
											})
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: `max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-relaxed ${m.role === "user" ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-md shadow-md shadow-blue-500/25" : "bg-[#0c1938] text-blue-100 rounded-tl-md border border-blue-500/30 shadow-md"}`,
										children: m.role === "user" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "whitespace-pre-wrap text-white",
											children: m.content
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RichMessage, {
											content: m.content,
											variant: "dark"
										})
									}),
									m.role === "assistant" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-center gap-2 mt-1.5 pl-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											onClick: () => speakText(m.content),
											className: "flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] text-blue-300/70 hover:text-white hover:bg-blue-600/20 transition cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { className: "size-3" }), " Listen"]
										})
									})
								]
							}, m.id)),
							sending && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-xs text-blue-300 pl-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "inline-flex size-2 animate-pulse rounded-full bg-blue-400 shadow-[0_0_8px_#3b82f6]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "My AI is thinking with project context…" })]
							})
						]
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto px-4 py-6",
					children: !project?.sources || project.sources.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "my-auto flex flex-col items-center justify-center text-center px-4 py-16",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-center gap-3 mb-6",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex size-14 items-center justify-center rounded-2xl bg-[#0c1938] p-2.5 shadow-md border border-blue-500/30",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlackLogo, { className: "size-8" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex size-14 items-center justify-center rounded-2xl bg-[#0c1938] p-2.5 shadow-md border border-blue-500/30",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GoogleDriveLogo, { className: "size-8" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex size-14 items-center justify-center rounded-2xl bg-[#0c1938] p-2.5 shadow-md border border-blue-500/30",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, { className: "size-7 text-blue-300" })
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-lg font-semibold text-white mb-2",
								children: "Give My AI more context"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "max-w-xs text-xs text-blue-200/80 leading-relaxed mb-6",
								children: "Upload Sources to give My AI deeper context about your project."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setAddSourceOpen(true),
								className: "rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 px-8 py-2.5 text-xs font-semibold text-white transition shadow-lg shadow-blue-500/30 active:scale-95 cursor-pointer",
								children: "Add"
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "max-w-2xl mx-auto w-full space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between pb-2 border-b border-blue-500/20",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "text-xs font-semibold text-blue-300 uppercase tracking-wider",
								children: [
									"Connected Sources (",
									project.sources.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setAddSourceOpen(true),
								className: "flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-blue-500/25 hover:from-blue-500 hover:to-indigo-500 transition cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add Source" })]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2",
							children: project.sources.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between rounded-2xl bg-[#0c1938] p-4 border border-blue-500/25 hover:border-blue-400/50 shadow-md gap-3 group transition",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "p-1 mt-0.5",
										children: renderSourceIcon(s.type)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
													className: "truncate text-xs font-semibold text-white",
													children: s.title
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "rounded-md bg-blue-500/20 border border-blue-400/30 px-1.5 py-0.5 text-[9px] uppercase font-bold text-blue-300",
													children: s.type
												})]
											}),
											s.snippet && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-blue-200/80 line-clamp-2 mt-1 leading-relaxed",
												children: s.snippet
											}),
											s.link && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
												href: s.link,
												target: "_blank",
												rel: "noreferrer",
												className: "inline-flex items-center gap-1 text-[10px] text-blue-400 hover:underline mt-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open in Google" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-2.5" })]
											})
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => handleRemoveSource(s.id),
									className: "rounded-lg p-1.5 text-blue-400/60 hover:text-red-400 hover:bg-red-500/10 transition opacity-80 group-hover:opacity-100 cursor-pointer",
									title: "Remove source",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" })
								})]
							}, s.id))
						})]
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "relative z-15 shrink-0 px-4 pb-6 pt-2 bg-gradient-to-t from-[#070e20] via-[#070e20] to-transparent",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-xl flex items-center gap-2 rounded-full bg-[#0c1938] p-1.5 pl-3 border border-blue-500/30 focus-within:border-blue-400 focus-within:ring-1 focus-within:ring-blue-400 transition shadow-2xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setAddSourceOpen(true),
							className: "flex size-8 shrink-0 items-center justify-center rounded-full text-blue-300 hover:text-white hover:bg-blue-600/20 transition cursor-pointer",
							title: "Add Google Drive, Sheets, Gmail or File",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "text",
							value: input,
							onChange: (e) => setInput(e.target.value),
							onKeyDown: (e) => e.key === "Enter" && !e.shiftKey && handleSendMessage(),
							placeholder: activeTab === "sources" ? "Ask about these sources…" : !aiEnabled ? "Chat with your team & friends (AI is turned off)..." : "Type a message or ask My AI with project context...",
							className: "flex-1 bg-transparent py-2 px-1 text-sm text-white placeholder:text-blue-300/40 outline-none"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: handleVoiceInput,
							className: `flex size-8 shrink-0 items-center justify-center rounded-full transition cursor-pointer ${listening ? "bg-red-500 text-white animate-pulse" : "text-blue-300 hover:text-white hover:bg-blue-600/20"}`,
							title: "Voice input",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "size-4" })
						}),
						input.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => handleSendMessage(),
							disabled: sending,
							className: "flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-500 hover:to-indigo-500 transition shadow-md shadow-blue-500/25 active:scale-95 disabled:opacity-50 cursor-pointer",
							title: "Send message",
							children: sending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "size-4" })
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								if (messages.length > 0) {
									const last = [...messages].reverse().find((m) => m.role === "assistant");
									if (last) speakText(last.content);
								} else handleSendMessage("Hello! Can you summarize what we can do in this project?");
							},
							className: "flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-500 hover:to-indigo-500 transition shadow-md shadow-blue-500/25 active:scale-95 cursor-pointer",
							title: "Audio assistant",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioWaveform, { className: "size-4" })
						})
					]
				})
			}),
			addSourceOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AddSourceModal, {
				projectId,
				isOpen: addSourceOpen,
				onClose: () => setAddSourceOpen(false),
				onSourceAdded: (newSrc) => {
					setProject((prev) => prev ? {
						...prev,
						sources: [newSrc, ...prev.sources || []]
					} : null);
				}
			}),
			shareOpen && project && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareProjectModal, {
				project,
				isOpen: shareOpen,
				onClose: () => setShareOpen(false),
				onUpdated: () => {
					getProjectById(projectId).then((p) => p && setProject(p));
				}
			}),
			settingsOpen && project && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjectSettingsModal, {
				project,
				isOpen: settingsOpen,
				onClose: () => setSettingsOpen(false),
				onUpdated: (up) => setProject(up)
			}),
			confirmAction && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-sm rounded-2xl border border-blue-500/30 bg-[#0c1938] p-5 text-white shadow-2xl space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-semibold text-white",
							children: confirmAction.type === "delete_project" ? "Delete Project" : "Remove Source"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-blue-200/80 leading-relaxed",
							children: confirmAction.type === "delete_project" ? `Are you sure you want to permanently delete "${project?.title || "this project"}"?` : `Remove "${confirmAction.title}" from this project?`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-end gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: confirmBusy,
								onClick: () => setConfirmAction(null),
								className: "rounded-xl border border-blue-500/30 px-4 py-2 text-xs font-medium text-blue-200 hover:text-white cursor-pointer whitespace-nowrap",
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: confirmBusy,
								onClick: executeConfirmAction,
								className: "flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer whitespace-nowrap",
								children: [confirmBusy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-3.5 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: confirmAction.type === "delete_project" ? "Delete Project" : "Remove" })]
							})]
						})
					]
				})
			})
		]
	});
}
export { ProjectDetailPage as component };
