import { i as __toESM } from "./rolldown-runtime-BtDSRbSq.js";
import { r as require_react } from "./useRouter-C_YJGQG8.js";
import { t as require_jsx_runtime } from "./jsx-runtime-iS9gvXLo.js";
import { t as SlidersVertical } from "./sliders-vertical-v0Bwf3Cq.js";
import { r as withBasePath } from "./base-path-guZXxoQf.js";
import { r as getActiveUserSession } from "./user-session-BtXpMigD.js";
import { t as CodeXml } from "./code-xml-CcJ_69tQ.js";
import { t as Cpu } from "./cpu-BcPMGZrI.js";
import { t as Upload } from "./upload-BYDRMszt.js";
import { A as WandSparkles, I as Sparkles, M as Trash2, T as cn, Tt as toast, ht as Check, k as X, tt as LoaderCircle, ut as Download } from "./index-CLPoAEha.js";
// src/lib/image-model-store.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var BUILT_IN_IMAGE_MODELS = [
	{
		id: "auto",
		name: "Maya Auto Hybrid",
		family: "open-source",
		kind: "generate-and-edit",
		badge: "Default",
		description: "Routes automatically across FLUX.1 Schnell, Qwen 2.1, neural vision, and Maya Imagine v2."
	},
	{
		id: "flux-schnell",
		name: "FLUX.1 Schnell",
		family: "open-source",
		kind: "generate-and-edit",
		badge: "Open-Source",
		description: "Fast distilled 12B rectified-flow diffusion model for crisp photorealism & detail."
	},
	{
		id: "qwen-2.1",
		name: "Qwen 2.1 Image & Edit",
		family: "open-source",
		kind: "generate-and-edit",
		badge: "Open-Source",
		description: "Open-source Qwen-Image-2512 & Qwen-Image-Edit-2509 for faithful prompt & instruction edits."
	},
	{
		id: "myai-imagine-v2",
		name: "Maya Imagine v2",
		family: "proprietary",
		kind: "generate",
		badge: "Local Engine",
		description: "Built-in multi-layer procedural & artistic synthesizer (zero external downtime)."
	},
	{
		id: "myai-edit-v2",
		name: "Maya Edit v2",
		family: "proprietary",
		kind: "edit",
		badge: "Pixel-Safe",
		description: "Non-destructive pixel-preserving lighting, atmosphere, and style compositor."
	}
];
var STORAGE_KEY_MODELS = "myaipro_trained_image_models_v1";
var STORAGE_KEY_ACTIVE_MODEL = "myaipro_active_image_model_v1";
var EVENT_NAME = "myaipro:image-models-updated";
function loadLocalTrainedModels() {
	if (typeof window === "undefined") return [];
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY_MODELS);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
function saveLocalTrainedModels(models) {
	if (typeof window === "undefined") return;
	try {
		const compact = models.slice(0, 24).map((m) => ({
			...m,
			trainingSamplesPreview: (m.trainingSamplesPreview || []).slice(0, 3)
		}));
		window.localStorage.setItem(STORAGE_KEY_MODELS, JSON.stringify(compact));
		window.dispatchEvent(new CustomEvent(EVENT_NAME));
	} catch {}
}
function upsertLocalTrainedModel(model) {
	saveLocalTrainedModels([model, ...loadLocalTrainedModels().filter((m) => m.id !== model.id)]);
}
function removeLocalTrainedModel(id) {
	saveLocalTrainedModels(loadLocalTrainedModels().filter((m) => m.id !== id));
	if (getActiveImageModelId() === `trained:${id}`) setActiveImageModelId("auto");
}
function getActiveImageModelId() {
	if (typeof window === "undefined") return "auto";
	try {
		return window.localStorage.getItem(STORAGE_KEY_ACTIVE_MODEL) || "auto";
	} catch {
		return "auto";
	}
}
function setActiveImageModelId(modelId) {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(STORAGE_KEY_ACTIVE_MODEL, modelId || "auto");
		window.dispatchEvent(new CustomEvent(EVENT_NAME));
	} catch {}
}
function useImageModelsCatalog() {
	const [trainedModels, setTrainedModels] = (0, import_react.useState)(() => loadLocalTrainedModels());
	const [activeModelId, setActiveModelState] = (0, import_react.useState)(() => getActiveImageModelId());
	const [syncing, setSyncing] = (0, import_react.useState)(false);
	const refresh = (0, import_react.useCallback)(async () => {
		setTrainedModels(loadLocalTrainedModels());
		setActiveModelState(getActiveImageModelId());
		if (typeof window === "undefined") return;
		setSyncing(true);
		try {
			const res = await fetch("/api/image-models");
			if (res.ok) {
				const data = await res.json();
				if (Array.isArray(data.trainedModels)) {
					const local = loadLocalTrainedModels();
					const map = /* @__PURE__ */ new Map();
					for (const m of data.trainedModels) map.set(m.id, m);
					for (const m of local) if (!map.has(m.id)) map.set(m.id, m);
					const merged = Array.from(map.values()).sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime());
					setTrainedModels(merged);
					saveLocalTrainedModels(merged);
				}
			}
		} catch {} finally {
			setSyncing(false);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		refresh();
		const onUpdate = () => {
			setTrainedModels(loadLocalTrainedModels());
			setActiveModelState(getActiveImageModelId());
		};
		window.addEventListener(EVENT_NAME, onUpdate);
		return () => window.removeEventListener(EVENT_NAME, onUpdate);
	}, [refresh]);
	const selectModel = (0, import_react.useCallback)((id) => {
		setActiveImageModelId(id);
		setActiveModelState(id);
	}, []);
	return {
		builtInModels: BUILT_IN_IMAGE_MODELS,
		trainedModels,
		allSelectableModels: [...trainedModels.map((m) => ({
			id: `trained:${m.id}`,
			name: m.name,
			family: "trained",
			kind: "generate-and-edit",
			badge: `Trained · ${m.triggerToken}`,
			baseModel: m.baseModel,
			description: `${m.styleProfile.mood} (${m.metrics.sampleCount} samples · ${m.metrics.consistencyScore}% fit)`
		})), ...BUILT_IN_IMAGE_MODELS],
		activeModelId,
		selectModel,
		refresh,
		syncing
	};
}
// src/components/image-model-trainer-modal.tsx
var import_jsx_runtime = require_jsx_runtime();
function compressSampleToDataUrl(file) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onerror = () => reject(/* @__PURE__ */ new Error("Could not read image"));
		reader.onload = () => {
			const img = new Image();
			img.onload = () => {
				const scale = Math.min(1, 768 / Math.max(img.width, img.height));
				const w = Math.max(64, Math.round(img.width * scale));
				const h = Math.max(64, Math.round(img.height * scale));
				const canvas = document.createElement("canvas");
				canvas.width = w;
				canvas.height = h;
				const ctx = canvas.getContext("2d");
				if (!ctx) {
					resolve(String(reader.result || ""));
					return;
				}
				ctx.drawImage(img, 0, 0, w, h);
				resolve(canvas.toDataURL("image/jpeg", .84));
			};
			img.onerror = () => resolve(String(reader.result || ""));
			img.src = String(reader.result || "");
		};
		reader.readAsDataURL(file);
	});
}
function ImageModelTrainerModal({ open, onClose, initialSampleImage, onSelectModelForChat }) {
	const { builtInModels, trainedModels, activeModelId, selectModel, refresh } = useImageModelsCatalog();
	const [tab, setTab] = (0, import_react.useState)("train");
	const [name, setName] = (0, import_react.useState)("Midnight Visual Style");
	const [triggerToken, setTriggerToken] = (0, import_react.useState)("sks_midnight");
	const [baseModel, setBaseModel] = (0, import_react.useState)("flux-schnell");
	const [epochs, setEpochs] = (0, import_react.useState)(40);
	const [trainingNotes, setTrainingNotes] = (0, import_react.useState)("Crisp editorial lighting, midnight sapphire shadows, glowing cyan highlights, high contrast");
	const [hfSpaceUrl, setHfSpaceUrl] = (0, import_react.useState)("");
	const [samples, setSamples] = (0, import_react.useState)(() => initialSampleImage ? [initialSampleImage] : []);
	const [trainingBusy, setTrainingBusy] = (0, import_react.useState)(false);
	const [trainStepLabel, setTrainStepLabel] = (0, import_react.useState)("");
	const [lastPythonScript, setLastPythonScript] = (0, import_react.useState)("");
	const [testPrompt, setTestPrompt] = (0, import_react.useState)("Futuristic electric hypercar parked in midnight rain");
	const [testBusy, setTestBusy] = (0, import_react.useState)(false);
	const [testResult, setTestResult] = (0, import_react.useState)(null);
	const fileInputRef = (0, import_react.useRef)(null);
	if (!open) return null;
	async function handleSampleUpload(e) {
		const files = Array.from(e.target.files || []).slice(0, 6);
		e.target.value = "";
		if (files.length === 0) return;
		const added = [];
		for (const f of files) {
			if (!f.type.startsWith("image/")) continue;
			try {
				const dataUrl = await compressSampleToDataUrl(f);
				if (dataUrl) added.push(dataUrl);
			} catch {}
		}
		if (added.length > 0) {
			setSamples((prev) => [...prev, ...added].slice(0, 6));
			toast.success(`Added ${added.length} training image${added.length > 1 ? "s" : ""}`);
		}
	}
	async function handleStartTraining() {
		if (!name.trim()) {
			toast.error("Please enter a model name.");
			return;
		}
		setTrainingBusy(true);
		setTrainStepLabel("Extracting visual DNA & color/lighting tensors from dataset...");
		try {
			const res = await fetch(withBasePath("/api/image-models"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: "train",
					name: name.trim(),
					triggerToken: triggerToken.trim(),
					baseModel,
					trainingImages: samples,
					trainingNotes: trainingNotes.trim(),
					epochs,
					hfSpaceUrl: hfSpaceUrl.trim() || void 0
				})
			});
			if (!res.ok) {
				const err = await res.json().catch(() => ({ error: "Training failed" }));
				throw new Error(err.error || "Training failed");
			}
			const data = await res.json();
			if (data.model) {
				upsertLocalTrainedModel(data.model);
				const trainedId = `trained:${data.model.id}`;
				selectModel(trainedId);
				onSelectModelForChat?.(trainedId, data.model.name);
				if (data.pythonTrainerScript) setLastPythonScript(data.pythonTrainerScript);
				await refresh();
				toast.success(`Trained "${data.model.name}" (${data.model.metrics.consistencyScore}% fit) and activated!`);
				setTab("test");
			}
		} catch (err) {
			toast.error(err?.message || "Could not train image model");
		} finally {
			setTrainingBusy(false);
			setTrainStepLabel("");
		}
	}
	async function handleDeleteTrained(id) {
		removeLocalTrainedModel(id);
		try {
			await fetch(withBasePath("/api/image-models"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: "delete",
					id
				})
			});
		} catch {}
		await refresh();
		toast.success("Removed custom model");
	}
	async function handleDownloadPythonScript(model) {
		let script = lastPythonScript;
		let filename = `${(model?.triggerToken || triggerToken || "custom_model").replace(/[^a-zA-Z0-9_-]/g, "")}_train.py`;
		if (!script || model) try {
			const res = await fetch(withBasePath("/api/image-models"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: "export_python",
					id: model?.id,
					name: model?.name || name,
					triggerToken: model?.triggerToken || triggerToken,
					baseModel: model?.baseModel || baseModel,
					epochs: model?.epochs || epochs
				})
			});
			if (res.ok) {
				const j = await res.json();
				script = j.script || "";
				filename = j.filename || filename;
			}
		} catch {}
		if (!script) {
			toast.error("Train or configure a model first to export its Python script.");
			return;
		}
		const blob = new Blob([script], { type: "text/x-python;charset=utf-8" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = filename;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		setTimeout(() => URL.revokeObjectURL(url), 4e3);
		toast.success(`Downloaded ${filename}`);
	}
	async function handleTestGenerate() {
		if (!testPrompt.trim() || testBusy) return;
		setTestBusy(true);
		try {
			const selectedTrained = activeModelId.startsWith("trained:") ? trainedModels.find((m) => `trained:${m.id}` === activeModelId) : void 0;
			const res = await fetch(withBasePath("/api/image-models"), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					action: "generate",
					prompt: testPrompt.trim(),
					imageModel: activeModelId,
					aspectRatio: "16:9",
					styleProfile: selectedTrained?.styleProfile
				})
			});
			if (!res.ok) throw new Error("Generation test failed");
			const data = await res.json();
			setTestResult({
				imageUrl: data.imageUrl,
				engineLabel: data.engineLabel || "Maya Vision"
			});
		} catch (err) {
			toast.error(err?.message || "Test generation failed");
		} finally {
			setTestBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5 backdrop-blur-sm animate-in fade-in duration-150",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			onClick: (e) => e.stopPropagation(),
			className: "flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-blue-500/25 bg-[#081226] text-slate-100 shadow-2xl",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": "Image Model Studio & Trainer",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3 border-b border-blue-500/15 px-5 py-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex size-10 items-center justify-center rounded-xl bg-blue-600/20 border border-blue-400/30 text-sky-300",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cpu, { className: "size-5" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-base sm:text-lg font-semibold text-white tracking-tight",
						children: "Image Generation & Model Training Studio"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-400",
						children: "Open-source FLUX.1 Schnell, Qwen 2.1, Maya Imagine v2, or train your own style LoRA"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5",
					children: [[
						{
							id: "train",
							label: "Train Custom Model"
						},
						{
							id: "models",
							label: `All Models (${builtInModels.length + trainedModels.length})`
						},
						{
							id: "test",
							label: "Test Sandbox"
						}
					].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setTab(t.id),
						className: cn("rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap", tab === t.id ? "bg-blue-600 text-white" : "border border-blue-500/20 bg-[#0b1833] text-slate-300 hover:text-white"),
						children: t.label
					}, t.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						className: "ml-1 flex size-9 items-center justify-center rounded-xl text-slate-400 hover:bg-white/5 hover:text-white cursor-pointer",
						"aria-label": "Close",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" })
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 overflow-y-auto p-5 space-y-5",
				children: [
					tab === "train" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 lg:grid-cols-12 gap-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-5 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs font-semibold text-white",
											children: [
												"1. Reference Dataset (",
												samples.length,
												"/6 images)"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => fileInputRef.current?.click(),
											className: "flex items-center gap-1.5 rounded-lg border border-blue-500/30 bg-[#0b1833] px-2.5 py-1 text-[11px] font-semibold text-sky-300 hover:bg-blue-600/20 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "size-3.5" }), " Add Samples"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											ref: fileInputRef,
											type: "file",
											multiple: true,
											accept: "image/*",
											className: "hidden",
											onChange: (e) => void handleSampleUpload(e)
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									onClick: () => fileInputRef.current?.click(),
									className: "grid grid-cols-3 gap-2 rounded-2xl border border-dashed border-blue-500/35 bg-[#070e20] p-3 min-h-[168px] cursor-pointer hover:border-sky-400/60 transition",
									children: samples.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "col-span-3 flex flex-col items-center justify-center text-center py-6 space-y-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "size-6 text-sky-400/80" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-medium text-slate-200",
												children: "Upload 1–6 sample images to learn style & palette"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-slate-400",
												children: "Optional if training purely from style description"
											})
										]
									}) : samples.map((src, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										onClick: (e) => e.stopPropagation(),
										className: "relative aspect-square rounded-xl overflow-hidden border border-blue-500/30 bg-black",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src,
											alt: `Sample ${idx + 1}`,
											className: "size-full object-cover"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setSamples((prev) => prev.filter((_, i) => i !== idx)),
											className: "absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-black/75 text-white hover:bg-red-600 cursor-pointer",
											"aria-label": "Remove sample",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-3" })
										})]
									}, idx))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-xl border border-blue-500/20 bg-[#0b1833] p-3 text-[11px] text-slate-300 space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-semibold text-white flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeXml, { className: "size-3.5 text-sky-400" }), " Open-Source Python LoRA Export"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-slate-400 leading-relaxed",
										children: [
											"Every trained model distills a live visual adapter usable immediately in chat AND lets you export a ready-to-run Python ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
												className: "text-sky-300",
												children: "diffusers + peft"
											}),
											" LoRA training script."
										]
									})]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-7 space-y-3.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1 block",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-medium text-slate-300",
											children: "Model Name"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: name,
											onChange: (e) => setName(e.target.value),
											placeholder: "e.g. Studio Indigo Product",
											className: "w-full rounded-xl border border-blue-500/25 bg-[#070e20] px-3 py-2 text-xs text-white outline-none focus:border-sky-400"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1 block",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-medium text-slate-300",
											children: "Trigger Token"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: triggerToken,
											onChange: (e) => setTriggerToken(e.target.value),
											placeholder: "e.g. sks_indigo",
											className: "w-full rounded-xl border border-blue-500/25 bg-[#070e20] px-3 py-2 text-xs font-mono text-sky-300 outline-none focus:border-sky-400"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-medium text-slate-300",
										children: "Base Model Architecture"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid grid-cols-1 sm:grid-cols-3 gap-2",
										children: [
											{
												id: "flux-schnell",
												label: "FLUX.1 Schnell",
												sub: "Open-Source Diffusion"
											},
											{
												id: "qwen-2.1",
												label: "Qwen 2.1 Image",
												sub: "Open-Source + Edit"
											},
											{
												id: "myai-imagine-v2",
												label: "Maya Imagine v2",
												sub: "Fast Local Engine"
											}
										].map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => setBaseModel(b.id),
											className: cn("rounded-xl border p-2.5 text-left transition cursor-pointer", baseModel === b.id ? "border-sky-400 bg-blue-600/25 text-white" : "border-blue-500/20 bg-[#0b1833] text-slate-300 hover:border-blue-400/50"),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-xs font-semibold",
												children: b.label
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-[10px] text-slate-400",
												children: b.sub
											})]
										}, b.id))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "space-y-1 block",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-medium text-slate-300",
										children: "Style / Subject Training Notes"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										rows: 2,
										value: trainingNotes,
										onChange: (e) => setTrainingNotes(e.target.value),
										placeholder: "Describe brushwork, lighting, color grading, or subject consistency rules...",
										className: "w-full rounded-xl border border-blue-500/25 bg-[#070e20] p-2.5 text-xs text-white outline-none focus:border-sky-400"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-3 items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1 block",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-between text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-slate-300",
												children: "Training Epochs"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono text-sky-300 tabular-nums",
												children: epochs
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "range",
											min: 15,
											max: 100,
											step: 5,
											value: epochs,
											onChange: (e) => setEpochs(Number(e.target.value)),
											className: "w-full accent-sky-400 cursor-pointer"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "space-y-1 block",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-medium text-slate-300",
											children: "Custom Gradio / HF Space URL (Optional)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: hfSpaceUrl,
											onChange: (e) => setHfSpaceUrl(e.target.value),
											placeholder: "https://user-my-lora.hf.space",
											className: "w-full rounded-xl border border-blue-500/25 bg-[#070e20] px-3 py-1.5 text-xs text-white outline-none focus:border-sky-400"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2 pt-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: trainingBusy,
										onClick: () => void handleStartTraining(),
										className: "flex flex-1 min-h-[42px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 cursor-pointer",
										children: trainingBusy ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: trainStepLabel || "Training Model..." })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Train & Activate Image Model" })] })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => void handleDownloadPythonScript(),
										className: "flex min-h-[42px] items-center gap-1.5 rounded-xl border border-blue-500/30 bg-[#0b1833] px-3.5 py-2 text-xs font-semibold text-slate-200 hover:text-white hover:border-sky-400 cursor-pointer",
										title: "Download Python LoRA fine-tuning script",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5 text-sky-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Python Script (.py)" })]
									})]
								})
							]
						})]
					}),
					tab === "models" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [trainedModels.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "text-xs font-semibold uppercase tracking-wider text-sky-300",
								children: [
									"Your Trained Custom Models (",
									trainedModels.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 md:grid-cols-2 gap-3",
								children: trainedModels.map((m) => {
									const fullId = `trained:${m.id}`;
									const isActive = activeModelId === fullId;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: cn("rounded-2xl border p-3.5 space-y-2.5 transition", isActive ? "border-sky-400 bg-blue-600/15" : "border-blue-500/20 bg-[#0b1833]"),
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-start justify-between gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex items-center gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-sm font-semibold text-white truncate",
															children: m.name
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "rounded bg-[#070e20] px-1.5 py-0.5 font-mono text-[10px] text-sky-300 border border-blue-500/25",
															children: m.triggerToken
														})]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[11px] text-slate-400 mt-0.5",
														children: [
															"Base: ",
															m.baseModel,
															" · ",
															m.epochs,
															" epochs · ",
															m.metrics.consistencyScore,
															"% fit · loss ",
															m.metrics.trainingLoss
														]
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => void handleDeleteTrained(m.id),
													className: "p-1 text-slate-400 hover:text-red-400 cursor-pointer",
													title: "Delete model",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-3.5" })
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-1.5",
												children: [(m.styleProfile.palette || []).map((hex, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "h-4 w-7 rounded border border-white/20",
													style: { backgroundColor: hex },
													title: hex
												}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "ml-1 text-[11px] text-slate-300 truncate",
													children: m.styleProfile.mood
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2 pt-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => {
														selectModel(fullId);
														onSelectModelForChat?.(fullId, m.name);
														toast.success(`Active image model set to "${m.name}"`);
													},
													className: cn("flex-1 rounded-xl py-1.5 text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5", isActive ? "bg-emerald-600 text-white" : "bg-blue-600 hover:bg-blue-500 text-white"),
													children: [isActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isActive ? "Active in Chat" : "Use Model" })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => void handleDownloadPythonScript(m),
													className: "rounded-xl border border-blue-500/30 bg-[#070e20] px-2.5 py-1.5 text-[11px] font-medium text-slate-200 hover:text-white cursor-pointer",
													title: "Download Python LoRA training script",
													children: ".py"
												})]
											})
										]
									}, m.id);
								})
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-semibold uppercase tracking-wider text-slate-400",
								children: "Built-in Open-Source & Proprietary Models"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 md:grid-cols-2 gap-2.5",
								children: builtInModels.map((entry) => {
									const isActive = activeModelId === entry.id;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											selectModel(entry.id);
											onSelectModelForChat?.(entry.id, entry.name);
											toast.success(`Active image model set to ${entry.name}`);
										},
										className: cn("rounded-2xl border p-3.5 text-left transition cursor-pointer space-y-1", isActive ? "border-sky-400 bg-blue-600/20" : "border-blue-500/20 bg-[#0b1833] hover:border-blue-400/50"),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-semibold text-white",
												children: entry.name
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-md border border-blue-500/25 bg-[#070e20] px-2 py-0.5 text-[10px] font-medium text-sky-300",
												children: isActive ? "Active" : entry.badge
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-400 leading-relaxed",
											children: entry.description
										})]
									}, entry.id);
								})
							})]
						})]
					}),
					tab === "test" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-blue-500/20 bg-[#0b1833] p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersVertical, { className: "size-4 text-sky-400" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-300",
											children: "Active Model:"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: activeModelId,
											onChange: (e) => selectModel(e.target.value),
											className: "rounded-lg border border-blue-500/30 bg-[#070e20] px-2.5 py-1 text-xs font-semibold text-white outline-none",
											children: [trainedModels.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
												value: `trained:${m.id}`,
												children: [
													"Trained: ",
													m.name,
													" (",
													m.triggerToken,
													")"
												]
											}, m.id)), builtInModels.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: b.id,
												children: b.name
											}, b.id))]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-[11px] text-slate-400",
									children: [
										"Tip: Mention a trigger token (e.g. ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
											className: "text-sky-300",
											children: triggerToken
										}),
										") in any chat prompt!"
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: testPrompt,
									onChange: (e) => setTestPrompt(e.target.value),
									onKeyDown: (e) => {
										if (e.key === "Enter") {
											e.preventDefault();
											handleTestGenerate();
										}
									},
									placeholder: "Describe an image to test with your active/trained model...",
									className: "flex-1 rounded-xl border border-blue-500/25 bg-[#070e20] px-3.5 py-2.5 text-xs text-white outline-none focus:border-sky-400"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: testBusy || !testPrompt.trim(),
									onClick: () => void handleTestGenerate(),
									className: "flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 cursor-pointer whitespace-nowrap",
									children: [testBusy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WandSparkles, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: testBusy ? "Generating..." : "Test Generate" })]
								})]
							}),
							testResult && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "overflow-hidden rounded-2xl border border-blue-500/25 bg-[#070e20]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: testResult.imageUrl,
									alt: testPrompt,
									className: "w-full max-h-[360px] object-contain bg-black"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between border-t border-blue-500/15 px-4 py-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sky-300 font-medium",
										children: testResult.engineLabel
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: testResult.imageUrl,
										download: `maya-model-test-${Date.now()}.png`,
										className: "flex items-center gap-1 text-slate-300 hover:text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-3.5" }), " Save Image"]
									})]
								})]
							})
						]
					})
				]
			})]
		})
	});
}
// src/lib/presentations-store.ts
var SAVED_DECKS_STORAGE_KEY = "myaipro_saved_presentations";
var ASSETS_STORAGE_KEY = "myaipro_presentation_assets";
var FORWARD_IMAGE_STORAGE_KEY = "myaipro_pending_forwarded_image";
function loadAllPresentationAssets() {
	if (typeof window === "undefined") return [];
	try {
		const raw = localStorage.getItem(ASSETS_STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
function savePresentationAsset(asset) {
	const url = typeof asset === "string" ? asset : asset.url;
	const name = typeof asset === "string" ? "Uploaded Image" : asset.name || "Uploaded Image";
	const source = typeof asset === "string" ? "upload" : asset.source || "upload";
	if (!url) return {
		id: "asset-empty",
		url: "",
		name: "Empty",
		source: "upload",
		createdAt: (/* @__PURE__ */ new Date()).toISOString()
	};
	const list = loadAllPresentationAssets();
	const existing = list.find((a) => a.url === url);
	if (existing) return existing;
	const newItem = {
		id: `asset-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
		url,
		name,
		source,
		createdAt: (/* @__PURE__ */ new Date()).toISOString()
	};
	const updated = [newItem, ...list];
	if (typeof window !== "undefined") try {
		localStorage.setItem(ASSETS_STORAGE_KEY, JSON.stringify(updated));
		window.dispatchEvent(new CustomEvent("myaipro_presentation_assets_updated", { detail: updated }));
	} catch {}
	return newItem;
}
function getPendingForwardedImage() {
	if (typeof window === "undefined") return null;
	try {
		const raw = localStorage.getItem(FORWARD_IMAGE_STORAGE_KEY);
		if (!raw) return null;
		return JSON.parse(raw)?.url || null;
	} catch {
		return null;
	}
}
function clearPendingForwardedImage() {
	if (typeof window === "undefined") return;
	try {
		localStorage.removeItem(FORWARD_IMAGE_STORAGE_KEY);
	} catch {}
}
function getCurrentUserEmail() {
	const session = getActiveUserSession();
	if (session?.email) return session.email.toLowerCase();
	if (typeof window !== "undefined") {
		const stored = localStorage.getItem("myaipro_user_email");
		if (stored) return stored.toLowerCase();
		return `${localStorage.getItem("myaipro_guest_id") || "user"}@myaipro.com`;
	}
	return "user@myaipro.com";
}
function loadAllPresentations() {
	if (typeof window === "undefined") return [];
	try {
		const raw = localStorage.getItem(SAVED_DECKS_STORAGE_KEY);
		if (!raw) return getSampleDecks();
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) && parsed.length > 0 ? parsed : getSampleDecks();
	} catch {
		return getSampleDecks();
	}
}
function saveAllPresentations(list) {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(SAVED_DECKS_STORAGE_KEY, JSON.stringify(list));
		window.dispatchEvent(new CustomEvent("myaipro_presentations_updated", { detail: list }));
	} catch {}
}
function generateEditorialSlideSvg(title, palette = "sapphire") {
	const safe = (title || "Presentation").replace(/[<>&"']/g, "").slice(0, 44);
	const colors = palette === "emerald" ? {
		bg1: "#042f2e",
		bg2: "#064e3b",
		a1: "#10b981",
		a2: "#38bdf8"
	} : palette === "indigo" ? {
		bg1: "#090d26",
		bg2: "#1e1b4b",
		a1: "#818cf8",
		a2: "#f472b6"
	} : {
		bg1: "#070e20",
		bg2: "#0f224a",
		a1: "#38bdf8",
		a2: "#6366f1"
	};
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${colors.bg1}"/>
      <stop offset="100%" stop-color="${colors.bg2}"/>
    </linearGradient>
    <radialGradient id="r1" cx="78%" cy="24%" r="55%">
      <stop offset="0%" stop-color="${colors.a1}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${colors.a1}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="r2" cx="20%" cy="82%" r="50%">
      <stop offset="0%" stop-color="${colors.a2}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${colors.a2}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="960" height="540" fill="url(#g)"/>
  <rect width="960" height="540" fill="url(#r1)"/>
  <rect width="960" height="540" fill="url(#r2)"/>
  <g opacity="0.22" stroke="${colors.a1}" stroke-width="1.2" fill="none">
    <circle cx="720" cy="180" r="140"/>
    <circle cx="720" cy="180" r="95" stroke="${colors.a2}"/>
    <circle cx="720" cy="180" r="52"/>
    <path d="M60 410 Q280 300 480 370 T900 280" stroke-width="2"/>
  </g>
  <rect x="64" y="388" width="96" height="5" rx="2.5" fill="${colors.a1}"/>
  <text x="64" y="438" fill="#ffffff" font-family="system-ui,-apple-system,sans-serif" font-size="28" font-weight="700" opacity="0.92">${safe}</text>
</svg>`;
	return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
function sharePresentationWithEmail(deckId, email, role = "view") {
	const decks = loadAllPresentations();
	const index = decks.findIndex((d) => d.id === deckId);
	if (index === -1) return null;
	const targetDeck = { ...decks[index] };
	const cleanEmail = email.trim().toLowerCase();
	const existingShared = targetDeck.sharedWith ? [...targetDeck.sharedWith] : [];
	const colIndex = existingShared.findIndex((c) => c.email.toLowerCase() === cleanEmail);
	if (colIndex >= 0) existingShared[colIndex] = {
		...existingShared[colIndex],
		role,
		sharedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
	else existingShared.push({
		email: cleanEmail,
		role,
		sharedAt: (/* @__PURE__ */ new Date()).toISOString()
	});
	targetDeck.sharedWith = existingShared;
	targetDeck.updated_at = (/* @__PURE__ */ new Date()).toISOString();
	decks[index] = targetDeck;
	saveAllPresentations(decks);
	return targetDeck;
}
function removeCollaboratorFromPresentation(deckId, email) {
	const decks = loadAllPresentations();
	const index = decks.findIndex((d) => d.id === deckId);
	if (index === -1) return null;
	const targetDeck = { ...decks[index] };
	const cleanEmail = email.trim().toLowerCase();
	targetDeck.sharedWith = (targetDeck.sharedWith || []).filter((c) => c.email.toLowerCase() !== cleanEmail);
	targetDeck.updated_at = (/* @__PURE__ */ new Date()).toISOString();
	decks[index] = targetDeck;
	saveAllPresentations(decks);
	return targetDeck;
}
function getSampleDecks() {
	const currentEmail = getCurrentUserEmail();
	const year = (/* @__PURE__ */ new Date()).getFullYear();
	const aiCover = generateEditorialSlideSvg(`AI Strategy & Roadmap ${year}`, "sapphire");
	const pitchCover = generateEditorialSlideSvg("Investor Pitch Deck", "indigo");
	return [{
		id: "deck-ai-strategy-2026",
		title: `AI Strategy & Roadmap ${year}`,
		topic: "Artificial Intelligence Enterprise Transformation",
		ownerEmail: currentEmail,
		sharedWith: [],
		slideCount: 5,
		cover: aiCover,
		updated_at: (/* @__PURE__ */ new Date(Date.now() - 36e5)).toISOString(),
		slides: [{
			title: `AI Strategy & Enterprise Roadmap ${year}`,
			bullets: [
				"Autonomous Agents & Real-Time Intelligence",
				"Accelerating Workflow Automation & Efficiency",
				"Data Governance, Security, and Scalability"
			],
			notes: "Welcome everyone to our AI strategic briefing.",
			image_url: aiCover
		}, {
			title: "Executive Architecture & Key Drivers",
			bullets: [
				"Modular intelligence routing for analysis, vision, and code",
				"Multi-tenant data isolation and edge delivery",
				"Real-time search grounding & persistent project memory"
			],
			notes: "Focusing on architectural resilience and system speed."
		}]
	}, {
		id: "deck-shared-pitch-deck",
		title: "Shared Investor Pitch Deck",
		topic: "Series A Funding Round & Market Expansion",
		ownerEmail: "partner@collaborator.com",
		sharedWith: [{
			email: currentEmail,
			role: "edit",
			sharedAt: (/* @__PURE__ */ new Date(Date.now() - 72e5)).toISOString()
		}],
		isSharedWithMe: true,
		userRole: "edit",
		slideCount: 4,
		cover: pitchCover,
		updated_at: (/* @__PURE__ */ new Date(Date.now() - 72e5)).toISOString(),
		slides: [{
			title: "Series A Investor Deck — Growth & Vision",
			bullets: [
				"Exponential 340% YoY ARR expansion",
				"Leading competitive moat with proprietary AI workflows",
				"Clear pathway to $10M ARR in next 18 months"
			],
			notes: "Shared by partner for collaborative review and slide edits.",
			image_url: pitchCover
		}]
	}];
}
export { loadAllPresentations as a, savePresentationAsset as c, useImageModelsCatalog as d, loadAllPresentationAssets as i, sharePresentationWithEmail as l, getCurrentUserEmail as n, removeCollaboratorFromPresentation as o, getPendingForwardedImage as r, saveAllPresentations as s, clearPendingForwardedImage as t, ImageModelTrainerModal as u };
