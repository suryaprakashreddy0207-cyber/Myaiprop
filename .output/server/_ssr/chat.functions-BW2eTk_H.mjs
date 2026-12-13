import { t as createServerRpc } from "./createServerRpc-D1kipu4v.mjs";
import { r as createServerFn } from "./server-BX_8C4e6.mjs";
import { a as literalType, i as enumType, l as stringType, n as arrayType, s as objectType } from "../_libs/zod.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-BqFzgg6e.mjs";
import crypto from "crypto";
// node_modules/.nitro/vite/services/ssr/assets/chat.functions-BW2eTk_H.js
var memoryThreads = [];
var memoryMessages = [];
var listThreads_createServerFn_handler = createServerRpc({
	id: "81f8d6ada944895e886fc9c1b3ea8c0e3fdfbdbcd7073b5a3e588f55517524dd",
	name: "listThreads",
	filename: "src/lib/chat.functions.ts"
}, (opts) => listThreads.__executeServer(opts));
var listThreads = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listThreads_createServerFn_handler, async ({ context }) => {
	try {
		const { data, error } = await context.supabase.from("threads").select("id, title, updated_at, created_at").order("updated_at", { ascending: false });
		if (!error && Array.isArray(data)) return data.map((t) => {
			const mem = memoryThreads.find((m) => m.id === t.id);
			const msgs = memoryMessages.filter((m) => m.thread_id === t.id);
			const lastMsg = msgs[msgs.length - 1]?.content || mem?.last_message || "";
			return {
				...t,
				last_message: lastMsg
			};
		});
	} catch {}
	return memoryThreads.filter((t) => t.user_id === context.userId).sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
});
var createThread_createServerFn_handler = createServerRpc({
	id: "0e7b69b1d91bc88e34354aa34e93348913ee48b5657a1700135375a79d4eb416",
	name: "createThread",
	filename: "src/lib/chat.functions.ts"
}, (opts) => createThread.__executeServer(opts));
var createThread = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	title: stringType().optional(),
	id: stringType().optional()
}).optional().parse(d)).handler(createThread_createServerFn_handler, async ({ context, data }) => {
	const threadId = data?.id || crypto.randomUUID();
	const title = data?.title || "New conversation";
	const now = (/* @__PURE__ */ new Date()).toISOString();
	const newThread = {
		id: threadId,
		title,
		updated_at: now,
		created_at: now,
		user_id: context.userId
	};
	try {
		const { data: row, error } = await context.supabase.from("threads").insert({
			id: threadId,
			user_id: context.userId,
			title
		}).select("id, title, updated_at").single();
		if (!error && row?.id) {
			memoryThreads.unshift(newThread);
			return row;
		}
	} catch {}
	const existing = memoryThreads.findIndex((t) => t.id === threadId);
	if (existing !== -1) memoryThreads[existing] = newThread;
	else memoryThreads.unshift(newThread);
	return {
		id: threadId,
		title
	};
});
var updateThreadTitle_createServerFn_handler = createServerRpc({
	id: "29bea19c62299a9f00952a08b25a7d81dfc53f32227b5bdbf942547380e97e34",
	name: "updateThreadTitle",
	filename: "src/lib/chat.functions.ts"
}, (opts) => updateThreadTitle.__executeServer(opts));
var updateThreadTitle = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType(),
	title: stringType().min(1).max(200)
}).parse(d)).handler(updateThreadTitle_createServerFn_handler, async ({ context, data }) => {
	const now = (/* @__PURE__ */ new Date()).toISOString();
	try {
		await context.supabase.from("threads").update({
			title: data.title,
			updated_at: now
		}).eq("id", data.id);
	} catch {}
	const t = memoryThreads.find((x) => x.id === data.id);
	if (t) {
		t.title = data.title;
		t.updated_at = now;
	}
	return {
		ok: true,
		title: data.title
	};
});
var saveChatMessage_createServerFn_handler = createServerRpc({
	id: "0f26b3e9045a97b3be674eacef13e08510c05c6671a60e6f387ef3b799688f07",
	name: "saveChatMessage",
	filename: "src/lib/chat.functions.ts"
}, (opts) => saveChatMessage.__executeServer(opts));
var saveChatMessage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({
	id: stringType().optional(),
	threadId: stringType(),
	role: enumType(["user", "assistant"]),
	content: stringType(),
	imageUrl: stringType().nullable().optional(),
	images: arrayType(stringType()).optional(),
	threadTitle: stringType().optional()
}).parse(d)).handler(saveChatMessage_createServerFn_handler, async ({ context, data }) => {
	const msgId = data.id || crypto.randomUUID();
	const now = (/* @__PURE__ */ new Date()).toISOString();
	const newMsg = {
		id: msgId,
		thread_id: data.threadId,
		role: data.role,
		content: data.content,
		image_url: data.imageUrl || (data.images?.[0] ?? null),
		images: data.images,
		created_at: now,
		user_id: context.userId
	};
	memoryMessages.push(newMsg);
	let t = memoryThreads.find((x) => x.id === data.threadId);
	if (!t) {
		const generatedTitle = data.threadTitle || (data.role === "user" ? data.content.slice(0, 45).trim() : "New conversation");
		t = {
			id: data.threadId,
			title: generatedTitle || "New conversation",
			updated_at: now,
			created_at: now,
			last_message: data.content.slice(0, 100),
			user_id: context.userId
		};
		memoryThreads.unshift(t);
	} else {
		t.updated_at = now;
		t.last_message = data.content.slice(0, 100);
		if (data.role === "user" && (!t.title || t.title === "New conversation" || t.title === "Untitled")) t.title = data.content.slice(0, 45).trim() || "New conversation";
	}
	try {
		await context.supabase.from("threads").upsert({
			id: data.threadId,
			user_id: context.userId,
			title: t.title,
			updated_at: now
		}, { onConflict: "id" });
		const storedImageUrl = data.images && data.images.length > 1 ? data.images.join(" || ") : data.imageUrl || data.images?.[0] || null;
		await context.supabase.from("messages").insert({
			id: msgId,
			thread_id: data.threadId,
			user_id: context.userId,
			role: data.role,
			content: data.content,
			image_url: storedImageUrl,
			created_at: now
		});
	} catch {}
	return {
		ok: true,
		id: msgId,
		threadTitle: t?.title
	};
});
var deleteThread_createServerFn_handler = createServerRpc({
	id: "e1c7e871a6ff3195deaf3eaa0b7cef206138273224933ee87c94a4e4f020e775",
	name: "deleteThread",
	filename: "src/lib/chat.functions.ts"
}, (opts) => deleteThread.__executeServer(opts));
var deleteThread = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ id: stringType() }).parse(d)).handler(deleteThread_createServerFn_handler, async ({ context, data }) => {
	try {
		await context.supabase.from("messages").delete().eq("thread_id", data.id);
		await context.supabase.from("threads").delete().eq("id", data.id);
	} catch {}
	const idx = memoryThreads.findIndex((t) => t.id === data.id);
	if (idx !== -1) memoryThreads.splice(idx, 1);
	for (let i = memoryMessages.length - 1; i >= 0; i--) if (memoryMessages[i].thread_id === data.id) memoryMessages.splice(i, 1);
	return { ok: true };
});
var clearThread_createServerFn_handler = createServerRpc({
	id: "1175bdb91c9490db6b11d6b67188aaa881bde9eaa8eef028c37e2fa4c87d7b26",
	name: "clearThread",
	filename: "src/lib/chat.functions.ts"
}, (opts) => clearThread.__executeServer(opts));
var clearThread = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ id: stringType() }).parse(d)).handler(clearThread_createServerFn_handler, async ({ context, data }) => {
	try {
		await context.supabase.from("messages").delete().eq("thread_id", data.id);
	} catch {}
	for (let i = memoryMessages.length - 1; i >= 0; i--) if (memoryMessages[i].thread_id === data.id) memoryMessages.splice(i, 1);
	return { ok: true };
});
var getMessages_createServerFn_handler = createServerRpc({
	id: "52b378f96874c8d796ad91669520024fa06ab82906f180378ef0d32f476529d8",
	name: "getMessages",
	filename: "src/lib/chat.functions.ts"
}, (opts) => getMessages.__executeServer(opts));
var getMessages = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ threadId: stringType() }).parse(d)).handler(getMessages_createServerFn_handler, async ({ context, data }) => {
	try {
		const { data: rows, error } = await context.supabase.from("messages").select("id, role, content, image_url, created_at").eq("thread_id", data.threadId).order("created_at", { ascending: true });
		if (!error && Array.isArray(rows) && rows.length > 0) return rows.map((r) => {
			let parsedImages = memoryMessages.find((m) => m.id === r.id)?.images;
			if (!parsedImages && r.image_url) {
				if (r.image_url.includes(" || ")) parsedImages = r.image_url.split(" || ");
				else if (r.image_url.startsWith("[")) try {
					parsedImages = JSON.parse(r.image_url);
				} catch {
					parsedImages = [r.image_url];
				}
				else parsedImages = [r.image_url];
			}
			return {
				...r,
				images: parsedImages
			};
		});
	} catch {}
	return memoryMessages.filter((m) => m.thread_id === data.threadId).sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
});
var deleteMessage_createServerFn_handler = createServerRpc({
	id: "b35491c36e27f5115c29bf560f87e82f8525880d6c818a41176c654893ddb644",
	name: "deleteMessage",
	filename: "src/lib/chat.functions.ts"
}, (opts) => deleteMessage.__executeServer(opts));
var deleteMessage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ id: stringType() }).parse(d)).handler(deleteMessage_createServerFn_handler, async ({ context, data }) => {
	try {
		await context.supabase.from("messages").delete().eq("id", data.id);
	} catch {}
	const idx = memoryMessages.findIndex((m) => m.id === data.id);
	if (idx !== -1) memoryMessages.splice(idx, 1);
	return { ok: true };
});
var listBusinessProfiles_createServerFn_handler = createServerRpc({
	id: "588941b94a68a72959fe2401554b35884f92db24411e494df4fa88c981260cb3",
	name: "listBusinessProfiles",
	filename: "src/lib/chat.functions.ts"
}, (opts) => listBusinessProfiles.__executeServer(opts));
var listBusinessProfiles = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listBusinessProfiles_createServerFn_handler, async ({ context }) => {
	const { data, error } = await context.supabase.from("business_profiles").select("id, channel, business_name, description, website, status, updated_at").order("updated_at", { ascending: false });
	if (error) throw new Error(error.message);
	return data ?? [];
});
var businessInput = objectType({
	channel: enumType([
		"whatsapp",
		"instagram",
		"x"
	]),
	business_name: stringType().trim().min(1).max(120),
	description: stringType().trim().max(4e3).default(""),
	website: stringType().trim().url().max(500).optional().or(literalType(""))
});
var saveBusinessProfile_createServerFn_handler = createServerRpc({
	id: "8513192a89ddf51b1783bfe41dd3753e33e1304857c8c1736362fcaaea957b8c",
	name: "saveBusinessProfile",
	filename: "src/lib/chat.functions.ts"
}, (opts) => saveBusinessProfile.__executeServer(opts));
var saveBusinessProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => businessInput.parse(d)).handler(saveBusinessProfile_createServerFn_handler, async ({ context, data }) => {
	const { data: row, error } = await context.supabase.from("business_profiles").upsert({
		user_id: context.userId,
		channel: data.channel,
		business_name: data.business_name,
		description: data.description,
		website: data.website || null,
		status: "connected",
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	}, { onConflict: "user_id,channel" }).select("id, channel, business_name, description, website, status").single();
	if (error) throw new Error(error.message);
	return row;
});
var deleteBusinessProfile_createServerFn_handler = createServerRpc({
	id: "83c03e53837a74b0bc0f90b0392cd4910058029c771b6a999129bcb074881673",
	name: "deleteBusinessProfile",
	filename: "src/lib/chat.functions.ts"
}, (opts) => deleteBusinessProfile.__executeServer(opts));
var deleteBusinessProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).validator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(deleteBusinessProfile_createServerFn_handler, async ({ context, data }) => {
	const { error } = await context.supabase.from("business_profiles").delete().eq("id", data.id);
	if (error) throw new Error(error.message);
	return { ok: true };
});
export { clearThread_createServerFn_handler, createThread_createServerFn_handler, deleteBusinessProfile_createServerFn_handler, deleteMessage_createServerFn_handler, deleteThread_createServerFn_handler, getMessages_createServerFn_handler, listBusinessProfiles_createServerFn_handler, listThreads_createServerFn_handler, saveBusinessProfile_createServerFn_handler, saveChatMessage_createServerFn_handler, updateThreadTitle_createServerFn_handler };
