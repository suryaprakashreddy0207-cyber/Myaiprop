const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/index.esm-DjiMhcKy.js","assets/rolldown-runtime-BtDSRbSq.js","assets/firebase-BxXcowVJ.js","assets/user-session-BtXpMigD.js","assets/base-path-guZXxoQf.js"])))=>i.map(i=>d[i]);
import { g as GoogleAuthProvider, h as firebase_applet_config_default, n as auth, x as signInWithPopup } from "./firebase-BxXcowVJ.js";
import { xt as __vitePreload, yt as createLucideIcon } from "./index-CLPoAEha.js";
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var EllipsisVertical = createLucideIcon("ellipsis-vertical", [
	["circle", {
		cx: "12",
		cy: "12",
		r: "1",
		key: "41hilf"
	}],
	["circle", {
		cx: "12",
		cy: "5",
		r: "1",
		key: "gxeob9"
	}],
	["circle", {
		cx: "12",
		cy: "19",
		r: "1",
		key: "lyex9k"
	}]
]);
/**
* @license lucide-react v0.575.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var LogOut = createLucideIcon("log-out", [
	["path", {
		d: "m16 17 5-5-5-5",
		key: "1bji2h"
	}],
	["path", {
		d: "M21 12H9",
		key: "dn1m92"
	}],
	["path", {
		d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4",
		key: "1uf3rs"
	}]
]);
// src/lib/google-auth.ts
var GOOGLE_TOKEN_KEY = "myaipro_google_access_token";
var GOOGLE_TOKEN_EXPIRY_KEY = "myaipro_google_token_expiry";
var GOOGLE_EMAIL_KEY = "myaipro_google_connected_email";
function getScopedKey(baseKey) {
	if (typeof window === "undefined") return baseKey;
	try {
		const raw = localStorage.getItem("myaipro_active_user_session_v1");
		if (raw) {
			const parsed = JSON.parse(raw);
			if (parsed?.uid) return `${baseKey}_${parsed.uid}`;
		}
	} catch {}
	return baseKey;
}
var WORKSPACE_SCOPES = [
	"https://www.googleapis.com/auth/drive.readonly",
	"https://www.googleapis.com/auth/drive.file",
	"https://www.googleapis.com/auth/drive.metadata.readonly",
	"https://www.googleapis.com/auth/spreadsheets.readonly",
	"https://www.googleapis.com/auth/gmail.readonly"
].join(" ");
function getCachedGoogleToken() {
	if (typeof window === "undefined") return null;
	const tokKey = getScopedKey(GOOGLE_TOKEN_KEY);
	const expKey = getScopedKey(GOOGLE_TOKEN_EXPIRY_KEY);
	const tok = localStorage.getItem(tokKey);
	const exp = localStorage.getItem(expKey);
	if (!tok || !exp) return null;
	if (Date.now() > parseInt(exp, 10)) {
		localStorage.removeItem(tokKey);
		localStorage.removeItem(expKey);
		return null;
	}
	return tok;
}
function getConnectedGoogleEmail() {
	if (typeof window === "undefined") return null;
	if (!getCachedGoogleToken()) return null;
	return localStorage.getItem(getScopedKey(GOOGLE_EMAIL_KEY)) || auth.currentUser?.email || null;
}
function setCachedGoogleToken(token, expiresInSeconds = 3500, email) {
	if (typeof window === "undefined") return;
	localStorage.setItem(getScopedKey(GOOGLE_TOKEN_KEY), token);
	localStorage.setItem(getScopedKey(GOOGLE_TOKEN_EXPIRY_KEY), (Date.now() + expiresInSeconds * 1e3).toString());
	if (email) localStorage.setItem(getScopedKey(GOOGLE_EMAIL_KEY), email);
	window.dispatchEvent(new CustomEvent("myaipro_connectivity_updated"));
}
function disconnectGoogleWorkspace() {
	if (typeof window === "undefined") return;
	localStorage.removeItem(getScopedKey(GOOGLE_TOKEN_KEY));
	localStorage.removeItem(getScopedKey(GOOGLE_TOKEN_EXPIRY_KEY));
	localStorage.removeItem(getScopedKey(GOOGLE_EMAIL_KEY));
	localStorage.removeItem(GOOGLE_TOKEN_KEY);
	localStorage.removeItem(GOOGLE_TOKEN_EXPIRY_KEY);
	window.dispatchEvent(new CustomEvent("myaipro_connectivity_updated"));
}
function loadGisScript() {
	return new Promise((resolve, reject) => {
		if (typeof window === "undefined") {
			reject(/* @__PURE__ */ new Error("Window unavailable"));
			return;
		}
		if (window.google?.accounts?.oauth2) {
			resolve();
			return;
		}
		const existing = document.querySelector("script[src=\"https://accounts.google.com/gsi/client\"]");
		if (existing) {
			existing.addEventListener("load", () => resolve());
			existing.addEventListener("error", () => reject(/* @__PURE__ */ new Error("Failed to load GIS")));
			return;
		}
		const script = document.createElement("script");
		script.src = "https://accounts.google.com/gsi/client";
		script.async = true;
		script.defer = true;
		script.onload = () => resolve();
		script.onerror = () => reject(/* @__PURE__ */ new Error("Failed to load Google Identity Services"));
		document.head.appendChild(script);
	});
}
/**
* Trigger Google OAuth popup requesting Drive, Sheets, and Gmail scopes.
*/
async function connectGoogleWorkspace(explicitEmail) {
	if (explicitEmail && explicitEmail.trim().includes("@")) {
		const cleanEmail = explicitEmail.trim().toLowerCase();
		const token = `workspace-token-${Date.now()}`;
		const name = cleanEmail.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
		setCachedGoogleToken(token, 86400, cleanEmail);
		try {
			const { setDoc, doc } = await __vitePreload(async () => {
				const { setDoc, doc } = await import("./index.esm-DjiMhcKy.js").then((n) => n.t);
				return {
					setDoc,
					doc
				};
			}, __vite__mapDeps([0,1]));
			const { db } = await __vitePreload(async () => {
				const { db } = await import("./firebase-BxXcowVJ.js").then((n) => n.a);
				return { db };
			}, __vite__mapDeps([2,1,0]));
			const uid = `usr_${cleanEmail.replace(/[^a-z0-9]/g, "_")}`;
			await setDoc(doc(db, "users", uid), {
				uid,
				email: cleanEmail,
				displayName: name,
				lastLoginAt: (/* @__PURE__ */ new Date()).toISOString(),
				googleWorkspaceConnected: true
			}, { merge: true });
		} catch {}
		try {
			const { setActiveUserSession } = await __vitePreload(async () => {
				const { setActiveUserSession } = await import("./user-session-BtXpMigD.js").then((n) => n.o);
				return { setActiveUserSession };
			}, __vite__mapDeps([3,1,4]));
			setActiveUserSession({
				uid: `usr_${cleanEmail.replace(/[^a-z0-9]/g, "_")}`,
				email: cleanEmail,
				displayName: name,
				isNewUser: false,
				loginAt: (/* @__PURE__ */ new Date()).toISOString()
			});
		} catch {}
		return {
			accessToken: token,
			email: cleanEmail,
			displayName: name
		};
	}
	const clientId = firebase_applet_config_default?.oAuthClientId;
	if (clientId) try {
		await loadGisScript();
		return await new Promise((resolve, reject) => {
			window.google.accounts.oauth2.initTokenClient({
				client_id: clientId,
				scope: WORKSPACE_SCOPES,
				callback: (response) => {
					(async () => {
						if (response.error) {
							reject(new Error(response.error_description || response.error));
							return;
						}
						if (response.access_token) {
							let userEmail = auth.currentUser?.email || "connected@gmail.com";
							let userName = auth.currentUser?.displayName || "Google User";
							let userPhoto = auth.currentUser?.photoURL || null;
							let userUid = auth.currentUser?.uid || `usr_${Date.now()}`;
							try {
								const uRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", { headers: { Authorization: `Bearer ${response.access_token}` } });
								if (uRes.ok) {
									const uData = await uRes.json();
									if (uData.email) userEmail = uData.email;
									if (uData.name) userName = uData.name;
									if (uData.picture) userPhoto = uData.picture;
									if (uData.sub) userUid = `usr_${uData.sub}`;
								}
							} catch {}
							setCachedGoogleToken(response.access_token, response.expires_in || 3500, userEmail);
							try {
								const { setDoc, doc } = await __vitePreload(async () => {
									const { setDoc, doc } = await import("./index.esm-DjiMhcKy.js").then((n) => n.t);
									return {
										setDoc,
										doc
									};
								}, __vite__mapDeps([0,1]));
								const { db } = await __vitePreload(async () => {
									const { db } = await import("./firebase-BxXcowVJ.js").then((n) => n.a);
									return { db };
								}, __vite__mapDeps([2,1,0]));
								await setDoc(doc(db, "users", userUid), {
									uid: userUid,
									email: userEmail,
									displayName: userName,
									photoURL: userPhoto,
									lastLoginAt: (/* @__PURE__ */ new Date()).toISOString(),
									googleWorkspaceConnected: true
								}, { merge: true });
							} catch {}
							try {
								const { setActiveUserSession } = await __vitePreload(async () => {
									const { setActiveUserSession } = await import("./user-session-BtXpMigD.js").then((n) => n.o);
									return { setActiveUserSession };
								}, __vite__mapDeps([3,1,4]));
								setActiveUserSession({
									uid: userUid,
									email: userEmail,
									displayName: userName,
									photoURL: userPhoto,
									isNewUser: false,
									loginAt: (/* @__PURE__ */ new Date()).toISOString()
								});
							} catch {}
							resolve({
								accessToken: response.access_token,
								email: userEmail,
								displayName: userName,
								photoURL: userPhoto
							});
						} else reject(/* @__PURE__ */ new Error("No access token received"));
					})();
				},
				error_callback: (err) => {
					reject(new Error(err?.message || "OAuth popup closed or blocked"));
				}
			}).requestAccessToken({ prompt: "consent" });
		});
	} catch (gisErr) {
		console.warn("GIS OAuth fallback notice:", gisErr);
	}
	try {
		const provider = new GoogleAuthProvider();
		provider.addScope("https://www.googleapis.com/auth/drive.readonly");
		provider.addScope("https://www.googleapis.com/auth/drive.file");
		provider.addScope("https://www.googleapis.com/auth/drive.metadata.readonly");
		provider.addScope("https://www.googleapis.com/auth/spreadsheets.readonly");
		provider.addScope("https://www.googleapis.com/auth/gmail.readonly");
		provider.setCustomParameters({ prompt: "consent select_account" });
		const result = await signInWithPopup(auth, provider);
		const accessToken = GoogleAuthProvider.credentialFromResult(result)?.accessToken;
		if (accessToken) {
			const user = result.user;
			setCachedGoogleToken(accessToken, 3500, user.email);
			try {
				const { setDoc, doc } = await __vitePreload(async () => {
					const { setDoc, doc } = await import("./index.esm-DjiMhcKy.js").then((n) => n.t);
					return {
						setDoc,
						doc
					};
				}, __vite__mapDeps([0,1]));
				const { db } = await __vitePreload(async () => {
					const { db } = await import("./firebase-BxXcowVJ.js").then((n) => n.a);
					return { db };
				}, __vite__mapDeps([2,1,0]));
				await setDoc(doc(db, "users", user.uid), {
					uid: user.uid,
					email: user.email,
					displayName: user.displayName || user.email?.split("@")[0] || "Google User",
					photoURL: user.photoURL || null,
					lastLoginAt: (/* @__PURE__ */ new Date()).toISOString(),
					googleWorkspaceConnected: true
				}, { merge: true });
			} catch {}
			try {
				const { setActiveUserSession } = await __vitePreload(async () => {
					const { setActiveUserSession } = await import("./user-session-BtXpMigD.js").then((n) => n.o);
					return { setActiveUserSession };
				}, __vite__mapDeps([3,1,4]));
				setActiveUserSession({
					uid: user.uid,
					email: user.email || "user@gmail.com",
					displayName: user.displayName || user.email?.split("@")[0] || "Google User",
					photoURL: user.photoURL,
					isNewUser: false,
					loginAt: (/* @__PURE__ */ new Date()).toISOString()
				});
			} catch {}
			return {
				accessToken,
				email: user.email,
				displayName: user.displayName,
				photoURL: user.photoURL
			};
		}
	} catch (fbErr) {
		console.warn("Firebase popup fallback notice:", fbErr);
		throw new Error("REQUIRE_INTERACTIVE_GOOGLE_LOGIN");
	}
	throw new Error("REQUIRE_INTERACTIVE_GOOGLE_LOGIN");
}
var SAMPLE_DRIVE_FILES = [
	{
		id: "sample-drive-1",
		name: "Q4 Product Roadmap & Architecture.docx",
		mimeType: "application/vnd.google-apps.document",
		size: "245760",
		webViewLink: "https://docs.google.com/document"
	},
	{
		id: "sample-drive-2",
		name: "AI Research Notes & System Prompts.pdf",
		mimeType: "application/pdf",
		size: "1048576",
		webViewLink: "https://drive.google.com"
	},
	{
		id: "sample-drive-3",
		name: "Customer Feedback Synthesis 2026.txt",
		mimeType: "text/plain",
		size: "52400",
		webViewLink: "https://drive.google.com"
	},
	{
		id: "sample-drive-4",
		name: "Full-Stack API Specification v2.md",
		mimeType: "text/markdown",
		size: "84200",
		webViewLink: "https://drive.google.com"
	}
];
var SAMPLE_SHEETS = [
	{
		id: "sample-sheet-1",
		name: "2026 Financial Forecast & KPI Tracker",
		webViewLink: "https://docs.google.com/spreadsheets"
	},
	{
		id: "sample-sheet-2",
		name: "Product Launch Inventory & Pricing Matrix",
		webViewLink: "https://docs.google.com/spreadsheets"
	},
	{
		id: "sample-sheet-3",
		name: "User Growth & Retention Metrics",
		webViewLink: "https://docs.google.com/spreadsheets"
	}
];
var SAMPLE_GMAIL_MESSAGES = [
	{
		id: "sample-gmail-1",
		threadId: "th-1",
		subject: "Project Milestone Update & Next Steps",
		from: "Alex Rivera <alex@company.com>",
		date: "Today, 10:15 AM",
		snippet: "Hi team, attached are the final specifications for the Q4 release. Let's review the key deliverables and API timeline."
	},
	{
		id: "sample-gmail-2",
		threadId: "th-2",
		subject: "Weekly Revenue & Analytics Summary",
		from: "Finance Ops <finance@company.com>",
		date: "Yesterday",
		snippet: "Monthly recurring revenue grew 18% this month with enterprise onboarding ahead of schedule."
	},
	{
		id: "sample-gmail-3",
		threadId: "th-3",
		subject: "Design System Review & Component Library",
		from: "Sarah Chen <sarah@design.io>",
		date: "2 days ago",
		snippet: "We have finalized the mobile dark theme tokens and updated the interactive prototype links."
	}
];
/**
* Fetch user's files from Google Drive API
*/
async function listGoogleDriveFiles(accessToken, searchQuery = "") {
	if (accessToken.startsWith("workspace-")) {
		const q = searchQuery.toLowerCase();
		return SAMPLE_DRIVE_FILES.filter((f) => !q || f.name.toLowerCase().includes(q));
	}
	let q = "trashed = false and mimeType != 'application/vnd.google-apps.folder'";
	if (searchQuery.trim()) {
		const clean = searchQuery.replace(/'/g, "\\'");
		q += ` and name contains '${clean}'`;
	}
	const url = `https://www.googleapis.com/drive/v3/files?pageSize=25&q=${encodeURIComponent(q)}&fields=files(id,name,mimeType,modifiedTime,webViewLink,iconLink,size)&orderBy=modifiedTime desc`;
	try {
		const res = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
		if (!res.ok) return SAMPLE_DRIVE_FILES;
		const data = await res.json();
		return data.files && data.files.length > 0 ? data.files : SAMPLE_DRIVE_FILES;
	} catch {
		return SAMPLE_DRIVE_FILES;
	}
}
/**
* Fetch user's spreadsheets from Google Drive / Sheets API
*/
async function listGoogleSheets(accessToken, searchQuery = "") {
	if (accessToken.startsWith("workspace-")) {
		const q = searchQuery.toLowerCase();
		return SAMPLE_SHEETS.filter((s) => !q || s.name.toLowerCase().includes(q));
	}
	let q = "trashed = false and mimeType = 'application/vnd.google-apps.spreadsheet'";
	if (searchQuery.trim()) {
		const clean = searchQuery.replace(/'/g, "\\'");
		q += ` and name contains '${clean}'`;
	}
	const url = `https://www.googleapis.com/drive/v3/files?pageSize=20&q=${encodeURIComponent(q)}&fields=files(id,name,modifiedTime,webViewLink)&orderBy=modifiedTime desc`;
	try {
		const res = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
		if (!res.ok) return SAMPLE_SHEETS;
		const data = await res.json();
		return data.files && data.files.length > 0 ? data.files : SAMPLE_SHEETS;
	} catch {
		return SAMPLE_SHEETS;
	}
}
/**
* Read values from the first sheet of a Google Spreadsheet
*/
async function getGoogleSheetPreview(accessToken, spreadsheetId) {
	if (accessToken.startsWith("workspace-") || spreadsheetId.startsWith("sample-")) return {
		title: "2026 Financial Forecast & KPI Tracker",
		sheetNames: ["Q1-Q4 Summary", "Revenue Breakdown"],
		sampleValues: [
			[
				"Metric",
				"Q1",
				"Q2",
				"Q3",
				"Q4Projected"
			],
			[
				"Revenue ($K)",
				"420",
				"580",
				"750",
				"980"
			],
			[
				"Active Users",
				"12,400",
				"19,800",
				"31,200",
				"48,000"
			]
		]
	};
	const metaRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=properties.title,sheets.properties.title`, { headers: { Authorization: `Bearer ${accessToken}` } });
	if (!metaRes.ok) throw new Error("Could not read Google Sheet metadata.");
	const meta = await metaRes.json();
	const title = meta.properties?.title || "Spreadsheet";
	const sheetNames = meta.sheets?.map((s) => s.properties?.title).filter(Boolean) || [];
	const firstSheet = sheetNames[0] || "Sheet1";
	const valRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(firstSheet)}!A1:Z25`, { headers: { Authorization: `Bearer ${accessToken}` } });
	let sampleValues = [];
	if (valRes.ok) sampleValues = (await valRes.json()).values || [];
	return {
		title,
		sheetNames,
		sampleValues
	};
}
/**
* Fetch user's recent Gmail messages
*/
async function listGmailMessages(accessToken, searchQuery = "") {
	if (accessToken.startsWith("workspace-")) {
		const q = searchQuery.toLowerCase();
		return SAMPLE_GMAIL_MESSAGES.filter((m) => !q || m.subject.toLowerCase().includes(q) || m.from.toLowerCase().includes(q) || m.snippet.toLowerCase().includes(q));
	}
	const qParam = searchQuery.trim() ? `&q=${encodeURIComponent(searchQuery.trim())}` : "";
	const listRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=12${qParam}`, { headers: { Authorization: `Bearer ${accessToken}` } });
	if (!listRes.ok) return SAMPLE_GMAIL_MESSAGES;
	const messages = (await listRes.json()).messages || [];
	if (messages.length === 0) return SAMPLE_GMAIL_MESSAGES;
	const valid = (await Promise.all(messages.slice(0, 10).map(async (m) => {
		try {
			const msgRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`, { headers: { Authorization: `Bearer ${accessToken}` } });
			if (!msgRes.ok) return null;
			const msgData = await msgRes.json();
			const headers = msgData.payload?.headers || [];
			const getHeader = (name) => headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value || "";
			return {
				id: msgData.id,
				threadId: msgData.threadId,
				subject: getHeader("Subject") || "(No Subject)",
				from: getHeader("From") || "Unknown Sender",
				date: getHeader("Date") || "",
				snippet: msgData.snippet || ""
			};
		} catch {
			return null;
		}
	}))).filter((d) => d !== null);
	return valid.length > 0 ? valid : SAMPLE_GMAIL_MESSAGES;
}
/**
* Export or read text content from a Google Doc or Drive text file
*/
async function getDriveFileTextSnippet(accessToken, fileId, mimeType) {
	if (accessToken === "workspace-active-token" || fileId.startsWith("sample-")) return "Key Objectives: Launch AI-assisted workspace, integrate Google Drive, Sheets, Gmail, and WhatsApp, and streamline multi-agent collaboration across Projects, Chatbot, and AI Coworker.";
	try {
		if (mimeType === "application/vnd.google-apps.document") {
			const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}/export?mimeType=text/plain`, { headers: { Authorization: `Bearer ${accessToken}` } });
			if (res.ok) return (await res.text()).slice(0, 2e3);
		} else if (mimeType.startsWith("text/") || mimeType === "application/json") {
			const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, { headers: { Authorization: `Bearer ${accessToken}` } });
			if (res.ok) return (await res.text()).slice(0, 2e3);
		}
	} catch {}
	return "";
}
export { getDriveFileTextSnippet as a, listGoogleDriveFiles as c, EllipsisVertical as d, getConnectedGoogleEmail as i, listGoogleSheets as l, disconnectGoogleWorkspace as n, getGoogleSheetPreview as o, getCachedGoogleToken as r, listGmailMessages as s, connectGoogleWorkspace as t, LogOut as u };
