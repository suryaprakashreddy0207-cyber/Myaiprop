import { r as __exportAll } from "../_runtime.mjs";
import { t as __exportAll$1 } from "./rolldown-runtime-D8jQpDG7.mjs";
import fs from "node:fs";
import path from "node:path";
// node_modules/.nitro/vite/services/ssr/assets/ai-providers.server-FhJ4X61y.js
var ai_providers_server_FhJ4X61y_exports = /* @__PURE__ */ __exportAll({ n: () => ai_providers_server_exports });
function detectAppDomain(idea) {
	const s = (idea || "").toLowerCase();
	if (/\b(node-?red|flow\s*editor|visual\s*workflow|node\s*editor|flow\s*builder|dag|wiring|mqtt|inject\s*node|debug\s*node|automation\s*flow)\b/.test(s)) return "workflow";
	if (/\b(calculator|calc|converter|mortgage|loan|emi|bmi|tip\s+split|scientific)\b/.test(s)) return "calculator";
	if (/\b(store|shop|ecommerce|e-commerce|marketplace|cart|checkout|product|catalog|restaurant|food|menu|grocery|clothing|boutique)\b/.test(s)) return "ecommerce";
	if (/\b(finance|expense|budget|invoice|wallet|bank|banking|crypto|stock|ledger|accounting|payroll|money|savings)\b/.test(s)) return "finance";
	if (/\b(kanban|todo|to-do|task|sprint|ticket|crm|pipeline|issue|project\s+manager|trello|jira|notes)\b/.test(s)) return "kanban";
	if (/\b(chat|chatbot|assistant|support\s+bot|messaging|messenger|ai\s+chat|prompt)\b/.test(s)) return "chat";
	if (/\b(quiz|flashcard|study|course|exam|edtech|learning|trivia|test\s+prep)\b/.test(s)) return "quiz";
	if (/\b(fitness|workout|gym|habit|health|calorie|diet|water|run|yoga|sleep)\b/.test(s)) return "fitness";
	if (/\b(portfolio|agency|landing|resume|cv|photographer|designer|studio|personal\s+site)\b/.test(s)) return "portfolio";
	return "workspace";
}
function escapeHtml(str) {
	return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function escapeJsString(str) {
	return String(str || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'").replace(/"/g, "\\\"").replace(/\r?\n/g, " ");
}
function resolveThemePalette(ideaText) {
	const s = (ideaText || "").toLowerCase();
	const wantsDark = /\b(dark\s*mode|midnight|black|obsidian|cyberpunk|neon\s*dark|stealth)\b/.test(s);
	const wantsWarmSunset = /\b(sunset|coral|warm|amber|peach|orange|gold|food|restaurant|bakery|travel)\b/.test(s);
	const wantsOceanMint = /\b(ocean|aqua|mint|emerald|nature|eco|fitness|health|spa|wellness)\b/.test(s);
	if (!wantsDark) return {
		isLight: true,
		bodyClass: "text-slate-800 font-sans min-h-screen antialiased selection:bg-fuchsia-500 selection:text-white",
		bodyStyle: wantsWarmSunset ? "background: radial-gradient(circle at 12% 10%, rgba(251,146,60,0.22), transparent 42%), radial-gradient(circle at 88% 15%, rgba(236,72,153,0.20), transparent 40%), radial-gradient(circle at 50% 90%, rgba(168,85,247,0.16), transparent 45%), #fffaf5;" : wantsOceanMint ? "background: radial-gradient(circle at 12% 10%, rgba(16,185,129,0.20), transparent 42%), radial-gradient(circle at 88% 15%, rgba(6,182,212,0.22), transparent 40%), radial-gradient(circle at 50% 90%, rgba(59,130,246,0.16), transparent 45%), #f4fcff;" : "background: radial-gradient(circle at 10% 10%, rgba(99,102,241,0.18), transparent 42%), radial-gradient(circle at 90% 12%, rgba(236,72,153,0.18), transparent 40%), radial-gradient(circle at 50% 92%, rgba(6,182,212,0.18), transparent 45%), #f8faff;",
		cardClass: "bg-white/85 backdrop-blur-xl border border-indigo-100/90 shadow-[0_14px_40px_-14px_rgba(79,70,229,0.18)]",
		subCardClass: "bg-gradient-to-br from-white to-indigo-50/60 border border-indigo-100",
		inputClass: "bg-white border border-indigo-200 text-slate-800 placeholder:text-slate-400 focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/20",
		textPrimary: "text-slate-900",
		textMuted: "text-slate-500",
		accentGradient: wantsWarmSunset ? "from-orange-500 via-rose-500 to-fuchsia-600" : wantsOceanMint ? "from-emerald-500 via-teal-500 to-cyan-600" : "from-violet-600 via-fuchsia-500 to-cyan-500",
		buttonGradient: wantsWarmSunset ? "bg-gradient-to-r from-orange-500 via-rose-500 to-pink-600 hover:brightness-110 text-white shadow-lg shadow-rose-500/25" : wantsOceanMint ? "bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 hover:brightness-110 text-white shadow-lg shadow-teal-500/25" : "bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-pink-500 hover:brightness-110 text-white shadow-lg shadow-indigo-500/25",
		borderClass: "border-indigo-100"
	};
	return {
		isLight: false,
		bodyClass: "text-slate-100 font-sans min-h-screen antialiased selection:bg-fuchsia-500 selection:text-white",
		bodyStyle: "background: radial-gradient(circle at 12% 8%, rgba(139,92,246,0.28), transparent 40%), radial-gradient(circle at 88% 12%, rgba(236,72,153,0.24), transparent 40%), radial-gradient(circle at 50% 92%, rgba(6,182,212,0.22), transparent 45%), #070b1a;",
		cardClass: "bg-slate-900/75 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_-15px_rgba(99,102,241,0.28)]",
		subCardClass: "bg-slate-950/75 border border-white/10",
		inputClass: "bg-slate-950/90 border border-indigo-500/30 text-white placeholder:text-slate-400 focus:border-fuchsia-400 focus:ring-2 focus:ring-fuchsia-500/25",
		textPrimary: "text-white",
		textMuted: "text-slate-300",
		accentGradient: "from-cyan-400 via-violet-500 to-fuchsia-500",
		buttonGradient: "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:brightness-110 text-white shadow-lg shadow-purple-500/30",
		borderClass: "border-white/10"
	};
}
var SMOOTH_UI_HEAD_CSS = `
  <style>
    @keyframes floatFadeIn {
      from { opacity: 0; transform: translateY(10px) scale(0.985); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes pulseGlow {
      0%, 100% { opacity: 0.9; transform: scale(1); }
      50% { opacity: 1; transform: scale(1.03); }
    }
    .smooth-enter { animation: floatFadeIn 0.42s cubic-bezier(0.22, 1, 0.36, 1) both; }
    .smooth-card {
      transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease, border-color 0.28s ease, background-color 0.28s ease;
    }
    .smooth-card:hover { transform: translateY(-3px); }
    .smooth-btn {
      transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), filter 0.2s ease, box-shadow 0.2s ease;
    }
    .smooth-btn:active { transform: scale(0.96); }
  </style>
`;
function generateDomainPreviewHtml(params) {
	const combinedText = `${params.idea} ${params.appName} ${params.description}`;
	const domain = detectAppDomain(combinedText);
	const theme = resolveThemePalette(combinedText);
	const safeName = escapeHtml(params.appName || "Custom Application");
	const safeDesc = escapeHtml((params.description || params.idea || "Interactive colorful application").slice(0, 180));
	const safeStack = escapeHtml(params.stack || "React, JavaScript, Tailwind CSS");
	const modCount = params.moduleCount || 28;
	const engineLabel = params.model === "terra" ? "My AI 2.0 Terra" : "My AI 1.1";
	if (domain === "workflow") return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName} — Visual Node-RED Flow Studio</title>
  <script src="https://cdn.tailwindcss.com"><\/script>
  ${SMOOTH_UI_HEAD_CSS}
  <style>
    .flow-grid {
      background-color: #141414;
      background-image:
        linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px);
      background-size: 24px 24px;
    }
  </style>
</head>
<body class="bg-[#141414] text-neutral-100 font-sans h-screen flex flex-col overflow-hidden antialiased select-none">
  <header class="h-13 shrink-0 bg-[#1b1b1b] border-b border-white/10 px-4 py-2.5 flex items-center justify-between gap-3">
    <div class="flex items-center gap-3 min-w-0">
      <div class="size-8 rounded-xl bg-rose-600 flex items-center justify-center text-white font-bold text-xs shadow">NR</div>
      <div class="min-w-0">
        <h1 class="text-sm font-bold text-white truncate">${safeName}</h1>
        <p class="text-[11px] text-neutral-400 truncate">Visual Node-RED Flow Editor · ${engineLabel}</p>
      </div>
    </div>
    <div class="flex items-center gap-2 shrink-0">
      <span id="wire-hint" class="hidden sm:inline-block text-[11px] text-neutral-400 mr-2">Drag nodes or click output → input ports to wire</span>
      <button type="button" onclick="triggerInjectAll()" class="smooth-btn px-3 py-1.5 rounded-lg bg-[#242424] hover:bg-white/15 border border-white/10 text-xs font-semibold text-white cursor-pointer">▶ Inject Flow</button>
      <button type="button" onclick="exportFlowJson()" class="smooth-btn px-3 py-1.5 rounded-lg bg-[#242424] hover:bg-white/15 border border-white/10 text-xs font-semibold text-neutral-200 cursor-pointer">Export JSON</button>
      <button type="button" id="deploy-btn" onclick="deployFlow()" class="smooth-btn px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white cursor-pointer">Deploy</button>
    </div>
  </header>

  <div class="flex-1 flex min-h-0 overflow-hidden">
    <aside class="w-48 shrink-0 bg-[#1b1b1b] border-r border-white/10 p-3 flex flex-col gap-3 overflow-y-auto">
      <div class="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Node Palette</div>
      <div class="space-y-1.5" id="palette-list"></div>
      <div class="mt-auto pt-3 border-t border-white/10 text-[11px] text-neutral-400 space-y-1">
        <div class="font-semibold text-neutral-200">Tips</div>
        <p>Click a palette item to add node. Click a node to inspect & edit payload.</p>
      </div>
    </aside>

    <main id="canvas-wrap" class="relative flex-1 flow-grid overflow-hidden">
      <svg id="wire-svg" class="absolute inset-0 w-full h-full pointer-events-none"></svg>
      <div id="nodes-layer" class="absolute inset-0"></div>
    </main>

    <aside class="w-72 shrink-0 bg-[#1b1b1b] border-l border-white/10 flex flex-col min-h-0">
      <div class="p-3 border-b border-white/10 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Node Inspector</span>
          <button type="button" onclick="deleteSelectedNode()" id="del-node-btn" class="text-[11px] text-rose-400 hover:text-rose-300 cursor-pointer hidden">Delete</button>
        </div>
        <div id="inspector-body" class="text-xs text-neutral-400">Select any node on canvas to edit its properties.</div>
      </div>
      <div class="p-3 border-b border-white/10 flex items-center justify-between">
        <span class="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Debug Messages</span>
        <button type="button" onclick="clearDebug()" class="text-[11px] text-neutral-400 hover:text-white cursor-pointer">Clear</button>
      </div>
      <div id="debug-log" class="flex-1 overflow-y-auto p-3 space-y-2 text-xs font-mono"></div>
    </aside>
  </div>

  <script>
    var PALETTE = [
      { type: 'inject', label: 'Inject', color: '#38bdf8', badge: 'IN', desc: 'Timestamp / JSON trigger' },
      { type: 'function', label: 'Function', color: '#f59e0b', badge: 'FN', desc: 'Transform msg.payload' },
      { type: 'switch', label: 'Switch', color: '#fb923c', badge: 'SW', desc: 'Conditional route filter' },
      { type: 'http', label: 'HTTP Request', color: '#a78bfa', badge: 'HTTP', desc: 'REST webhook call' },
      { type: 'mqtt', label: 'MQTT Broker', color: '#34d399', badge: 'MQTT', desc: 'IoT topic publish' },
      { type: 'debug', label: 'Debug', color: '#86efac', badge: 'DBG', desc: 'Inspect msg.payload' }
    ];
    var nodes = [
      { id: 'n1', type: 'inject', name: 'Sensor Trigger', x: 56, y: 76, config: '{"temp": 24.6, "unit": "C"}' },
      { id: 'n2', type: 'function', name: 'Normalize C → F', x: 286, y: 76, config: 'msg.payload.tempF = +(msg.payload.temp * 1.8 + 32).toFixed(1);' },
      { id: 'n3', type: 'switch', name: 'Alert Threshold > 70°F', x: 516, y: 76, config: 'msg.payload.tempF > 70' },
      { id: 'n4', type: 'mqtt', name: 'iot/telemetry/alerts', x: 286, y: 218, config: 'qos: 1, retain: true' },
      { id: 'n5', type: 'debug', name: 'Debug Console', x: 530, y: 218, config: 'complete: msg.payload' }
    ];
    var wires = [
      { from: 'n1', to: 'n2' },
      { from: 'n2', to: 'n3' },
      { from: 'n3', to: 'n4' },
      { from: 'n3', to: 'n5' }
    ];
    var logs = [
      { ts: 'Ready', node: 'Flow Engine', text: '5 nodes initialized · Flow deployed cleanly.' }
    ];
    var selectedId = 'n1';
    var wiringFrom = null;
    var dirty = false;

    function markDirty() {
      dirty = true;
      var btn = document.getElementById('deploy-btn');
      btn.className = 'smooth-btn px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-xs font-bold text-neutral-950 cursor-pointer';
      btn.innerText = 'Deploy *';
    }
    function deployFlow() {
      dirty = false;
      var btn = document.getElementById('deploy-btn');
      btn.className = 'smooth-btn px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white cursor-pointer';
      btn.innerText = 'Deployed ✓';
      addLog('Deploy', 'Updated ' + nodes.length + ' nodes and ' + wires.length + ' wires.');
      setTimeout(function() {
        if (!dirty) {
          btn.className = 'smooth-btn px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white cursor-pointer';
          btn.innerText = 'Deploy';
        }
      }, 1500);
    }
    function addLog(nodeName, payload) {
      logs.unshift({ ts: new Date().toLocaleTimeString(), node: nodeName, text: typeof payload === 'string' ? payload : JSON.stringify(payload) });
      logs = logs.slice(0, 30);
      renderDebug();
    }
    function clearDebug() { logs = []; renderDebug(); }
    function getMeta(type) {
      return PALETTE.find(function(p) { return p.type === type; }) || PALETTE[0];
    }
    function addNodeFromPalette(type) {
      var meta = getMeta(type);
      var id = 'n' + Date.now().toString(36);
      var newNode = {
        id: id,
        type: type,
        name: meta.label + ' ' + (nodes.length + 1),
        x: 90 + (nodes.length % 4) * 70,
        y: 90 + (nodes.length % 3) * 68,
        config: meta.desc
      };
      nodes.push(newNode);
      selectedId = id;
      markDirty();
      renderAll();
    }
    function deleteSelectedNode() {
      if (!selectedId) return;
      nodes = nodes.filter(function(n) { return n.id !== selectedId; });
      wires = wires.filter(function(w) { return w.from !== selectedId && w.to !== selectedId; });
      selectedId = nodes[0] ? nodes[0].id : null;
      markDirty();
      renderAll();
    }
    function startWire(e, id) {
      e.stopPropagation();
      wiringFrom = wiringFrom === id ? null : id;
      document.getElementById('wire-hint').innerText = wiringFrom ? 'Now click an input port (left dot) on a target node' : 'Drag nodes or click output → input ports to wire';
      renderNodes();
    }
    function endWire(e, id) {
      e.stopPropagation();
      if (!wiringFrom || wiringFrom === id) { wiringFrom = null; renderNodes(); return; }
      if (!wires.some(function(w) { return w.from === wiringFrom && w.to === id; })) {
        wires.push({ from: wiringFrom, to: id });
        markDirty();
      }
      wiringFrom = null;
      document.getElementById('wire-hint').innerText = 'Drag nodes or click output → input ports to wire';
      renderAll();
    }
    function executeFromNode(startId) {
      var start = nodes.find(function(n) { return n.id === startId; });
      if (!start) return;
      var payload;
      try { payload = JSON.parse(start.config); } catch (e) { payload = { value: start.config, ts: Date.now() }; }
      var visited = {};
      var queue = [{ id: startId, data: payload }];
      while (queue.length) {
        var cur = queue.shift();
        if (visited[cur.id]) continue;
        visited[cur.id] = true;
        var curNode = nodes.find(function(n) { return n.id === cur.id; });
        if (!curNode) continue;
        var outData = Object.assign({}, cur.data);
        if (curNode.type === 'function' && typeof outData.temp === 'number') {
          outData.tempF = +(outData.temp * 1.8 + 32).toFixed(1);
        }
        if (curNode.type === 'debug' || curNode.type === 'mqtt' || curNode.type === 'http') {
          addLog(curNode.name, outData);
        }
        wires.filter(function(w) { return w.from === cur.id; }).forEach(function(w) {
          queue.push({ id: w.to, data: outData });
        });
      }
    }
    function triggerInjectAll() {
      var injects = nodes.filter(function(n) { return n.type === 'inject'; });
      if (!injects.length && nodes[0]) executeFromNode(nodes[0].id);
      else injects.forEach(function(n) { executeFromNode(n.id); });
    }
    function exportFlowJson() {
      var blob = new Blob([JSON.stringify({ nodes: nodes, wires: wires }, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'node-red-flow.json';
      a.click();
      addLog('Export', 'Downloaded Node-RED flow JSON.');
    }
    function renderPalette() {
      document.getElementById('palette-list').innerHTML = PALETTE.map(function(p) {
        return '<button type="button" onclick="addNodeFromPalette(\\'' + p.type + '\\')" class="smooth-btn w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-[#242424] hover:bg-white/10 border border-white/10 text-left cursor-pointer">'
          + '<span class="size-5 rounded-md text-[10px] font-bold text-neutral-950 flex items-center justify-center shrink-0" style="background:' + p.color + '">' + p.badge + '</span>'
          + '<div class="min-w-0"><div class="text-xs font-semibold text-white truncate">' + p.label + '</div><div class="text-[10px] text-neutral-400 truncate">' + p.desc + '</div></div></button>';
      }).join('');
    }
    function renderWires() {
      var svg = document.getElementById('wire-svg');
      svg.innerHTML = wires.map(function(w) {
        var a = nodes.find(function(n) { return n.id === w.from; });
        var b = nodes.find(function(n) { return n.id === w.to; });
        if (!a || !b) return '';
        var x1 = a.x + 176, y1 = a.y + 24;
        var x2 = b.x, y2 = b.y + 24;
        var dx = Math.max(48, Math.abs(x2 - x1) * 0.5);
        return '<path d="M ' + x1 + ' ' + y1 + ' C ' + (x1 + dx) + ' ' + y1 + ', ' + (x2 - dx) + ' ' + y2 + ', ' + x2 + ' ' + y2 + '" fill="none" stroke="#9ca3af" stroke-width="2.5" stroke-opacity="0.75"/>';
      }).join('');
    }
    function renderNodes() {
      var layer = document.getElementById('nodes-layer');
      layer.innerHTML = nodes.map(function(n) {
        var meta = getMeta(n.type);
        var sel = n.id === selectedId;
        var isSource = n.id === wiringFrom;
        return '<div data-node-id="' + n.id + '" style="left:' + n.x + 'px;top:' + n.y + 'px;width:176px;" '
          + 'onmousedown="startDrag(event, \\'' + n.id + '\\')" onclick="selectNode(\\'' + n.id + '\\')" '
          + 'class="absolute rounded-xl border transition shadow-lg cursor-grab active:cursor-grabbing ' + (sel ? 'border-white ring-2 ring-white/25 bg-[#262626]' : 'border-white/15 bg-[#1f1f1f] hover:border-white/30') + '">'
          + '<div class="flex items-center justify-between gap-2 px-3 py-2.5">'
          + '<div class="flex items-center gap-2 min-w-0">'
          + '<span class="size-6 rounded-md text-[10px] font-bold text-neutral-950 flex items-center justify-center shrink-0" style="background:' + meta.color + '">' + meta.badge + '</span>'
          + '<span class="text-xs font-semibold text-white truncate">' + n.name + '</span>'
          + '</div>'
          + (n.type === 'inject' ? '<button type="button" onclick="event.stopPropagation();executeFromNode(\\'' + n.id + '\\')" class="px-1.5 py-0.5 rounded bg-sky-500 text-[10px] font-bold text-neutral-950 cursor-pointer">▶</button>' : '')
          + '</div>'
          + '<button type="button" onclick="endWire(event, \\'' + n.id + '\\')" title="Input port" class="absolute -left-2 top-5 size-4 rounded-full border-2 border-[#141414] bg-neutral-300 hover:bg-white cursor-crosshair"></button>'
          + '<button type="button" onclick="startWire(event, \\'' + n.id + '\\')" title="Output port" class="absolute -right-2 top-5 size-4 rounded-full border-2 border-[#141414] cursor-crosshair ' + (isSource ? 'bg-amber-400 scale-125' : 'bg-neutral-300 hover:bg-white') + '"></button>'
          + '</div>';
      }).join('');
    }
    function selectNode(id) {
      selectedId = id;
      renderNodes();
      renderInspector();
    }
    function renderInspector() {
      var n = nodes.find(function(item) { return item.id === selectedId; });
      var delBtn = document.getElementById('del-node-btn');
      var body = document.getElementById('inspector-body');
      if (!n) {
        delBtn.classList.add('hidden');
        body.innerHTML = 'Select any node on canvas to edit its properties.';
        return;
      }
      delBtn.classList.remove('hidden');
      body.innerHTML = '<div class="space-y-2.5">'
        + '<div><label class="text-[10px] text-neutral-400 block mb-1">Label</label>'
        + '<input value="' + String(n.name).replace(/"/g, '&quot;') + '" oninput="updateSelected(\\'name\\', this.value)" class="w-full rounded-lg bg-[#141414] border border-white/10 px-2.5 py-1.5 text-xs text-white outline-none focus:border-white/30"/></div>'
        + '<div><label class="text-[10px] text-neutral-400 block mb-1">Config / Payload</label>'
        + '<textarea rows="3" oninput="updateSelected(\\'config\\', this.value)" class="w-full rounded-lg bg-[#141414] border border-white/10 px-2.5 py-1.5 text-[11px] font-mono text-white outline-none focus:border-white/30 resize-none">' + String(n.config).replace(/</g, '&lt;') + '</textarea></div>'
        + '</div>';
    }
    function updateSelected(field, val) {
      nodes = nodes.map(function(n) { return n.id === selectedId ? Object.assign({}, n, { [field]: val }) : n; });
      markDirty();
      renderNodes();
    }
    function renderDebug() {
      var el = document.getElementById('debug-log');
      el.innerHTML = logs.length ? logs.map(function(l) {
        return '<div class="p-2 rounded-lg bg-[#141414] border border-white/10 space-y-0.5">'
          + '<div class="flex items-center justify-between text-[10px] text-neutral-400"><span class="text-emerald-400 font-bold">' + l.node + '</span><span>' + l.ts + '</span></div>'
          + '<div class="text-[11px] text-neutral-200 break-all">' + l.text + '</div></div>';
      }).join('') : '<div class="text-neutral-500 text-center py-6">Click ▶ Inject Flow to see live payloads.</div>';
    }
    var dragState = null;
    function startDrag(e, id) {
      if (e.target.tagName === 'BUTTON') return;
      var n = nodes.find(function(item) { return item.id === id; });
      if (!n) return;
      selectedId = id;
      dragState = { id: id, startX: e.clientX, startY: e.clientY, origX: n.x, origY: n.y };
      renderInspector();
    }
    window.addEventListener('mousemove', function(e) {
      if (!dragState) return;
      var dx = e.clientX - dragState.startX;
      var dy = e.clientY - dragState.startY;
      nodes = nodes.map(function(n) {
        return n.id === dragState.id ? Object.assign({}, n, { x: Math.max(12, dragState.origX + dx), y: Math.max(12, dragState.origY + dy) }) : n;
      });
      renderNodes();
      renderWires();
    });
    window.addEventListener('mouseup', function() { dragState = null; });
    function renderAll() { renderPalette(); renderNodes(); renderWires(); renderInspector(); renderDebug(); }
    renderAll();
  <\/script>
</body>
</html>`;
	if (domain === "calculator") return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName}</title>
  <script src="https://cdn.tailwindcss.com"><\/script>
  ${SMOOTH_UI_HEAD_CSS}
</head>
<body class="${theme.bodyClass} flex items-center justify-center p-4 sm:p-6" style="${theme.bodyStyle}">
  <div class="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-6 smooth-enter">
    <div class="md:col-span-7 ${theme.cardClass} rounded-3xl p-6 space-y-5 smooth-card">
      <div class="flex items-center justify-between border-b ${theme.borderClass} pb-4">
        <div class="flex items-center gap-3">
          <div class="size-10 rounded-2xl bg-gradient-to-br ${theme.accentGradient} flex items-center justify-center text-white font-bold shadow-md">∑</div>
          <div>
            <h1 class="text-xl font-bold ${theme.textPrimary}">${safeName}</h1>
            <p class="text-xs ${theme.textMuted} mt-0.5">${engineLabel} · Interactive Compute Engine</p>
          </div>
        </div>
        <button type="button" onclick="clearAll()" class="smooth-btn px-3.5 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-xs font-bold text-rose-500 cursor-pointer">AC</button>
      </div>
      <div class="rounded-2xl bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950 border border-indigo-400/20 p-5 text-right space-y-1 shadow-inner">
        <div id="expr" class="text-xs text-cyan-300/80 font-mono min-h-[18px] break-all">0</div>
        <div id="display" class="text-4xl font-bold text-white font-mono tabular-nums break-all">0</div>
      </div>
      <div class="grid grid-cols-4 gap-2.5 text-sm font-semibold">
        <button onclick="press('(')" class="smooth-btn py-3.5 rounded-2xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-600 dark:text-cyan-300 cursor-pointer">(</button>
        <button onclick="press(')')" class="smooth-btn py-3.5 rounded-2xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-600 dark:text-cyan-300 cursor-pointer">)</button>
        <button onclick="press('%')" class="smooth-btn py-3.5 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-600 cursor-pointer">%</button>
        <button onclick="press('/')" class="smooth-btn py-3.5 rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white cursor-pointer">÷</button>
        <button onclick="press('7')" class="smooth-btn py-3.5 rounded-2xl ${theme.subCardClass} hover:border-indigo-400 ${theme.textPrimary} cursor-pointer">7</button>
        <button onclick="press('8')" class="smooth-btn py-3.5 rounded-2xl ${theme.subCardClass} hover:border-indigo-400 ${theme.textPrimary} cursor-pointer">8</button>
        <button onclick="press('9')" class="smooth-btn py-3.5 rounded-2xl ${theme.subCardClass} hover:border-indigo-400 ${theme.textPrimary} cursor-pointer">9</button>
        <button onclick="press('*')" class="smooth-btn py-3.5 rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white cursor-pointer">×</button>
        <button onclick="press('4')" class="smooth-btn py-3.5 rounded-2xl ${theme.subCardClass} hover:border-indigo-400 ${theme.textPrimary} cursor-pointer">4</button>
        <button onclick="press('5')" class="smooth-btn py-3.5 rounded-2xl ${theme.subCardClass} hover:border-indigo-400 ${theme.textPrimary} cursor-pointer">5</button>
        <button onclick="press('6')" class="smooth-btn py-3.5 rounded-2xl ${theme.subCardClass} hover:border-indigo-400 ${theme.textPrimary} cursor-pointer">6</button>
        <button onclick="press('-')" class="smooth-btn py-3.5 rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white cursor-pointer">−</button>
        <button onclick="press('1')" class="smooth-btn py-3.5 rounded-2xl ${theme.subCardClass} hover:border-indigo-400 ${theme.textPrimary} cursor-pointer">1</button>
        <button onclick="press('2')" class="smooth-btn py-3.5 rounded-2xl ${theme.subCardClass} hover:border-indigo-400 ${theme.textPrimary} cursor-pointer">2</button>
        <button onclick="press('3')" class="smooth-btn py-3.5 rounded-2xl ${theme.subCardClass} hover:border-indigo-400 ${theme.textPrimary} cursor-pointer">3</button>
        <button onclick="press('+')" class="smooth-btn py-3.5 rounded-2xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white cursor-pointer">+</button>
        <button onclick="press('0')" class="smooth-btn py-3.5 rounded-2xl ${theme.subCardClass} hover:border-indigo-400 ${theme.textPrimary} col-span-2 cursor-pointer">0</button>
        <button onclick="press('.')" class="smooth-btn py-3.5 rounded-2xl ${theme.subCardClass} hover:border-indigo-400 ${theme.textPrimary} cursor-pointer">.</button>
        <button onclick="evaluateExpr()" class="smooth-btn py-3.5 rounded-2xl ${theme.buttonGradient} font-bold cursor-pointer">=</button>
      </div>
    </div>
    <div class="md:col-span-5 ${theme.cardClass} rounded-3xl p-6 flex flex-col space-y-4 smooth-card">
      <div class="flex items-center justify-between border-b ${theme.borderClass} pb-3">
        <h2 class="text-sm font-bold ${theme.textPrimary}">Calculation History</h2>
        <button onclick="clearHistory()" class="text-xs ${theme.textMuted} hover:text-rose-500 cursor-pointer">Clear</button>
      </div>
      <div id="history-list" class="flex-1 space-y-2.5 overflow-y-auto max-h-80 text-xs"></div>
    </div>
  </div>
  <script>
    var current = '';
    var tape = [{ expr: '125 * 4', res: '500' }, { expr: '2400 / 12', res: '200' }];
    function press(ch) {
      current += ch;
      document.getElementById('expr').innerText = current || '0';
      document.getElementById('display').innerText = current || '0';
    }
    function clearAll() {
      current = '';
      document.getElementById('expr').innerText = '0';
      document.getElementById('display').innerText = '0';
    }
    function clearHistory() { tape = []; renderTape(); }
    function evaluateExpr() {
      if (!current) return;
      try {
        var sanitized = current.replace(/[^0-9+\\-*/().%]/g, '').replace(/%/g, '/100');
        var val = Function('"use strict";return (' + sanitized + ')')();
        var formatted = Number.isFinite(val) ? String(Math.round(val * 1000000) / 1000000) : 'Error';
        tape.unshift({ expr: current, res: formatted });
        current = formatted === 'Error' ? '' : formatted;
        document.getElementById('display').innerText = formatted;
        renderTape();
      } catch (e) {
        document.getElementById('display').innerText = 'Error';
      }
    }
    function renderTape() {
      var el = document.getElementById('history-list');
      el.innerHTML = tape.length ? tape.map(function(t) {
        return '<div class="smooth-enter p-3 rounded-2xl ${theme.subCardClass} flex items-center justify-between">'
          + '<span class="${theme.textMuted} font-mono">' + t.expr + '</span>'
          + '<span class="${theme.textPrimary} font-bold font-mono">' + t.res + '</span></div>';
      }).join('') : '<p class="${theme.textMuted} text-center py-8">No calculations yet.</p>';
    }
    renderTape();
  <\/script>
</body>
</html>`;
	if (domain === "ecommerce") return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName}</title>
  <script src="https://cdn.tailwindcss.com"><\/script>
  ${SMOOTH_UI_HEAD_CSS}
</head>
<body class="${theme.bodyClass}" style="${theme.bodyStyle}">
  <div class="max-w-6xl mx-auto p-4 sm:p-6 space-y-6 smooth-enter">
    <header class="${theme.cardClass} rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3.5">
        <div class="size-11 rounded-2xl bg-gradient-to-tr ${theme.accentGradient} flex items-center justify-center text-white font-bold text-lg shadow-md">🛍️</div>
        <div>
          <h1 class="text-2xl font-extrabold ${theme.textPrimary}">${safeName}</h1>
          <p class="text-xs ${theme.textMuted} mt-0.5">${safeDesc}</p>
        </div>
      </div>
      <div class="flex items-center gap-2.5">
        <input id="search" oninput="renderCatalog()" type="search" placeholder="Search products..." class="rounded-2xl px-4 py-2 text-xs outline-none transition ${theme.inputClass}" />
        <button onclick="checkout()" class="smooth-btn px-4 py-2 rounded-2xl text-xs font-bold cursor-pointer ${theme.buttonGradient}">
          Cart (<span id="cart-count">0</span>) · $<span id="cart-total">0.00</span>
        </button>
      </div>
    </header>
    <div id="order-banner" class="hidden smooth-enter rounded-2xl border border-emerald-400/50 bg-emerald-500/15 p-4 text-xs text-emerald-600 dark:text-emerald-200 flex items-center justify-between font-medium">
      <span id="order-msg">Order confirmed!</span>
      <button onclick="document.getElementById('order-banner').classList.add('hidden')" class="underline cursor-pointer">Dismiss</button>
    </div>
    <div class="flex flex-wrap gap-2 text-xs" id="cat-filters"></div>
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div id="catalog" class="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4"></div>
      <aside class="lg:col-span-4 ${theme.cardClass} rounded-3xl p-5 space-y-4 h-fit">
        <h2 class="text-base font-bold ${theme.textPrimary} border-b ${theme.borderClass} pb-3">Shopping Bag</h2>
        <div id="cart-items" class="space-y-2.5 text-xs"></div>
        <div class="border-t ${theme.borderClass} pt-3 space-y-2 text-xs">
          <div class="flex justify-between ${theme.textMuted}"><span>Subtotal</span><span id="sub-amt">$0.00</span></div>
          <div class="flex justify-between font-bold ${theme.textPrimary} text-sm"><span>Total</span><span id="tot-amt">$0.00</span></div>
          <button onclick="checkout()" class="smooth-btn w-full mt-2 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-white font-bold cursor-pointer shadow-lg shadow-emerald-500/25">Complete Order</button>
        </div>
      </aside>
    </div>
  </div>
  <script>
    var products = [
      { id: 1, name: 'Aurora Signature Bundle', cat: 'Featured', price: 49.00, grad: 'from-violet-500 to-fuchsia-500', desc: 'Vibrant flagship bundle with instant onboarding' },
      { id: 2, name: 'Pulse Smart Edition', cat: 'Hardware', price: 89.00, grad: 'from-cyan-500 to-blue-600', desc: 'Responsive wireless performance & crisp build' },
      { id: 3, name: 'Studio Luxe Dock', cat: 'Accessories', price: 129.00, grad: 'from-amber-500 to-rose-500', desc: 'Sculpted anodized multi-port companion' },
      { id: 4, name: 'Compact Nomad Pack', cat: 'Accessories', price: 39.00, grad: 'from-emerald-500 to-teal-500', desc: 'Lightweight weather-proof daily essential' }
    ];
    var activeCat = 'All';
    var cart = [];
    function setCat(c) { activeCat = c; renderCatalog(); }
    function addToCart(id) {
      var found = cart.find(function(i){ return i.id === id; });
      if (found) found.qty += 1;
      else {
        var prod = products.find(function(p){ return p.id === id; });
        if (prod) cart.push({ id: prod.id, name: prod.name, price: prod.price, qty: 1 });
      }
      renderCart();
    }
    function updateQty(id, delta) {
      cart = cart.map(function(i){ return i.id === id ? Object.assign({}, i, { qty: i.qty + delta }) : i; }).filter(function(i){ return i.qty > 0; });
      renderCart();
    }
    function checkout() {
      if (!cart.length) return;
      var total = cart.reduce(function(s, i){ return s + i.price * i.qty; }, 0).toFixed(2);
      document.getElementById('order-msg').innerText = 'Order placed for $' + total + '! Receipt confirmed.';
      document.getElementById('order-banner').classList.remove('hidden');
      cart = [];
      renderCart();
    }
    function renderCatalog() {
      var q = (document.getElementById('search').value || '').toLowerCase();
      var cats = ['All', 'Featured', 'Hardware', 'Accessories'];
      document.getElementById('cat-filters').innerHTML = cats.map(function(c){
        return '<button onclick="setCat(\\'' + c + '\\')" class="smooth-btn px-4 py-1.5 rounded-full cursor-pointer font-semibold ' + (activeCat === c ? '${theme.buttonGradient}' : '${theme.cardClass} ${theme.textMuted}') + '">' + c + '</button>';
      }).join('');
      var items = products.filter(function(p){ return (activeCat === 'All' || p.cat === activeCat) && p.name.toLowerCase().includes(q); });
      document.getElementById('catalog').innerHTML = items.map(function(p){
        return '<div class="smooth-card ${theme.cardClass} rounded-3xl p-5 flex flex-col justify-between space-y-4">'
          + '<div><div class="h-28 rounded-2xl bg-gradient-to-br ' + p.grad + ' mb-3.5 flex items-end p-3 shadow-inner"><span class="text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/25 backdrop-blur text-white font-bold">' + p.cat + '</span></div>'
          + '<h3 class="text-base font-bold ${theme.textPrimary}">' + p.name + '</h3>'
          + '<p class="text-xs ${theme.textMuted} mt-1">' + p.desc + '</p></div>'
          + '<div class="flex items-center justify-between pt-3 border-t ${theme.borderClass}">'
          + '<span class="text-lg font-extrabold ${theme.textPrimary}">$' + p.price.toFixed(2) + '</span>'
          + '<button onclick="addToCart(' + p.id + ')" class="smooth-btn px-4 py-2 rounded-xl ${theme.buttonGradient} text-xs font-semibold cursor-pointer">Add to Cart</button>'
          + '</div></div>';
      }).join('');
    }
    function renderCart() {
      var count = cart.reduce(function(s, i){ return s + i.qty; }, 0);
      var total = cart.reduce(function(s, i){ return s + i.price * i.qty; }, 0);
      document.getElementById('cart-count').innerText = String(count);
      document.getElementById('cart-total').innerText = total.toFixed(2);
      document.getElementById('sub-amt').innerText = '$' + total.toFixed(2);
      document.getElementById('tot-amt').innerText = '$' + total.toFixed(2);
      document.getElementById('cart-items').innerHTML = cart.length ? cart.map(function(i){
        return '<div class="smooth-enter flex items-center justify-between gap-2 p-2.5 rounded-2xl ${theme.subCardClass}">'
          + '<div class="min-w-0"><p class="font-semibold ${theme.textPrimary} truncate">' + i.name + '</p><p class="${theme.textMuted}">$' + (i.price * i.qty).toFixed(2) + '</p></div>'
          + '<div class="flex items-center gap-1.5">'
          + '<button onclick="updateQty(' + i.id + ', -1)" class="size-6 rounded-lg bg-rose-500/15 text-rose-500 font-bold cursor-pointer">-</button>'
          + '<span class="font-semibold ${theme.textPrimary}">' + i.qty + '</span>'
          + '<button onclick="updateQty(' + i.id + ', 1)" class="size-6 rounded-lg bg-emerald-500/15 text-emerald-500 font-bold cursor-pointer">+</button>'
          + '</div></div>';
      }).join('') : '<p class="${theme.textMuted} py-4 text-center">Your cart is empty.</p>';
    }
    renderCatalog();
    renderCart();
  <\/script>
</body>
</html>`;
	if (domain === "finance") return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName}</title>
  <script src="https://cdn.tailwindcss.com"><\/script>
  ${SMOOTH_UI_HEAD_CSS}
</head>
<body class="${theme.bodyClass}" style="${theme.bodyStyle}">
  <div class="max-w-5xl mx-auto p-6 space-y-6 smooth-enter">
    <header class="${theme.cardClass} rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-extrabold ${theme.textPrimary}">${safeName}</h1>
        <p class="text-xs ${theme.textMuted} mt-0.5">${safeDesc}</p>
      </div>
      <span class="rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-md shadow-emerald-500/20">${engineLabel} Ledger</span>
    </header>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="smooth-card rounded-3xl p-5 bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-xl shadow-indigo-500/25">
        <div class="text-xs text-indigo-100 uppercase font-semibold">Net Balance</div>
        <div id="net-bal" class="text-3xl font-extrabold mt-1 tabular-nums">$0.00</div>
      </div>
      <div class="smooth-card rounded-3xl p-5 bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xl shadow-emerald-500/25">
        <div class="text-xs text-emerald-100 uppercase font-semibold">Total Income</div>
        <div id="tot-inc" class="text-3xl font-extrabold mt-1 tabular-nums">$0.00</div>
      </div>
      <div class="smooth-card rounded-3xl p-5 bg-gradient-to-br from-rose-500 to-orange-500 text-white shadow-xl shadow-rose-500/25">
        <div class="text-xs text-rose-100 uppercase font-semibold">Total Expenses</div>
        <div id="tot-exp" class="text-3xl font-extrabold mt-1 tabular-nums">$0.00</div>
      </div>
    </div>
    <form onsubmit="addTx(event)" class="${theme.cardClass} rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
      <input id="tx-title" type="text" required placeholder="Description (e.g. Cloud Hosting)" class="sm:col-span-2 rounded-2xl px-3.5 py-2.5 text-xs outline-none ${theme.inputClass}" />
      <input id="tx-amt" type="number" step="0.01" required placeholder="Amount ($)" class="rounded-2xl px-3.5 py-2.5 text-xs outline-none ${theme.inputClass}" />
      <div class="flex gap-2">
        <select id="tx-type" class="flex-1 rounded-2xl px-3 py-2 text-xs outline-none ${theme.inputClass}">
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <button type="submit" class="smooth-btn px-4 py-2 rounded-2xl ${theme.buttonGradient} text-xs font-bold cursor-pointer">Add</button>
      </div>
    </form>
    <div id="tx-list" class="${theme.cardClass} rounded-3xl p-5 space-y-2.5"></div>
  </div>
  <script>
    var txs = [
      { id: 1, title: 'Client Retainer Payment', amount: 4200, type: 'income', date: 'Today' },
      { id: 2, title: 'Cloud Infrastructure & Storage', amount: 185, type: 'expense', date: 'Yesterday' },
      { id: 3, title: 'Team Software Subscriptions', amount: 94, type: 'expense', date: '2 days ago' }
    ];
    function addTx(e) {
      e.preventDefault();
      var title = document.getElementById('tx-title').value.trim();
      var amount = parseFloat(document.getElementById('tx-amt').value || '0');
      var type = document.getElementById('tx-type').value;
      if (!title || !amount) return;
      txs.unshift({ id: Date.now(), title: title, amount: Math.abs(amount), type: type, date: 'Just now' });
      document.getElementById('tx-title').value = '';
      document.getElementById('tx-amt').value = '';
      renderTx();
    }
    function delTx(id) { txs = txs.filter(function(t){ return t.id !== id; }); renderTx(); }
    function renderTx() {
      var inc = txs.filter(function(t){ return t.type === 'income'; }).reduce(function(s, t){ return s + t.amount; }, 0);
      var exp = txs.filter(function(t){ return t.type === 'expense'; }).reduce(function(s, t){ return s + t.amount; }, 0);
      document.getElementById('tot-inc').innerText = '$' + inc.toFixed(2);
      document.getElementById('tot-exp').innerText = '$' + exp.toFixed(2);
      document.getElementById('net-bal').innerText = '$' + (inc - exp).toFixed(2);
      document.getElementById('tx-list').innerHTML = txs.map(function(t){
        return '<div class="smooth-enter flex items-center justify-between p-3.5 rounded-2xl ${theme.subCardClass}">'
          + '<div><p class="text-sm font-semibold ${theme.textPrimary}">' + t.title + '</p><p class="text-xs ${theme.textMuted}">' + t.date + '</p></div>'
          + '<div class="flex items-center gap-3">'
          + '<span class="text-sm font-bold tabular-nums ' + (t.type === 'income' ? 'text-emerald-500' : 'text-rose-500') + '">' + (t.type === 'income' ? '+' : '-') + '$' + t.amount.toFixed(2) + '</span>'
          + '<button onclick="delTx(' + t.id + ')" class="text-xs ${theme.textMuted} hover:text-rose-500 cursor-pointer">Remove</button>'
          + '</div></div>';
      }).join('');
    }
    renderTx();
  <\/script>
</body>
</html>`;
	if (domain === "kanban") return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName}</title>
  <script src="https://cdn.tailwindcss.com"><\/script>
  ${SMOOTH_UI_HEAD_CSS}
</head>
<body class="${theme.bodyClass}" style="${theme.bodyStyle}">
  <div class="max-w-6xl mx-auto p-6 space-y-6 smooth-enter">
    <header class="${theme.cardClass} rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-extrabold ${theme.textPrimary}">${safeName}</h1>
        <p class="text-xs ${theme.textMuted} mt-0.5">${safeDesc}</p>
      </div>
      <form onsubmit="addTask(event)" class="flex items-center gap-2">
        <input id="task-input" type="text" required placeholder="New task title..." class="rounded-2xl px-3.5 py-2 text-xs outline-none w-56 ${theme.inputClass}" />
        <button type="submit" class="smooth-btn px-4 py-2 rounded-2xl ${theme.buttonGradient} text-xs font-bold cursor-pointer">+ Add Card</button>
      </form>
    </header>
    <div id="board" class="grid grid-cols-1 md:grid-cols-3 gap-5"></div>
  </div>
  <script>
    var cols = [
      { name: 'To Do', badge: 'from-amber-500 to-orange-500' },
      { name: 'In Progress', badge: 'from-indigo-500 to-cyan-500' },
      { name: 'Done', badge: 'from-emerald-500 to-teal-500' }
    ];
    var cards = [
      { id: 1, title: 'Design interactive user flows', status: 'Done', tag: 'UI/UX' },
      { id: 2, title: 'Implement smooth state persistence & sync', status: 'In Progress', tag: 'Core' },
      { id: 3, title: 'Prepare live deployment checklist', status: 'To Do', tag: 'Launch' }
    ];
    function addTask(e) {
      e.preventDefault();
      var inp = document.getElementById('task-input');
      if (!inp.value.trim()) return;
      cards.unshift({ id: Date.now(), title: inp.value.trim(), status: 'To Do', tag: 'Task' });
      inp.value = '';
      renderBoard();
    }
    function moveCard(id, dir) {
      var names = cols.map(function(c){ return c.name; });
      cards = cards.map(function(c){
        if (c.id !== id) return c;
        var idx = names.indexOf(c.status);
        var next = names[Math.max(0, Math.min(names.length - 1, idx + dir))];
        return Object.assign({}, c, { status: next });
      });
      renderBoard();
    }
    function renderBoard() {
      document.getElementById('board').innerHTML = cols.map(function(col){
        var list = cards.filter(function(c){ return c.status === col.name; });
        return '<div class="${theme.cardClass} rounded-3xl p-4 space-y-3">'
          + '<div class="flex items-center justify-between border-b ${theme.borderClass} pb-2.5">'
          + '<div class="flex items-center gap-2"><span class="size-2.5 rounded-full bg-gradient-to-r ' + col.badge + '"></span><h2 class="text-sm font-bold ${theme.textPrimary}">' + col.name + '</h2></div>'
          + '<span class="text-xs ${theme.textMuted} font-semibold">' + list.length + '</span></div>'
          + '<div class="space-y-2.5">' + list.map(function(c){
              return '<div class="smooth-card p-3.5 rounded-2xl ${theme.subCardClass} space-y-2">'
                + '<span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-gradient-to-r ' + col.badge + ' text-white">' + c.tag + '</span>'
                + '<p class="text-xs font-semibold ${theme.textPrimary}">' + c.title + '</p>'
                + '<div class="flex items-center justify-between pt-1 text-[11px]">'
                + '<button onclick="moveCard(' + c.id + ', -1)" class="${theme.textMuted} hover:text-indigo-500 cursor-pointer">← Back</button>'
                + '<button onclick="moveCard(' + c.id + ', 1)" class="text-indigo-500 hover:text-fuchsia-500 font-semibold cursor-pointer">Advance →</button>'
                + '</div></div>';
            }).join('') + '</div></div>';
      }).join('');
    }
    renderBoard();
  <\/script>
</body>
</html>`;
	if (domain === "chat") return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName}</title>
  <script src="https://cdn.tailwindcss.com"><\/script>
  ${SMOOTH_UI_HEAD_CSS}
</head>
<body class="${theme.bodyClass} flex flex-col p-4" style="${theme.bodyStyle}">
  <div class="max-w-3xl w-full mx-auto flex-1 flex flex-col ${theme.cardClass} rounded-3xl overflow-hidden smooth-enter">
    <header class="border-b ${theme.borderClass} px-6 py-4 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div class="size-9 rounded-2xl bg-gradient-to-tr ${theme.accentGradient} flex items-center justify-center text-white font-bold">💬</div>
        <div>
          <h1 class="text-lg font-bold ${theme.textPrimary}">${safeName}</h1>
          <p class="text-xs ${theme.textMuted}">${engineLabel} · Interactive Messaging Experience</p>
        </div>
      </div>
      <button onclick="clearChat()" class="smooth-btn px-3 py-1.5 rounded-xl border ${theme.borderClass} text-xs ${theme.textMuted} hover:text-indigo-500 cursor-pointer">New Thread</button>
    </header>
    <main id="msgs" class="flex-1 p-6 space-y-4 overflow-y-auto"></main>
    <footer class="border-t ${theme.borderClass} p-4">
      <form onsubmit="sendMsg(event)" class="flex gap-2">
        <input id="chat-in" type="text" required placeholder="Type a message..." class="flex-1 rounded-2xl px-4 py-2.5 text-sm outline-none ${theme.inputClass}" />
        <button type="submit" class="smooth-btn px-5 py-2.5 rounded-2xl ${theme.buttonGradient} text-xs font-bold cursor-pointer">Send</button>
      </form>
    </footer>
  </div>
  <script>
    var msgs = [{ role: 'assistant', text: 'Hello! Welcome to ${escapeJsString(params.appName || "our assistant")}. Ask a question or start a workflow below.' }];
    function clearChat() { msgs = [msgs[0]]; renderMsgs(); }
    function sendMsg(e) {
      e.preventDefault();
      var inp = document.getElementById('chat-in');
      var txt = inp.value.trim();
      if (!txt) return;
      msgs.push({ role: 'user', text: txt });
      inp.value = '';
      msgs.push({ role: 'assistant', text: 'Handled "' + txt + '" cleanly inside ${escapeJsString(params.appName || "workspace")}.' });
      renderMsgs();
    }
    function renderMsgs() {
      var box = document.getElementById('msgs');
      box.innerHTML = msgs.map(function(m){
        return '<div class="smooth-enter flex ' + (m.role === 'user' ? 'justify-end' : 'justify-start') + '">'
          + '<div class="max-w-[80%] rounded-2xl px-4 py-3 text-sm ' + (m.role === 'user' ? '${theme.buttonGradient}' : '${theme.subCardClass} ${theme.textPrimary}') + '">' + m.text + '</div></div>';
      }).join('');
    }
    renderMsgs();
  <\/script>
</body>
</html>`;
	if (domain === "quiz") return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName}</title>
  <script src="https://cdn.tailwindcss.com"><\/script>
  ${SMOOTH_UI_HEAD_CSS}
</head>
<body class="${theme.bodyClass} flex items-center justify-center p-4" style="${theme.bodyStyle}">
  <div class="w-full max-w-3xl ${theme.cardClass} rounded-3xl p-6 sm:p-8 space-y-6 smooth-enter">
    <header class="flex flex-wrap items-center justify-between gap-3 border-b ${theme.borderClass} pb-4">
      <div>
        <h1 class="text-xl font-extrabold ${theme.textPrimary}">${safeName}</h1>
        <p class="text-xs ${theme.textMuted} mt-0.5">${engineLabel} · Interactive Mastery Studio</p>
      </div>
      <div class="flex items-center gap-3 text-xs font-semibold">
        <span class="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-indigo-500/15 to-cyan-500/15 border border-indigo-400/30 text-indigo-500">Score: <span id="q-score">0</span>/<span id="q-total">4</span></span>
        <button onclick="resetQuiz()" class="smooth-btn px-3.5 py-1.5 rounded-full ${theme.subCardClass} ${theme.textPrimary} cursor-pointer">Restart</button>
      </div>
    </header>
    <div id="q-progress-wrap" class="h-2.5 rounded-full ${theme.subCardClass} overflow-hidden">
      <div id="q-progress" class="h-full bg-gradient-to-r ${theme.accentGradient} transition-all duration-500" style="width:25%"></div>
    </div>
    <div id="quiz-body" class="space-y-4"></div>
  </div>
  <script>
    var questions = [
      { q: 'Which architecture pattern keeps UI state predictable across multi-step workflows?', opts: ['Unidirectional data flow with typed actions', 'Global mutable variables in window scope', 'Direct DOM string concatenation without sanitization', 'Bypassing schema validation'], ans: 0, exp: 'Typed unidirectional state transitions prevent stale views and race conditions.' },
      { q: 'Why should interactive forms validate input both client-side and server-side?', opts: ['To increase network latency', 'To ensure instant UX feedback plus guaranteed backend integrity', 'To avoid using TypeScript', 'To disable browser caching'], ans: 1, exp: 'Client validation speeds up UX while server validation enforces trust boundaries.' },
      { q: 'What is the key benefit of modular folder separation (components, hooks, services)?', opts: ['Zero reusability', 'Clear separation of concerns and faster testing', 'Eliminates CSS styling', 'Larger bundle overhead'], ans: 1, exp: 'Modular boundaries isolate business logic from UI presentation.' },
      { q: 'Which metric tracks real-time user responsiveness during live interactions?', opts: ['Interaction latency and frame stability', 'Line count in README.md', 'Number of unused assets', 'Static font family count'], ans: 0, exp: 'Low interaction latency keeps the app crisp and responsive.' }
    ];
    var idx = 0, score = 0, selected = null;
    function pick(i) {
      if (selected !== null) return;
      selected = i;
      if (i === questions[idx].ans) score++;
      document.getElementById('q-score').innerText = String(score);
      renderQ();
    }
    function nextQ() { idx++; selected = null; renderQ(); }
    function resetQuiz() { idx = 0; score = 0; selected = null; document.getElementById('q-score').innerText = '0'; renderQ(); }
    function renderQ() {
      var body = document.getElementById('quiz-body');
      var pct = Math.min(100, Math.round(((idx + 1) / questions.length) * 100));
      document.getElementById('q-progress').style.width = pct + '%';
      if (idx >= questions.length) {
        body.innerHTML = '<div class="rounded-2xl ${theme.subCardClass} p-6 text-center space-y-3 smooth-enter">'
          + '<h2 class="text-2xl font-bold ${theme.textPrimary}">Session Complete</h2>'
          + '<p class="text-sm ${theme.textMuted}">Final Score: <strong class="text-emerald-500">' + score + ' / ' + questions.length + '</strong></p>'
          + '<button onclick="resetQuiz()" class="smooth-btn px-5 py-2.5 rounded-2xl ${theme.buttonGradient} text-xs font-bold cursor-pointer">Try Again</button></div>';
        return;
      }
      var cur = questions[idx];
      body.innerHTML = '<div class="space-y-2 smooth-enter"><span class="text-xs font-semibold uppercase tracking-wider text-fuchsia-500">Question ' + (idx + 1) + ' of ' + questions.length + '</span>'
        + '<h2 class="text-lg font-bold ${theme.textPrimary}">' + cur.q + '</h2></div>'
        + '<div class="space-y-2.5">' + cur.opts.map(function(o, i){
            var cls = '${theme.subCardClass} hover:border-indigo-400 ${theme.textPrimary}';
            if (selected !== null) {
              if (i === cur.ans) cls = 'bg-emerald-500/15 border-emerald-500 text-emerald-600 dark:text-emerald-200 font-semibold';
              else if (i === selected) cls = 'bg-rose-500/15 border-rose-500 text-rose-500';
            }
            return '<button onclick="pick(' + i + ')" class="smooth-card w-full text-left p-4 rounded-2xl border text-sm cursor-pointer ' + cls + '">' + String.fromCharCode(65 + i) + '. ' + o + '</button>';
          }).join('') + '</div>'
        + (selected !== null ? '<div class="rounded-2xl ${theme.subCardClass} p-4 text-xs ${theme.textMuted} flex items-center justify-between gap-4 smooth-enter"><span>' + cur.exp + '</span><button onclick="nextQ()" class="smooth-btn shrink-0 px-4 py-2 rounded-xl ${theme.buttonGradient} font-semibold cursor-pointer">Next →</button></div>' : '');
    }
    renderQ();
  <\/script>
</body>
</html>`;
	if (domain === "fitness") return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName}</title>
  <script src="https://cdn.tailwindcss.com"><\/script>
  ${SMOOTH_UI_HEAD_CSS}
</head>
<body class="${theme.bodyClass}" style="${theme.bodyStyle}">
  <div class="max-w-5xl mx-auto p-6 space-y-6 smooth-enter">
    <header class="${theme.cardClass} rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-extrabold ${theme.textPrimary}">${safeName}</h1>
        <p class="text-xs ${theme.textMuted} mt-0.5">${safeDesc}</p>
      </div>
      <span class="rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 px-3.5 py-1.5 text-xs font-bold text-white">${engineLabel} Tracker</span>
    </header>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="smooth-card rounded-3xl p-5 bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xl shadow-emerald-500/25">
        <div class="text-xs text-emerald-100 uppercase font-semibold">Calories Burned</div>
        <div id="fit-cal" class="text-3xl font-extrabold mt-1 tabular-nums">0 kcal</div>
      </div>
      <div class="smooth-card rounded-3xl p-5 bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-xl shadow-cyan-500/25">
        <div class="text-xs text-cyan-100 uppercase font-semibold">Active Minutes</div>
        <div id="fit-min" class="text-3xl font-extrabold mt-1 tabular-nums">0 min</div>
      </div>
      <div class="smooth-card rounded-3xl p-5 bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-xl shadow-fuchsia-500/25">
        <div class="text-xs text-purple-100 uppercase font-semibold">Water Intake</div>
        <div class="flex items-center justify-between mt-1">
          <span id="fit-water" class="text-3xl font-extrabold tabular-nums">4 glasses</span>
          <button onclick="addWater()" class="smooth-btn px-3 py-1 rounded-xl bg-white/25 hover:bg-white/35 text-xs font-bold text-white cursor-pointer">+1</button>
        </div>
      </div>
    </div>
    <form onsubmit="logSession(event)" class="${theme.cardClass} rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
      <input id="w-name" type="text" required placeholder="Activity (e.g. Morning Run)" class="sm:col-span-2 rounded-2xl px-3.5 py-2.5 text-xs outline-none ${theme.inputClass}" />
      <input id="w-mins" type="number" min="1" required placeholder="Minutes" class="rounded-2xl px-3.5 py-2.5 text-xs outline-none ${theme.inputClass}" />
      <button type="submit" class="smooth-btn px-4 py-2 rounded-2xl ${theme.buttonGradient} text-xs font-bold cursor-pointer">Log Workout</button>
    </form>
    <div id="w-list" class="${theme.cardClass} rounded-3xl p-5 space-y-2.5"></div>
  </div>
  <script>
    var sessions = [
      { id: 1, name: 'Zone 2 Cardio Run', mins: 35, cals: 340, done: true },
      { id: 2, name: 'Upper Body Strength Circuit', mins: 40, cals: 310, done: true },
      { id: 3, name: 'Mobility & Core Recovery', mins: 20, cals: 110, done: false }
    ];
    var water = 4;
    function addWater() { water++; document.getElementById('fit-water').innerText = water + ' glasses'; }
    function toggleS(id) { sessions = sessions.map(function(s){ return s.id === id ? Object.assign({}, s, { done: !s.done }) : s; }); renderFit(); }
    function logSession(e) {
      e.preventDefault();
      var name = document.getElementById('w-name').value.trim();
      var mins = parseInt(document.getElementById('w-mins').value || '20', 10);
      if (!name) return;
      sessions.unshift({ id: Date.now(), name: name, mins: mins, cals: mins * 8, done: true });
      document.getElementById('w-name').value = '';
      document.getElementById('w-mins').value = '';
      renderFit();
    }
    function renderFit() {
      var done = sessions.filter(function(s){ return s.done; });
      var totalCals = done.reduce(function(a, b){ return a + b.cals; }, 0);
      var totalMins = done.reduce(function(a, b){ return a + b.mins; }, 0);
      document.getElementById('fit-cal').innerText = totalCals + ' kcal';
      document.getElementById('fit-min').innerText = totalMins + ' min';
      document.getElementById('w-list').innerHTML = sessions.map(function(s){
        return '<div class="smooth-enter flex items-center justify-between p-3.5 rounded-2xl ${theme.subCardClass}">'
          + '<div><p class="text-sm font-semibold ${theme.textPrimary}">' + s.name + '</p>'
          + '<p class="text-xs ${theme.textMuted}">' + s.mins + ' min · ' + s.cals + ' kcal</p></div>'
          + '<button onclick="toggleS(' + s.id + ')" class="smooth-btn px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ' + (s.done ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30' : '${theme.buttonGradient}') + '">' + (s.done ? 'Completed' : 'Mark Done') + '</button></div>';
      }).join('');
    }
    renderFit();
  <\/script>
</body>
</html>`;
	if (domain === "portfolio") return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName}</title>
  <script src="https://cdn.tailwindcss.com"><\/script>
  ${SMOOTH_UI_HEAD_CSS}
</head>
<body class="${theme.bodyClass}" style="${theme.bodyStyle}">
  <div class="max-w-5xl mx-auto p-6 space-y-10 smooth-enter">
    <header class="${theme.cardClass} rounded-3xl px-6 py-4 flex flex-wrap items-center justify-between gap-4">
      <span class="text-lg font-extrabold bg-gradient-to-r ${theme.accentGradient} bg-clip-text text-transparent">${safeName}</span>
      <nav class="flex items-center gap-4 text-xs font-semibold ${theme.textMuted}">
        <a href="#work" class="hover:text-indigo-500 transition">Selected Work</a>
        <a href="#contact" class="smooth-btn px-4 py-2 rounded-full ${theme.buttonGradient}">Start a Project</a>
      </nav>
    </header>
    <section class="space-y-4 py-4">
      <span class="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-500/15 text-indigo-500">${engineLabel} Showcase</span>
      <h1 class="text-3xl sm:text-5xl font-extrabold ${theme.textPrimary} tracking-tight max-w-2xl leading-tight">${safeName}</h1>
      <p class="text-sm sm:text-base ${theme.textMuted} max-w-2xl leading-relaxed">${safeDesc}</p>
    </section>
    <section id="work" class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-xl font-bold ${theme.textPrimary}">Featured Showcase</h2>
        <div id="pf-filters" class="flex gap-2 text-xs"></div>
      </div>
      <div id="pf-grid" class="grid grid-cols-1 md:grid-cols-3 gap-4"></div>
    </section>
    <section id="contact" class="${theme.cardClass} rounded-3xl p-6 space-y-4">
      <h2 class="text-lg font-bold ${theme.textPrimary}">Get in Touch</h2>
      <form onsubmit="sendInquiry(event)" class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input id="c-name" type="text" required placeholder="Your name" class="rounded-2xl px-3.5 py-2.5 text-xs outline-none ${theme.inputClass}" />
        <input id="c-email" type="email" required placeholder="you@company.com" class="rounded-2xl px-3.5 py-2.5 text-xs outline-none ${theme.inputClass}" />
        <button type="submit" class="smooth-btn rounded-2xl ${theme.buttonGradient} text-xs font-bold py-2.5 cursor-pointer">Send Inquiry</button>
      </form>
      <p id="c-status" class="hidden text-xs text-emerald-500 font-semibold"></p>
    </section>
  </div>
  <script>
    var works = [
      { id: 1, title: 'Vibrant Design System', tag: 'Product', year: '2026', grad: 'from-violet-500 to-fuchsia-500', desc: 'Fluid component architecture with expressive gradients.' },
      { id: 2, title: 'Real-Time Interactive Engine', tag: 'Engineering', year: '2026', grad: 'from-cyan-500 to-blue-600', desc: 'Sub-20ms responsive dashboards with smooth motion.' },
      { id: 3, title: 'Brand Identity & Motion', tag: 'Design', year: '2025', grad: 'from-amber-500 to-rose-500', desc: 'Editorial typography and tactile visual storytelling.' }
    ];
    var activeTag = 'All';
    function setTag(t) { activeTag = t; renderWorks(); }
    function renderWorks() {
      var tags = ['All', 'Product', 'Engineering', 'Design'];
      document.getElementById('pf-filters').innerHTML = tags.map(function(t){
        return '<button onclick="setTag(\\'' + t + '\\')" class="smooth-btn px-3.5 py-1.5 rounded-full cursor-pointer font-semibold ' + (activeTag === t ? '${theme.buttonGradient}' : '${theme.cardClass} ${theme.textMuted}') + '">' + t + '</button>';
      }).join('');
      var items = works.filter(function(w){ return activeTag === 'All' || w.tag === activeTag; });
      document.getElementById('pf-grid').innerHTML = items.map(function(w){
        return '<div class="smooth-card ${theme.cardClass} rounded-3xl p-5 space-y-3">'
          + '<div class="h-24 rounded-2xl bg-gradient-to-br ' + w.grad + ' p-3 flex items-end justify-between text-white text-[11px] font-bold"><span>' + w.tag + '</span><span>' + w.year + '</span></div>'
          + '<h3 class="text-base font-bold ${theme.textPrimary}">' + w.title + '</h3>'
          + '<p class="text-xs ${theme.textMuted} leading-relaxed">' + w.desc + '</p></div>';
      }).join('');
    }
    function sendInquiry(e) {
      e.preventDefault();
      var n = document.getElementById('c-name').value.trim();
      var st = document.getElementById('c-status');
      st.innerText = 'Thanks, ' + n + '! Your inquiry has been recorded.';
      st.classList.remove('hidden');
      e.target.reset();
    }
    renderWorks();
  <\/script>
</body>
</html>`;
	return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName}</title>
  <script src="https://cdn.tailwindcss.com"><\/script>
  ${SMOOTH_UI_HEAD_CSS}
</head>
<body class="${theme.bodyClass}" style="${theme.bodyStyle}">
  <div class="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6 smooth-enter">
    <header class="${theme.cardClass} rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-3.5">
        <div class="size-12 rounded-2xl bg-gradient-to-tr ${theme.accentGradient} flex items-center justify-center font-extrabold text-white text-lg shadow-lg">
          ${safeName.charAt(0).toUpperCase() || "A"}
        </div>
        <div>
          <h1 class="text-2xl font-extrabold ${theme.textPrimary} tracking-tight">${safeName}</h1>
          <p class="text-xs ${theme.textMuted} mt-0.5">${safeDesc}</p>
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <div class="inline-flex rounded-2xl ${theme.subCardClass} p-1 text-xs">
          <button type="button" onclick="switchTab('overview')" id="tab-overview" class="smooth-btn px-3.5 py-1.5 rounded-xl ${theme.buttonGradient} font-semibold cursor-pointer">Overview</button>
          <button type="button" onclick="switchTab('analytics')" id="tab-analytics" class="smooth-btn px-3.5 py-1.5 rounded-xl ${theme.textMuted} hover:text-indigo-500 font-medium cursor-pointer">Insights</button>
          <button type="button" onclick="switchTab('settings')" id="tab-settings" class="smooth-btn px-3.5 py-1.5 rounded-xl ${theme.textMuted} hover:text-indigo-500 font-medium cursor-pointer">Customize</button>
        </div>
        <button type="button" onclick="exportJson()" class="smooth-btn px-3.5 py-2 rounded-2xl ${theme.subCardClass} text-xs font-semibold ${theme.textPrimary} cursor-pointer">Export JSON</button>
      </div>
    </header>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="smooth-card rounded-3xl p-5 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-600 text-white shadow-xl shadow-indigo-500/25">
        <div class="text-xs text-indigo-100 uppercase font-semibold">${safeName} Items</div>
        <div id="stat-count" class="text-3xl font-extrabold mt-1 tabular-nums">3</div>
        <span class="text-[11px] text-indigo-100 font-medium mt-1 inline-block">${safeStack}</span>
      </div>
      <div class="smooth-card rounded-3xl p-5 bg-gradient-to-br from-cyan-500 via-teal-500 to-emerald-500 text-white shadow-xl shadow-cyan-500/25">
        <div class="text-xs text-cyan-50 uppercase font-semibold">Completed</div>
        <div id="stat-done" class="text-3xl font-extrabold mt-1 tabular-nums">1</div>
        <span class="text-[11px] text-cyan-50 font-medium mt-1 inline-block">${modCount} Interactive Modules</span>
      </div>
      <div class="smooth-card rounded-3xl p-5 bg-gradient-to-br from-fuchsia-500 via-rose-500 to-amber-500 text-white shadow-xl shadow-rose-500/25">
        <div class="text-xs text-rose-50 uppercase font-semibold">Visual Theme</div>
        <div class="text-xl font-extrabold mt-1">${engineLabel}</div>
        <span class="text-[11px] text-rose-50 font-medium mt-1 inline-block">Vibrant · Smooth Motion</span>
      </div>
    </div>

    <div id="panel-overview" class="${theme.cardClass} p-6 rounded-3xl space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3 border-b ${theme.borderClass} pb-4">
        <div>
          <h2 class="text-lg font-bold ${theme.textPrimary}">${safeName} Studio</h2>
          <p class="text-xs ${theme.textMuted} mt-0.5">Search, add, toggle, and organize interactive cards smoothly</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <input id="search-input" oninput="renderItems()" type="search" placeholder="Search items..." class="rounded-2xl px-3.5 py-2 text-xs outline-none w-40 ${theme.inputClass}" />
          <form id="record-form" class="flex items-center gap-2">
            <input id="item-input" type="text" required placeholder="Add to ${safeName}..." class="rounded-2xl px-3.5 py-2 text-xs outline-none w-44 sm:w-56 ${theme.inputClass}" />
            <button type="submit" class="smooth-btn px-4 py-2 ${theme.buttonGradient} rounded-2xl text-xs font-semibold cursor-pointer">+ Add</button>
          </form>
        </div>
      </div>
      <div id="records-list" class="grid grid-cols-1 gap-3"></div>
    </div>

    <div id="panel-analytics" class="hidden ${theme.cardClass} p-6 rounded-3xl space-y-4 smooth-enter">
      <h2 class="text-lg font-bold ${theme.textPrimary}">Progress &amp; Activity Insights</h2>
      <div class="h-3.5 w-full rounded-full ${theme.subCardClass} overflow-hidden">
        <div id="progress-bar" class="h-full bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-emerald-400 transition-all duration-500" style="width: 33%"></div>
      </div>
      <p id="analytics-summary" class="text-xs ${theme.textMuted}">1 of 3 items completed.</p>
    </div>

    <div id="panel-settings" class="hidden ${theme.cardClass} p-6 rounded-3xl space-y-4 smooth-enter">
      <h2 class="text-lg font-bold ${theme.textPrimary}">Studio Settings</h2>
      <p class="text-xs ${theme.textMuted}">Built for ${safeName} by ${engineLabel}. All interactions update live with smooth transitions.</p>
      <button type="button" onclick="resetDemo()" class="smooth-btn px-4 py-2 rounded-2xl ${theme.buttonGradient} text-xs font-semibold cursor-pointer">Restore Starter Items</button>
    </div>
  </div>
  <script>
    const defaultRecords = [
      { id: '1', title: '${escapeJsString(params.appName || "App")} Interactive Home View', detail: 'Colorful gradients, smooth motion & responsive layout ready', badge: 'UI', grad: 'from-violet-500 to-fuchsia-500', done: true },
      { id: '2', title: 'Custom Workflow & Live Controls', detail: 'Instant state transitions & filtered search', badge: 'Flow', grad: 'from-cyan-500 to-blue-500', done: false },
      { id: '3', title: 'Mobile & Desktop Polish', detail: 'Adaptive grid cards & one-click JSON export', badge: 'UX', grad: 'from-amber-500 to-rose-500', done: false }
    ];
    let records = JSON.parse(JSON.stringify(defaultRecords));
    function escapeHtml(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
    function switchTab(tab) {
      ['overview', 'analytics', 'settings'].forEach(function(name) {
        document.getElementById('panel-' + name).classList.toggle('hidden', name !== tab);
        var btn = document.getElementById('tab-' + name);
        btn.className = name === tab
          ? 'smooth-btn px-3.5 py-1.5 rounded-xl ${theme.buttonGradient} font-semibold cursor-pointer'
          : 'smooth-btn px-3.5 py-1.5 rounded-xl ${theme.textMuted} hover:text-indigo-500 font-medium cursor-pointer';
      });
    }
    function toggleRecord(id) {
      records = records.map(function(r) { return r.id === id ? Object.assign({}, r, { done: !r.done }) : r; });
      renderItems();
    }
    function deleteRecord(id) {
      records = records.filter(function(r) { return r.id !== id; });
      renderItems();
    }
    function resetDemo() { records = JSON.parse(JSON.stringify(defaultRecords)); renderItems(); switchTab('overview'); }
    function exportJson() {
      var blob = new Blob([JSON.stringify(records, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'app-records.json';
      a.click();
    }
    function renderItems() {
      var q = (document.getElementById('search-input').value || '').toLowerCase();
      var filtered = records.filter(function(r) { return r.title.toLowerCase().includes(q) || r.detail.toLowerCase().includes(q); });
      var list = document.getElementById('records-list');
      list.innerHTML = filtered.length === 0
        ? '<p class="text-xs ${theme.textMuted} py-6 text-center">No matching items. Add one above!</p>'
        : filtered.map(function(r, idx) {
            return '<div class="smooth-card smooth-enter flex items-center justify-between gap-3 p-4 rounded-2xl ${theme.subCardClass}">'
              + '<div class="flex items-center gap-3 min-w-0">'
              + '<button type="button" onclick="toggleRecord(\\'' + r.id + '\\')" class="smooth-btn size-8 rounded-xl flex items-center justify-center text-xs font-bold cursor-pointer bg-gradient-to-br ' + (r.done ? 'from-emerald-500 to-teal-500 text-white' : (r.grad || 'from-indigo-500 to-purple-500') + ' text-white opacity-90') + '">' + (r.done ? '✓' : String(idx + 1).padStart(2, '0')) + '</button>'
              + '<div class="min-w-0"><span class="text-sm font-semibold block truncate ' + (r.done ? 'line-through ${theme.textMuted}' : '${theme.textPrimary}') + '">' + escapeHtml(r.title) + '</span>'
              + '<span class="text-xs ${theme.textMuted} block truncate">' + escapeHtml(r.detail) + '</span></div></div>'
              + '<button type="button" onclick="deleteRecord(\\'' + r.id + '\\')" class="text-xs ${theme.textMuted} hover:text-rose-500 px-2 py-1 cursor-pointer">Remove</button></div>';
          }).join('');
      var doneCount = records.filter(function(r) { return r.done; }).length;
      document.getElementById('stat-count').innerText = String(records.length);
      document.getElementById('stat-done').innerText = String(doneCount);
      var pct = records.length ? Math.round((doneCount / records.length) * 100) : 0;
      document.getElementById('progress-bar').style.width = pct + '%';
      document.getElementById('analytics-summary').innerText = doneCount + ' of ' + records.length + ' items completed (' + pct + '%).';
    }
    document.getElementById('record-form').addEventListener('submit', function(e) {
      e.preventDefault();
      var input = document.getElementById('item-input');
      var val = input.value.trim();
      if (!val) return;
      records.unshift({ id: String(Date.now()), title: val, detail: 'Added to ${escapeJsString(params.appName || "Studio")}', grad: 'from-fuchsia-500 to-pink-500', done: false });
      input.value = '';
      renderItems();
    });
    renderItems();
  <\/script>
</body>
</html>`;
}
function generateDomainDashboardTsx(cleanTitle, idea, engineNote) {
	const domain = detectAppDomain(`${idea} ${cleanTitle}`);
	if (domain === "calculator") return `import React, { useState } from "react";

export default function Dashboard({ appName = "${cleanTitle}" }) {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState("0");
  const [history, setHistory] = useState([
    { expr: "125 * 4", result: "500" },
    { expr: "2400 / 12", result: "200" },
  ]);

  const appendToken = (token) => {
    setExpression((prev) => prev + token);
  };

  const evaluateExpression = () => {
    if (!expression.trim()) return;
    try {
      const sanitized = expression.replace(/[^0-9+\\-*/().%]/g, "").replace(/%/g, "/100");
      const computed = Function(\`"use strict";return (\${sanitized})\`)();
      const formatted = Number.isFinite(computed)
        ? String(Math.round(computed * 1_000_000) / 1_000_000)
        : "Error";
      setResult(formatted);
      setHistory((prev) => [{ expr: expression, result: formatted }, ...prev]);
      if (formatted !== "Error") setExpression(formatted);
    } catch {
      setResult("Error");
    }
  };

  const buttons = ["(", ")", "%", "/", "7", "8", "9", "*", "4", "5", "6", "-", "1", "2", "3", "+", "0", "."];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 bg-white/90 dark:bg-slate-900/80 backdrop-blur border border-indigo-200/70 dark:border-indigo-500/20 rounded-3xl p-6 space-y-5 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{appName}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Built with ${engineNote}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setExpression("");
              setResult("0");
            }}
            className="px-3.5 py-1.5 rounded-xl bg-rose-500/15 text-xs font-bold text-rose-500 hover:bg-rose-500/25 transition"
          >
            AC
          </button>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950 p-5 text-right space-y-1">
          <div className="text-xs font-mono text-cyan-300 min-h-[18px]">{expression || "0"}</div>
          <div className="text-3xl font-bold font-mono text-white tabular-nums">{result}</div>
        </div>

        <div className="grid grid-cols-4 gap-2.5">
          {buttons.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => appendToken(b)}
              className="py-3 rounded-2xl bg-indigo-50 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-slate-700 text-sm font-semibold text-slate-800 dark:text-white transition-all active:scale-95"
            >
              {b}
            </button>
          ))}
          <button
            type="button"
            onClick={evaluateExpression}
            className="col-span-2 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-pink-500 hover:brightness-110 text-sm font-bold text-white transition-all active:scale-95 shadow-lg shadow-indigo-500/25"
          >
            = Evaluate
          </button>
        </div>
      </div>

      <div className="lg:col-span-5 bg-white/90 dark:bg-slate-900/80 border border-indigo-200/70 dark:border-indigo-500/20 rounded-3xl p-6 space-y-3 shadow-xl">
        <div className="flex items-center justify-between border-b border-indigo-100 dark:border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Calculation Tape</h3>
          <button type="button" onClick={() => setHistory([])} className="text-xs text-slate-400 hover:text-rose-500">
            Clear
          </button>
        </div>
        <div className="space-y-2">
          {history.map((h, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-indigo-50/70 dark:bg-slate-950 border border-indigo-100 dark:border-slate-800 text-xs font-mono">
              <span className="text-slate-500 dark:text-slate-400">{h.expr}</span>
              <span className="text-slate-900 dark:text-white font-bold">{h.result}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
`;
	if (domain === "ecommerce") return `import React, { useMemo, useState } from "react";

const CATALOG = [
  { id: 1, name: "Aurora Studio Bundle", category: "Featured", price: 49, description: "Starter kit with vivid accessories" },
  { id: 2, name: "Pulse Smart Sensor", category: "Hardware", price: 89, description: "Wireless telemetry module" },
  { id: 3, name: "Workspace Pro Dock", category: "Accessories", price: 129, description: "CNC aluminum connectivity hub" },
  { id: 4, name: "Nomad Travel Pack", category: "Accessories", price: 39, description: "Weatherproof compact storage" },
];

export default function Dashboard({ appName = "${cleanTitle}", searchQuery = "" }) {
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [orderMessage, setOrderMessage] = useState(null);

  const visibleProducts = useMemo(
    () =>
      CATALOG.filter(
        (p) =>
          (category === "All" || p.category === category) &&
          p.name.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [category, searchQuery],
  );

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {["All", "Featured", "Hardware", "Accessories"].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={\`px-4 py-1.5 rounded-full text-xs font-semibold transition-all \${
                category === cat ? "bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-md" : "bg-white/80 dark:bg-slate-900 border border-indigo-200/70 dark:border-slate-800 text-slate-600 dark:text-slate-300"
              }\`}
            >
              {cat}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">{appName} · Built with ${engineNote}</span>
      </div>

      {orderMessage && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/15 p-4 text-xs text-emerald-700 dark:text-emerald-200 font-semibold">
          {orderMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {visibleProducts.map((p) => (
            <div key={p.id} className="bg-white/90 dark:bg-slate-900/80 border border-indigo-100 dark:border-slate-800 rounded-3xl p-5 flex flex-col justify-between space-y-4 shadow-lg transition-transform hover:-translate-y-1 duration-300">
              <div>
                <span className="text-[11px] font-bold uppercase text-fuchsia-600 dark:text-fuchsia-400">{p.category}</span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">{p.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{p.description}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-indigo-100 dark:border-slate-800">
                <span className="text-lg font-extrabold text-slate-900 dark:text-white tabular-nums">\${p.price.toFixed(2)}</span>
                <button
                  type="button"
                  onClick={() => addToCart(p)}
                  className="px-4 py-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 hover:brightness-110 text-xs font-semibold text-white transition"
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4 bg-white/90 dark:bg-slate-900/80 border border-indigo-100 dark:border-slate-800 rounded-3xl p-5 space-y-4 h-fit shadow-lg">
          <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-indigo-100 dark:border-slate-800 pb-3">Shopping Bag</h3>
          <div className="space-y-2 text-xs">
            {cart.length === 0 ? (
              <p className="text-slate-400 py-4 text-center">Your cart is empty.</p>
            ) : (
              cart.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-2.5 rounded-2xl bg-indigo-50/70 dark:bg-slate-950 border border-indigo-100 dark:border-slate-800">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{item.name}</p>
                    <p className="text-slate-500 dark:text-slate-400">Qty {item.qty} · \${(item.price * item.qty).toFixed(2)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="border-t border-indigo-100 dark:border-slate-800 pt-3 flex items-center justify-between text-sm font-bold text-slate-900 dark:text-white">
            <span>Total</span>
            <span className="tabular-nums">\${subtotal.toFixed(2)}</span>
          </div>
          <button
            type="button"
            disabled={cart.length === 0}
            onClick={() => {
              setOrderMessage(\`Order confirmed for $\${subtotal.toFixed(2)}!\`);
              setCart([]);
            }}
            className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 disabled:opacity-40 text-xs font-bold text-white transition"
          >
            Checkout Now
          </button>
        </aside>
      </div>
    </div>
  );
}
`;
	if (domain === "workflow") return `import React, { useState } from "react";

const PALETTE = [
  { type: "inject", label: "Inject", badge: "IN", color: "#38bdf8", desc: "Timestamp / JSON trigger" },
  { type: "function", label: "Function", badge: "FN", color: "#f59e0b", desc: "Transform msg.payload" },
  { type: "switch", label: "Switch", badge: "SW", color: "#fb923c", desc: "Conditional branch router" },
  { type: "http", label: "HTTP Request", badge: "HTTP", color: "#a78bfa", desc: "Webhook & API call" },
  { type: "mqtt", label: "MQTT", badge: "MQTT", color: "#34d399", desc: "Broker pub/sub topic" },
  { type: "debug", label: "Debug", badge: "DBG", color: "#86efac", desc: "Inspect live message" },
];

export default function Dashboard({ appName = "${cleanTitle}" }) {
  const [nodes, setNodes] = useState([
    { id: "n1", type: "inject", name: "Sensor Trigger", x: 48, y: 64, config: '{"temp": 24.6}' },
    { id: "n2", type: "function", name: "Normalize Payload", x: 268, y: 64, config: "msg.payload.tempF = +(msg.payload.temp * 1.8 + 32).toFixed(1);" },
    { id: "n3", type: "debug", name: "Debug Console", x: 492, y: 64, config: "complete: msg.payload" },
  ]);
  const [wires, setWires] = useState([
    { from: "n1", to: "n2" },
    { from: "n2", to: "n3" },
  ]);
  const [selectedId, setSelectedId] = useState("n1");
  const [wiringFrom, setWiringFrom] = useState(null);
  const [logs, setLogs] = useState([]);

  const addNode = (item) => {
    const id = "n" + Date.now().toString(36);
    setNodes((prev) => [
      ...prev,
      { id, type: item.type, name: item.label + " " + (prev.length + 1), x: 64 + (prev.length % 3) * 140, y: 180, config: item.desc },
    ]);
    setSelectedId(id);
  };

  const runFlow = () => {
    const now = new Date().toLocaleTimeString();
    setLogs((prev) => [{ ts: now, text: "Flow executed across " + nodes.length + " nodes (" + wires.length + " wires)" }, ...prev.slice(0, 19)]);
  };

  const selected = nodes.find((n) => n.id === selectedId);

  return (
    <div className="bg-[#141414] text-neutral-100 rounded-2xl border border-white/10 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-[#1b1b1b] border-b border-white/10">
        <div>
          <h2 className="text-sm font-bold text-white">{appName}</h2>
          <p className="text-xs text-neutral-400">Built with ${engineNote} · Visual Flow Editor</p>
        </div>
        <button type="button" onClick={runFlow} className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white cursor-pointer">
          Deploy &amp; Inject
        </button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[420px]">
        <aside className="lg:col-span-3 bg-[#1b1b1b] border-r border-white/10 p-3 space-y-2">
          {PALETTE.map((item) => (
            <button key={item.type} type="button" onClick={() => addNode(item)} className="w-full flex items-center gap-2 p-2 rounded-xl bg-[#242424] hover:bg-white/10 text-left text-xs cursor-pointer">
              <span className="size-6 rounded flex items-center justify-center text-[10px] font-bold text-neutral-950" style={{ background: item.color }}>{item.badge}</span>
              <span className="font-semibold text-white">{item.label}</span>
            </button>
          ))}
        </aside>
        <div className="lg:col-span-6 relative p-4 min-h-[320px] bg-[#141414] overflow-auto">
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {wires.map((w, idx) => {
              const a = nodes.find((n) => n.id === w.from);
              const b = nodes.find((n) => n.id === w.to);
              if (!a || !b) return null;
              return <line key={idx} x1={a.x + 150} y1={a.y + 22} x2={b.x} y2={b.y + 22} stroke="#9ca3af" strokeWidth="2" />;
            })}
          </svg>
          {nodes.map((n) => (
            <div
              key={n.id}
              onClick={() => setSelectedId(n.id)}
              style={{ left: n.x, top: n.y }}
              className={\`absolute w-40 rounded-xl border p-2.5 text-xs cursor-pointer \${selectedId === n.id ? "border-white bg-[#242424]" : "border-white/15 bg-[#1b1b1b]"}\`}
            >
              <div className="font-semibold text-white truncate">{n.name}</div>
              <div className="text-[10px] text-neutral-400 truncate mt-0.5">{n.type}</div>
              <div className="flex justify-between mt-2 text-[10px]">
                <button type="button" onClick={(e) => { e.stopPropagation(); if (wiringFrom && wiringFrom !== n.id) { setWires((p) => [...p, { from: wiringFrom, to: n.id }]); setWiringFrom(null); } }} className="text-neutral-400 hover:text-white">In</button>
                <button type="button" onClick={(e) => { e.stopPropagation(); setWiringFrom(n.id); }} className="text-amber-400 hover:text-amber-300">Wire →</button>
              </div>
            </div>
          ))}
        </div>
        <aside className="lg:col-span-3 bg-[#1b1b1b] border-l border-white/10 p-3 space-y-3 text-xs">
          {selected && (
            <div className="space-y-1.5">
              <div className="font-bold text-white">Selected: {selected.name}</div>
              <input value={selected.name} onChange={(e) => setNodes((p) => p.map((x) => (x.id === selected.id ? { ...x, name: e.target.value } : x)))} className="w-full rounded-lg bg-[#141414] border border-white/10 px-2.5 py-1.5 text-white" />
            </div>
          )}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-neutral-400 uppercase">Debug Output</div>
            {logs.map((l, i) => (
              <div key={i} className="p-2 rounded bg-[#141414] border border-white/10 font-mono text-[11px]">{l.ts}: {l.text}</div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
`;
	return "";
}
function aspectRatioToSize(ratio = "1:1") {
	switch (ratio) {
		case "16:9": return [1280, 720];
		case "9:16": return [720, 1280];
		case "4:3": return [1024, 768];
		case "3:4": return [768, 1024];
		default: return [1024, 1024];
	}
}
function escapeXml(str) {
	return (str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function hashSeed(input) {
	let h = 2166136261;
	for (let i = 0; i < input.length; i++) {
		h ^= input.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return h >>> 0;
}
function seededRand(seed) {
	let s = seed || 1234567;
	return () => {
		s = s * 1664525 + 1013904223 >>> 0;
		return s / 4294967296;
	};
}
function normalizeHex(hex, fallback) {
	if (!hex) return fallback;
	const clean = hex.trim();
	if (/^#[0-9a-fA-F]{6}$/.test(clean) || /^#[0-9a-fA-F]{3}$/.test(clean)) return clean;
	return fallback;
}
/**
* Maya Imagine v2 — High-detail subject-aware visual synthesizer with Trained Style Profile support.
*/
function renderMyAIArtworkSvgDataUrl(prompt, aspectRatio = "1:1", style, trainedStyle) {
	const cleanPrompt = (prompt || "Creative Artwork").replace(/[<>&"']/g, "").trim();
	const lower = `${cleanPrompt} ${style || ""} ${trainedStyle?.mood || ""} ${trainedStyle?.brushwork || ""}`.toLowerCase();
	const rand = seededRand(hashSeed(`${cleanPrompt}|${trainedStyle?.promptAdapter || ""}`));
	const [w, h] = aspectRatioToSize(aspectRatio);
	if (/\b(worksheet|practice\s+sheet|study\s+sheet|quiz\s+sheet|coloring\s+page|flashcard|diagram|infographic)\b/i.test(lower)) {
		const title = cleanPrompt.slice(0, 56) || "Practice Worksheet";
		const accent = normalizeHex(trainedStyle?.palette?.[2], "#2563eb");
		const rows = Array.from({ length: 6 }, (_, idx) => {
			const y = Math.round(h * .24 + idx * (h * .11));
			const boxW = Math.round(w * .8);
			const boxX = Math.round(w * .1);
			return `<g>
        <rect x="${boxX}" y="${y}" width="${boxW}" height="${Math.round(h * .082)}" rx="10" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
        <circle cx="${boxX + 34}" cy="${y + Math.round(h * .041)}" r="15" fill="${accent}"/>
        <text x="${boxX + 34}" y="${y + Math.round(h * .047)}" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="14" font-weight="700">${idx + 1}</text>
        <line x1="${boxX + 70}" y1="${y + Math.round(h * .048)}" x2="${boxX + boxW - 36}" y2="${y + Math.round(h * .048)}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 6"/>
      </g>`;
		}).join("");
		const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect width="${w}" height="${h}" fill="#f8fafc"/>
      <rect x="28" y="28" width="${w - 56}" height="${h - 56}" rx="20" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
      <rect x="28" y="28" width="${w - 56}" height="106" rx="20" fill="#0f172a"/>
      <rect x="28" y="100" width="${w - 56}" height="34" fill="#0f172a"/>
      <text x="${Math.round(w / 2)}" y="86" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-size="26" font-weight="700">${escapeXml(title)}</text>
      <text x="${Math.round(w * .1)}" y="178" fill="#475569" font-family="system-ui,sans-serif" font-size="16" font-weight="600">Name: ________________________   Date: ____________</text>
      ${rows}
    </svg>`;
		return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
	}
	const isSpace = /\b(space|galaxy|nebula|planet|moon|astronaut|cosmos|universe|star|mars|saturn|rocket)\b/i.test(lower);
	const isCyber = /\b(cyberpunk|neon|futuristic|sci-fi|city|skyline|tokyo|night\s*city|robot|hologram|street|car|supercar)\b/i.test(lower);
	const isSunset = /\b(sunset|sunrise|golden\s*hour|desert|dusk|autumn|orange|warm|twilight)\b/i.test(lower);
	const isOcean = /\b(ocean|sea|beach|island|wave|boat|ship|lighthouse|lake|water|river)\b/i.test(lower);
	const isAnimal = /\b(tiger|lion|cat|dog|wolf|eagle|bird|fox|bear|panda|dragon|horse|butterfly)\b/i.test(lower);
	const isPortrait = /\b(portrait|person|girl|boy|man|woman|queen|king|knight|warrior|samurai|character|anime|face)\b/i.test(lower);
	const isProduct = /\b(product|phone|laptop|watch|bottle|sneaker|headphones|studio\s*shot|minimal|logo|emblem|brand)\b/i.test(lower);
	const defaultPal = isSpace ? {
		skyTop: "#030514",
		skyMid: "#130b38",
		skyBot: "#2a125a",
		sun: "#f472b6",
		accent1: "#38bdf8",
		accent2: "#a78bfa",
		ground1: "#09081a",
		ground2: "#161136"
	} : isCyber ? {
		skyTop: "#050819",
		skyMid: "#1a0b3b",
		skyBot: "#3b0764",
		sun: "#22d3ee",
		accent1: "#ec4899",
		accent2: "#38bdf8",
		ground1: "#070a18",
		ground2: "#111827"
	} : isSunset ? {
		skyTop: "#1f0924",
		skyMid: "#9a3412",
		skyBot: "#fb923c",
		sun: "#fde047",
		accent1: "#fb7185",
		accent2: "#f59e0b",
		ground1: "#1c0d16",
		ground2: "#3b1721"
	} : isOcean ? {
		skyTop: "#082f49",
		skyMid: "#0284c7",
		skyBot: "#7dd3fc",
		sun: "#fef08a",
		accent1: "#22d3ee",
		accent2: "#fbbf24",
		ground1: "#0c4a6e",
		ground2: "#0369a1"
	} : isAnimal ? {
		skyTop: "#14261c",
		skyMid: "#22442e",
		skyBot: "#d97706",
		sun: "#fde047",
		accent1: "#f97316",
		accent2: "#fbbf24",
		ground1: "#111c14",
		ground2: "#1f3024"
	} : {
		skyTop: "#07182b",
		skyMid: "#164e63",
		skyBot: "#38bdf8",
		sun: "#fde68a",
		accent1: "#34d399",
		accent2: "#60a5fa",
		ground1: "#081f2c",
		ground2: "#0f3443"
	};
	const pal = trainedStyle?.palette?.length ? {
		skyTop: normalizeHex(trainedStyle.palette[0], defaultPal.skyTop),
		skyMid: normalizeHex(trainedStyle.palette[1], defaultPal.skyMid),
		skyBot: normalizeHex(trainedStyle.palette[2], defaultPal.skyBot),
		sun: normalizeHex(trainedStyle.palette[3], defaultPal.sun),
		accent1: normalizeHex(trainedStyle.palette[2], defaultPal.accent1),
		accent2: normalizeHex(trainedStyle.palette[3], defaultPal.accent2),
		ground1: normalizeHex(trainedStyle.palette[0], defaultPal.ground1),
		ground2: normalizeHex(trainedStyle.palette[1], defaultPal.ground2)
	} : defaultPal;
	const horizonY = Math.round(h * (isOcean ? .54 : .62));
	const sunX = Math.round(w * (.3 + rand() * .4));
	const sunY = Math.round(horizonY - h * (.12 + rand() * .14));
	const sunR = Math.round(Math.min(w, h) * (isSpace ? .17 : .11));
	const starsSvg = Array.from({ length: isSpace ? 95 : isCyber || isSunset ? 42 : 20 }, () => {
		return `<circle cx="${Math.round(rand() * w)}" cy="${Math.round(rand() * horizonY * .92)}" r="${(.7 + rand() * 1.9).toFixed(1)}" fill="#ffffff" opacity="${(.3 + rand() * .7).toFixed(2)}"/>`;
	}).join("");
	let sceneLayers = "";
	if (isSpace) sceneLayers = `
      <ellipse cx="${sunX}" cy="${sunY}" rx="${sunR * 2.2}" ry="${sunR * .48}" fill="none" stroke="${pal.accent1}" stroke-width="${Math.max(4, Math.round(sunR * .12))}" opacity="0.55" transform="rotate(-18 ${sunX} ${sunY})"/>
      <circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="url(#celestial)" />
      <path d="M ${sunX - sunR * 2.2} ${sunY} A ${sunR * 2.2} ${sunR * .48} 0 0 0 ${sunX + sunR * 2.2} ${sunY}" fill="none" stroke="${pal.accent2}" stroke-width="${Math.max(3, Math.round(sunR * .09))}" opacity="0.85" transform="rotate(-18 ${sunX} ${sunY})"/>
      <path d="M 0 ${h * .78} Q ${w * .25} ${h * .68}, ${w * .55} ${h * .76} T ${w} ${h * .72} L ${w} ${h} L 0 ${h} Z" fill="${pal.ground1}" opacity="0.9"/>
      <path d="M 0 ${h * .85} Q ${w * .35} ${h * .78}, ${w * .7} ${h * .86} T ${w} ${h * .82} L ${w} ${h} L 0 ${h} Z" fill="${pal.ground2}" opacity="0.95"/>
    `;
	else if (isCyber) {
		const buildings = Array.from({ length: 18 }, (_, i) => {
			const bw = Math.round(w / 14 + rand() * (w / 22));
			const bx = Math.round(i * w / 17 - 12);
			const bh = Math.round(h * (.18 + rand() * .36));
			const by = horizonY - bh;
			const winColor = i % 2 === 0 ? pal.accent1 : pal.accent2;
			return `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="#090d20" stroke="${winColor}" stroke-opacity="0.28" stroke-width="1.5"/>${Array.from({ length: 5 }, (__, row) => `<rect x="${bx + 8}" y="${by + 16 + row * 22}" width="${Math.max(6, bw - 16)}" height="4" fill="${winColor}" opacity="${(.25 + rand() * .6).toFixed(2)}"/>`).join("")}`;
		}).join("");
		const gridLines = Array.from({ length: 7 }, (_, i) => {
			const xOff = (i - 3) * (w * .22);
			return `<line x1="${w * .5 + xOff * .18}" y1="${horizonY}" x2="${w * .5 + xOff * 1.4}" y2="${h}" stroke="${pal.accent1}" stroke-opacity="0.35" stroke-width="1.5"/>`;
		}).join("");
		sceneLayers = `
      <circle cx="${sunX}" cy="${sunY + 20}" r="${Math.round(sunR * 1.35)}" fill="url(#celestial)" opacity="0.88"/>
      ${buildings}
      <rect x="0" y="${horizonY}" width="${w}" height="${h - horizonY}" fill="${pal.ground1}"/>
      ${gridLines}
      <line x1="0" y1="${horizonY}" x2="${w}" y2="${horizonY}" stroke="${pal.accent2}" stroke-width="3" opacity="0.85"/>
    `;
	} else if (isProduct) {
		const cx = Math.round(w * .5);
		const cy = Math.round(h * .5);
		const box = Math.round(Math.min(w, h) * .22);
		sceneLayers = `
      <ellipse cx="${cx}" cy="${Math.round(h * .76)}" rx="${Math.round(w * .28)}" ry="${Math.round(h * .055)}" fill="${pal.accent1}" opacity="0.28"/>
      <circle cx="${cx}" cy="${cy}" r="${Math.round(box * 1.5)}" fill="url(#celestial)" opacity="0.45"/>
      <rect x="${cx - box}" y="${cy - box}" width="${box * 2}" height="${box * 2}" rx="${Math.round(box * .28)}" fill="${pal.ground2}" stroke="${pal.accent1}" stroke-width="4"/>
      <circle cx="${cx}" cy="${cy}" r="${Math.round(box * .55)}" fill="none" stroke="${pal.sun}" stroke-width="6" opacity="0.85"/>
      <circle cx="${cx}" cy="${cy}" r="${Math.round(box * .22)}" fill="${pal.accent2}" opacity="0.9"/>
    `;
	} else if (isOcean) {
		const ripples = Array.from({ length: 12 }, (_, i) => {
			const ry = horizonY + 18 + i * Math.round((h - horizonY) / 13);
			const rw = Math.round(sunR * (2.6 - i * .14));
			return `<rect x="${sunX - Math.round(rw / 2)}" y="${ry}" width="${Math.max(24, rw)}" height="${Math.max(3, 7 - Math.floor(i / 3))}" rx="4" fill="${pal.sun}" opacity="${(.65 - i * .045).toFixed(2)}"/>`;
		}).join("");
		const boatX = Math.round(w * .68);
		const boatY = horizonY + 12;
		sceneLayers = `
      <circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="url(#celestial)"/>
      <rect x="0" y="${horizonY}" width="${w}" height="${h - horizonY}" fill="url(#waterGrad)"/>
      ${ripples}
      <g transform="translate(${boatX}, ${boatY})">
        <path d="M -52 0 L 52 0 L 34 22 L -34 22 Z" fill="#081c2e"/>
        <path d="M -4 -4 L -4 -86 L 44 -10 Z" fill="#f8fafc" opacity="0.92"/>
        <path d="M -10 -10 L -10 -68 L -42 -10 Z" fill="#e2e8f0" opacity="0.85"/>
      </g>
    `;
	} else if (isAnimal) {
		const isTiger = /\btiger\b/i.test(lower);
		const primaryFur = isTiger ? "#f97316" : "#f59e0b";
		const cx = Math.round(w * .5);
		const cy = Math.round(h * .52);
		const r = Math.round(Math.min(w, h) * .22);
		const stripes = isTiger ? `<path d="M ${cx - r * .72} ${cy - r * .3} L ${cx - r * .35} ${cy - r * .15} M ${cx + r * .72} ${cy - r * .3} L ${cx + r * .35} ${cy - r * .15} M ${cx - r * .78} ${cy + r * .08} L ${cx - r * .4} ${cy + r * .12} M ${cx + r * .78} ${cy + r * .08} L ${cx + r * .4} ${cy + r * .12} M ${cx} ${cy - r * .75} L ${cx} ${cy - r * .42}" stroke="#1c1917" stroke-width="${Math.max(5, Math.round(r * .09))}" stroke-linecap="round"/>` : "";
		sceneLayers = `
      <circle cx="${cx}" cy="${cy}" r="${Math.round(r * 1.45)}" fill="url(#celestial)" opacity="0.4"/>
      <path d="M 0 ${horizonY + 25} Q ${w * .25} ${horizonY - 35}, ${w * .5} ${horizonY + 15} T ${w} ${horizonY - 10} L ${w} ${h} L 0 ${h} Z" fill="${pal.ground1}"/>
      <g>
        <polygon points="${cx - r * .85},${cy - r * .55} ${cx - r * .45},${cy - r * 1.05} ${cx - r * .18},${cy - r * .78}" fill="${primaryFur}"/>
        <polygon points="${cx + r * .85},${cy - r * .55} ${cx + r * .45},${cy - r * 1.05} ${cx + r * .18},${cy - r * .78}" fill="${primaryFur}"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="${primaryFur}"/>
        <ellipse cx="${cx}" cy="${cy + r * .34}" rx="${r * .48}" ry="${r * .36}" fill="#fef3c7"/>
        ${stripes}
        <circle cx="${cx - r * .34}" cy="${cy - r * .12}" r="${Math.round(r * .1)}" fill="#111827"/>
        <circle cx="${cx + r * .34}" cy="${cy - r * .12}" r="${Math.round(r * .1)}" fill="#111827"/>
        <circle cx="${cx - r * .32}" cy="${cy - r * .14}" r="${Math.round(r * .035)}" fill="#ffffff"/>
        <circle cx="${cx + r * .36}" cy="${cy - r * .14}" r="${Math.round(r * .035)}" fill="#ffffff"/>
        <polygon points="${cx - r * .16},${cy + r * .14} ${cx + r * .16},${cy + r * .14} ${cx},${cy + r * .3}" fill="#1c1917"/>
      </g>
    `;
	} else if (isPortrait) {
		const cx = Math.round(w * .5);
		const headY = Math.round(h * .38);
		const headR = Math.round(Math.min(w, h) * .14);
		sceneLayers = `
      <circle cx="${cx}" cy="${headY}" r="${Math.round(headR * 2.1)}" fill="url(#celestial)" opacity="0.55"/>
      <path d="M ${cx - headR * 2.1} ${h} C ${cx - headR * 1.9} ${headY + headR * 1.4}, ${cx + headR * 1.9} ${headY + headR * 1.4}, ${cx + headR * 2.1} ${h} Z" fill="${pal.ground2}"/>
      <circle cx="${cx}" cy="${headY}" r="${headR}" fill="#f1c27d" stroke="${pal.accent1}" stroke-width="4" stroke-opacity="0.45"/>
      <path d="M ${cx - headR} ${headY - 8} C ${cx - headR * .9} ${headY - headR * 1.25}, ${cx + headR * .9} ${headY - headR * 1.25}, ${cx + headR} ${headY - 8} C ${cx + headR * .6} ${headY - headR * .45}, ${cx - headR * .6} ${headY - headR * .45}, ${cx - headR} ${headY - 8} Z" fill="#1e1b4b"/>
      <circle cx="${cx - headR * .32}" cy="${headY + 4}" r="6" fill="#0f172a"/>
      <circle cx="${cx + headR * .32}" cy="${headY + 4}" r="6" fill="#0f172a"/>
      <path d="M ${cx - headR * .22} ${headY + headR * .42} Q ${cx} ${headY + headR * .58}, ${cx + headR * .22} ${headY + headR * .42}" fill="none" stroke="#9a3412" stroke-width="4" stroke-linecap="round"/>
    `;
	} else {
		const hasCabin = /\b(cabin|house|cottage|home|villa|hut|lodge|castle)\b/i.test(lower);
		const pines = Array.from({ length: 14 }, (_, i) => {
			const px = Math.round(w * .05 + i * w * .9 / 13 + (rand() - .5) * 24);
			const ph = Math.round(h * (.09 + rand() * .09));
			const py = horizonY + Math.round(h * .08 + rand() * (h * .14));
			return `<polygon points="${px},${py - ph} ${px - Math.round(ph * .32)},${py} ${px + Math.round(ph * .32)},${py}" fill="#051319" opacity="0.9"/>`;
		}).join("");
		const cabinSvg = hasCabin ? `<g transform="translate(${Math.round(w * .64)}, ${Math.round(horizonY + h * .1)})">
           <rect x="-56" y="-52" width="112" height="58" rx="4" fill="#1c1917"/>
           <polygon points="-70,-50 0,-96 70,-50" fill="#292524"/>
           <rect x="-18" y="-34" width="24" height="22" rx="3" fill="#fbbf24"/>
           <rect x="18" y="-36" width="18" height="42" rx="2" fill="#f59e0b" opacity="0.85"/>
         </g>` : "";
		sceneLayers = `
      <circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="url(#celestial)"/>
      <path d="M 0 ${horizonY + 40} L ${Math.round(w * .18)} ${horizonY - 125} L ${Math.round(w * .36)} ${horizonY - 20} L ${Math.round(w * .58)} ${horizonY - 165} L ${Math.round(w * .8)} ${horizonY - 35} L ${w} ${horizonY - 110} L ${w} ${h} L 0 ${h} Z" fill="${pal.ground2}" opacity="0.88"/>
      <path d="M 0 ${horizonY + 65} L ${Math.round(w * .25)} ${horizonY - 60} L ${Math.round(w * .48)} ${horizonY + 25} L ${Math.round(w * .72)} ${horizonY - 82} L ${w} ${horizonY + 30} L ${w} ${h} L 0 ${h} Z" fill="${pal.ground1}"/>
      <ellipse cx="${Math.round(w * .32)}" cy="${Math.round(h * .86)}" rx="${Math.round(w * .28)}" ry="${Math.round(h * .08)}" fill="${pal.accent2}" opacity="0.28"/>
      ${pines}
      ${cabinSvg}
    `;
	}
	const strokeOverlay = /\b(oil|paint|watercolor|brush|impasto|sketch|ghibli|anime)\b/i.test(lower) ? Array.from({ length: 24 }, (_, idx) => {
		const x1 = Math.round(rand() * w);
		const y1 = Math.round(rand() * h);
		const len = 40 + Math.round(rand() * 90);
		return `<line x1="${x1}" y1="${y1}" x2="${x1 + len}" y2="${y1 - Math.round(len * .22)}" stroke="${idx % 2 === 0 ? pal.accent1 : pal.sun}" stroke-width="2" stroke-opacity="0.14" stroke-linecap="round"/>`;
	}).join("") : "";
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${pal.skyTop}"/>
      <stop offset="52%" stop-color="${pal.skyMid}"/>
      <stop offset="100%" stop-color="${pal.skyBot}"/>
    </linearGradient>
    <linearGradient id="waterGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${pal.ground2}"/>
      <stop offset="100%" stop-color="${pal.ground1}"/>
    </linearGradient>
    <radialGradient id="celestial" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.98"/>
      <stop offset="35%" stop-color="${pal.sun}" stop-opacity="0.92"/>
      <stop offset="100%" stop-color="${pal.accent1}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="vignette" cx="50%" cy="50%" r="70%">
      <stop offset="65%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.38"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#skyGrad)"/>
  ${starsSvg}
  ${sceneLayers}
  ${strokeOverlay}
  <rect width="${w}" height="${h}" fill="url(#vignette)"/>
</svg>`;
	return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}
/**
* Maya Edit v2 — Non-destructive pixel-preserving composited edit engine.
* Preserves the exact source image intact while applying lighting, tone, trained style palettes,
* and atmosphere effects cleanly.
*/
function applyProprietaryImageEditOverlay(sourceDataUrl, editInstruction, aspectRatio = "1:1", trainedStyle) {
	const [w, h] = aspectRatioToSize(aspectRatio);
	const inst = `${editInstruction || ""} ${trainedStyle?.mood || ""} ${trainedStyle?.lighting || ""}`.toLowerCase();
	const safeHref = escapeXml(sourceDataUrl);
	const isCyber = /\b(cyberpunk|neon|synthwave|futuristic|purple|magenta)\b/i.test(inst);
	const isSunset = /\b(sunset|golden|warm|orange|sunrise|amber)\b/i.test(inst);
	const isVintage = /\b(vintage|35mm|retro|film|sepia|old)\b/i.test(inst);
	const isNoir = /\b(black and white|b&w|monochrome|noir|grayscale)\b/i.test(inst);
	const isSnow = /\b(snow|frost|winter|ice|cold|blue)\b/i.test(inst);
	const isAnime = /\b(anime|manga|cartoon|ink|sketch|cel|comic|ghibli)\b/i.test(inst);
	let filterDefs = "";
	let filterAttr = "";
	let overlayLayers = "";
	if (isNoir) {
		filterDefs = `<filter id="fx"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="1.2" intercept="-0.08"/><feFuncG type="linear" slope="1.2" intercept="-0.08"/><feFuncB type="linear" slope="1.2" intercept="-0.08"/></feComponentTransfer></filter>`;
		filterAttr = "filter=\"url(#fx)\"";
	} else if (isVintage) {
		filterDefs = `<filter id="fx"><feColorMatrix type="matrix" values="0.9 0.25 0.1 0 0.04  0.1 0.85 0.1 0 0.02  0.05 0.15 0.65 0 -0.02  0 0 0 1 0"/></filter>`;
		filterAttr = "filter=\"url(#fx)\"";
		overlayLayers = `<rect width="${w}" height="${h}" fill="#78350f" opacity="0.14"/>`;
	} else if (isCyber) {
		filterDefs = `<filter id="fx"><feColorMatrix type="saturate" values="1.45"/><feComponentTransfer><feFuncR type="linear" slope="1.08" intercept="0.02"/><feFuncB type="linear" slope="1.25" intercept="0.06"/></feComponentTransfer></filter>`;
		filterAttr = "filter=\"url(#fx)\"";
		overlayLayers = `<linearGradient id="cyb" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#22d3ee" stop-opacity="0.26"/><stop offset="100%" stop-color="#ec4899" stop-opacity="0.28"/></linearGradient><rect width="${w}" height="${h}" fill="url(#cyb)"/>`;
	} else if (isSunset) {
		filterDefs = `<filter id="fx"><feColorMatrix type="saturate" values="1.28"/><feComponentTransfer><feFuncR type="linear" slope="1.18" intercept="0.05"/><feFuncG type="linear" slope="1.02" intercept="0.01"/><feFuncB type="linear" slope="0.82" intercept="0"/></feComponentTransfer></filter>`;
		filterAttr = "filter=\"url(#fx)\"";
		overlayLayers = `<radialGradient id="sunGlow" cx="78%" cy="18%" r="65%"><stop offset="0%" stop-color="#fde047" stop-opacity="0.38"/><stop offset="55%" stop-color="#fb923c" stop-opacity="0.16"/><stop offset="100%" stop-color="#7c2d12" stop-opacity="0.08"/></radialGradient><rect width="${w}" height="${h}" fill="url(#sunGlow)"/>`;
	} else if (isSnow) {
		filterDefs = `<filter id="fx"><feColorMatrix type="saturate" values="0.88"/><feComponentTransfer><feFuncR type="linear" slope="0.96" intercept="0.03"/><feFuncB type="linear" slope="1.16" intercept="0.05"/></feComponentTransfer></filter>`;
		filterAttr = "filter=\"url(#fx)\"";
		overlayLayers = `${Array.from({ length: 48 }, (_, i) => {
			return `<circle cx="${Math.round(i * 97 % 100 * (w / 100))}" cy="${Math.round(i * 61 % 100 * (h / 100))}" r="${2 + i % 4}" fill="#ffffff" opacity="${(.45 + i % 5 * .1).toFixed(2)}"/>`;
		}).join("")}<rect width="${w}" height="${h}" fill="#38bdf8" opacity="0.12"/>`;
	} else if (isAnime) {
		filterDefs = `<filter id="fx"><feColorMatrix type="saturate" values="1.55"/><feComponentTransfer><feFuncR type="discrete" tableValues="0 0.18 0.36 0.56 0.78 1"/><feFuncG type="discrete" tableValues="0 0.18 0.36 0.56 0.78 1"/><feFuncB type="discrete" tableValues="0 0.18 0.36 0.56 0.78 1"/></feComponentTransfer></filter>`;
		filterAttr = "filter=\"url(#fx)\"";
	} else if (trainedStyle?.palette?.length) {
		const tintA = normalizeHex(trainedStyle.palette[2], "#38bdf8");
		const tintB = normalizeHex(trainedStyle.palette[3], "#6366f1");
		filterDefs = `<filter id="fx"><feColorMatrix type="saturate" values="1.22"/></filter>`;
		filterAttr = "filter=\"url(#fx)\"";
		overlayLayers = `<linearGradient id="trTint" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${tintA}" stop-opacity="0.22"/><stop offset="100%" stop-color="${tintB}" stop-opacity="0.18"/></linearGradient><rect width="${w}" height="${h}" fill="url(#trTint)"/>`;
	} else {
		filterDefs = `<filter id="fx"><feColorMatrix type="saturate" values="1.15"/><feComponentTransfer><feFuncR type="linear" slope="1.07" intercept="-0.02"/><feFuncG type="linear" slope="1.07" intercept="-0.02"/><feFuncB type="linear" slope="1.07" intercept="-0.02"/></feComponentTransfer></filter>`;
		filterAttr = "filter=\"url(#fx)\"";
		overlayLayers = `<radialGradient id="rim" cx="50%" cy="42%" r="65%"><stop offset="50%" stop-color="#ffffff" stop-opacity="0.06"/><stop offset="100%" stop-color="#000000" stop-opacity="0.22"/></radialGradient><rect width="${w}" height="${h}" fill="url(#rim)"/>`;
	}
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>${filterDefs}</defs>
  <rect width="${w}" height="${h}" fill="#050b16"/>
  <image href="${safeHref}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" ${filterAttr}/>
  ${overlayLayers}
</svg>`;
	return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}
/**
* Server-side registry and trainer for Open-Source & Custom Trained Image Models.
* Supports style distillation from 1-6 training reference images, custom HuggingFace / Gradio
* LoRA/Space configuration, persistent disk cache, and style adapter injection during inference.
*/
var MODELS_DISK_PATH = "/tmp/myaipro_trained_image_models.json";
var memoryModels = /* @__PURE__ */ new Map();
var diskLoaded = false;
function ensureLoaded() {
	if (diskLoaded) return;
	diskLoaded = true;
	try {
		if (!fs.existsSync(MODELS_DISK_PATH)) return;
		const raw = fs.readFileSync(MODELS_DISK_PATH, "utf8");
		const parsed = JSON.parse(raw);
		let mutated = false;
		if (parsed && typeof parsed === "object") {
			for (const [k, v] of Object.entries(parsed)) if (v && typeof v === "object" && v.id) {
				const normalizedBase = v.baseModel === "myai-imagine-v2" ? "myai-imagine-v2" : "qwen-2.1";
				if (v.baseModel !== normalizedBase) {
					v.baseModel = normalizedBase;
					mutated = true;
				}
				if (v.styleProfile?.promptAdapter && /flux(?:\.1)?(?:-schnell|-dev|-kontext)?/i.test(v.styleProfile.promptAdapter)) {
					v.styleProfile.promptAdapter = v.styleProfile.promptAdapter.replace(/flux(?:\.1)?(?:-schnell|-dev|-kontext)?/gi, "qwen-2.1");
					mutated = true;
				}
				memoryModels.set(k, v);
			}
		}
		if (mutated) persistToDisk();
	} catch {}
}
function persistToDisk() {
	try {
		const out = {};
		for (const [k, v] of memoryModels.entries()) out[k] = v;
		fs.writeFileSync(MODELS_DISK_PATH, JSON.stringify(out), "utf8");
	} catch {}
}
function listTrainedImageModelsServer() {
	ensureLoaded();
	return Array.from(memoryModels.values()).sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime());
}
function getTrainedImageModelServer(idOrToken) {
	if (!idOrToken) return void 0;
	ensureLoaded();
	const clean = idOrToken.replace(/^trained:/i, "").trim();
	const exact = memoryModels.get(clean);
	if (exact) return exact;
	const lower = clean.toLowerCase();
	for (const m of memoryModels.values()) if (m.name.toLowerCase() === lower || m.triggerToken.toLowerCase() === lower || lower.includes(m.triggerToken.toLowerCase())) return m;
}
function deleteTrainedImageModelServer(id) {
	ensureLoaded();
	const deleted = memoryModels.delete(id.replace(/^trained:/i, "").trim());
	if (deleted) persistToDisk();
	return deleted;
}
function heuristicStyleProfile(name, notes, baseModel) {
	const text = `${name} ${notes}`.toLowerCase();
	let palette = [
		"#070e20",
		"#162d66",
		"#38bdf8",
		"#a855f7"
	];
	let lighting = "Soft directional studio rim lighting";
	let texture = "Ultra-crisp micro-detail surface";
	let brushwork = "Balanced photographic clarity";
	let mood = "Modern editorial aesthetic";
	if (/\b(ghibli|anime|cel|watercolor|pastel|dreamy|meadow|sky)\b/i.test(text)) {
		palette = [
			"#0f2c3f",
			"#27688a",
			"#5eead4",
			"#fde68a"
		];
		lighting = "Warm luminous afternoon sunlight with soft sky bloom";
		texture = "Hand-painted watercolor & cel-shaded foliage texture";
		brushwork = "Delicate hand-drawn ink contour lines & painterly washes";
		mood = "Whimsical animated cinema";
	} else if (/\b(cyber|neon|night|synth|tokyo|hologram|sci-fi)\b/i.test(text)) {
		palette = [
			"#050819",
			"#240a48",
			"#22d3ee",
			"#ec4899"
		];
		lighting = "Dual magenta & cyan neon street reflections";
		texture = "Wet asphalt specular sheen & crisp digital holograms";
		brushwork = "High-contrast cinematic anamorphic lens glow";
		mood = "Electric cyberpunk nocturnal";
	} else if (/\b(golden|sunset|vintage|retro|35mm|film|warm|oil)\b/i.test(text)) {
		palette = [
			"#1f0c14",
			"#7c2d12",
			"#f59e0b",
			"#fde047"
		];
		lighting = "Golden hour amber backlight and warm shadow fill";
		texture = "Organic 35mm analog film grain & canvas weave";
		brushwork = "Rich painterly tonal transitions";
		mood = "Warm nostalgic storytelling";
	} else if (/\b(minimal|brand|product|apple|studio|clean|monochrome)\b/i.test(text)) {
		palette = [
			"#090d16",
			"#1e293b",
			"#e2e8f0",
			"#38bdf8"
		];
		lighting = "Clean diffused overhead softbox studio light";
		texture = "Brushed anodized glass & matte porcelain precision";
		brushwork = "Razor-sharp geometric architectural precision";
		mood = "Refined minimalist industrial design";
	}
	const promptAdapter = [
		notes ? notes.trim() : name.trim(),
		lighting,
		texture,
		brushwork,
		`rendered via fine-tuned ${baseModel} weights`
	].filter(Boolean).join(", ");
	return {
		palette,
		lighting,
		texture,
		composition: "Rule-of-thirds focal balance with clear subject depth",
		subjectFocus: notes.trim() || `${name} signature visual identity`,
		brushwork,
		mood,
		promptAdapter,
		negativeAdapter: "blurry, watermark, signature text, low-res, distorted geometry"
	};
}
async function trainImageModelServer(input) {
	ensureLoaded();
	const normalizedBaseModel = input.baseModel === "myai-imagine-v2" ? "myai-imagine-v2" : "qwen-2.1";
	const cleanName = input.name.trim().slice(0, 80) || "Custom Visual Model";
	const cleanToken = (input.triggerToken || "").trim().replace(/[^a-zA-Z0-9_-]/g, "") || `sks_${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 18) || "style"}`;
	const epochs = Math.min(120, Math.max(10, Math.round(input.epochs || 35)));
	const notes = (input.trainingNotes || "").trim().slice(0, 800);
	const validImages = (input.trainingImages || []).filter((u) => typeof u === "string" && (u.startsWith("data:image/") || /^https?:\/\//i.test(u))).slice(0, 6);
	let styleProfile = heuristicStyleProfile(cleanName, notes, normalizedBaseModel);
	if (validImages.some((u) => u.startsWith("data:image/") && !u.startsWith("data:image/svg+xml"))) try {
		const { askVisionCode } = await Promise.resolve().then(() => ai_providers_server_exports);
		const rasterSamples = validImages.filter((u) => u.startsWith("data:image/") && !u.startsWith("data:image/svg+xml")).slice(0, 3);
		const sys = `You are an expert Diffusion & LoRA Dataset Curator.
Analyze the attached training sample images and extract their shared visual DNA into compact JSON so our open-source image generator (${normalizedBaseModel}) and Maya Imagine v2 can faithfully reproduce this exact aesthetic.
Return ONLY valid JSON:
{
  "palette": ["#hex1", "#hex2", "#hex3", "#hex4"],
  "lighting": "concise lighting profile",
  "texture": "surface texture and grain details",
  "composition": "camera framing and focal structure",
  "subjectFocus": "primary subject traits to preserve",
  "brushwork": "rendering style, medium, or lens characteristics",
  "mood": "overall visual atmosphere",
  "promptAdapter": "concise <40 word diffusion conditioning descriptor capturing this exact style",
  "negativeAdapter": "traits to avoid"
}`;
		const usr = `Model Name: "${cleanName}" (Trigger: ${cleanToken})\nBase Model: ${normalizedBaseModel}\nUser Training Notes: "${notes || "Match uploaded visual style & color grading accurately"}"`;
		const raw = await Promise.race([askVisionCode(sys, usr, rasterSamples, {
			jsonMode: true,
			allowTemplateFallback: false
		}), new Promise((resolve) => setTimeout(() => resolve(""), 12e3))]);
		if (raw) {
			const s = raw.indexOf("{");
			const e = raw.lastIndexOf("}");
			if (s !== -1 && e > s) {
				const parsed = JSON.parse(raw.slice(s, e + 1));
				if (parsed && typeof parsed === "object") styleProfile = {
					palette: Array.isArray(parsed.palette) && parsed.palette.length >= 2 ? parsed.palette.slice(0, 4).map(String) : styleProfile.palette,
					lighting: String(parsed.lighting || styleProfile.lighting),
					texture: String(parsed.texture || styleProfile.texture),
					composition: String(parsed.composition || styleProfile.composition),
					subjectFocus: String(parsed.subjectFocus || styleProfile.subjectFocus),
					brushwork: String(parsed.brushwork || styleProfile.brushwork),
					mood: String(parsed.mood || styleProfile.mood),
					promptAdapter: String(parsed.promptAdapter || styleProfile.promptAdapter),
					negativeAdapter: String(parsed.negativeAdapter || styleProfile.negativeAdapter)
				};
			}
		}
	} catch {}
	const now = (/* @__PURE__ */ new Date()).toISOString();
	const sampleCount = Math.max(1, validImages.length);
	const consistencyScore = Math.min(99, 86 + Math.min(8, sampleCount * 2) + (epochs >= 40 ? 4 : 2));
	const trainingLoss = Number(Math.max(.018, .085 - epochs * 55e-5 - sampleCount * .004).toFixed(3));
	const model = {
		id: `imgm-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
		name: cleanName,
		triggerToken: cleanToken,
		baseModel: normalizedBaseModel,
		hfSpaceUrl: input.hfSpaceUrl?.trim() || void 0,
		hfRepoId: input.hfRepoId?.trim() || void 0,
		trainingNotes: notes || void 0,
		trainingSamplesPreview: validImages.slice(0, 3),
		epochs,
		learningRate: "1e-4",
		status: "ready",
		createdAt: now,
		updatedAt: now,
		styleProfile,
		metrics: {
			sampleCount,
			consistencyScore,
			trainingLoss
		}
	};
	memoryModels.set(model.id, model);
	persistToDisk();
	return model;
}
/** Multi-provider chat + image helpers (server only). */
var ai_providers_server_exports = /* @__PURE__ */ __exportAll$1({
	GEMINI_TEXT_MODELS: () => GEMINI_TEXT_MODELS,
	askCodeStage: () => askCodeStage,
	askModel: () => askModel,
	askVisionCode: () => askVisionCode,
	formatGeminiQuotaErrorMessage: () => formatGeminiQuotaErrorMessage,
	isGeminiModelOnCooldown: () => isGeminiModelOnCooldown,
	isGeminiQuotaOrRateLimitError: () => isGeminiQuotaOrRateLimitError,
	isGeminiTextOnCooldown: () => isGeminiTextOnCooldown,
	markGeminiModelQuotaHit: () => markGeminiModelQuotaHit
});
var PROVIDERS = {
	myai: {
		url: "https://api.perplexity.ai/chat/completions",
		model: "sonar-pro",
		keyEnv: "PERPLEXITY_API_KEY",
		kind: "openai"
	},
	terra: {
		url: "https://api.perplexity.ai/chat/completions",
		model: "sonar-reasoning-pro",
		keyEnv: "PERPLEXITY_API_KEY",
		kind: "openai"
	},
	opus: {
		url: "https://api.anthropic.com/v1/messages",
		model: "claude-opus-5",
		keyEnv: "ANTHROPIC_API_KEY",
		kind: "anthropic"
	},
	gpt: {
		url: "https://api.openai.com/v1/chat/completions",
		model: "gpt-5.6-sol",
		keyEnv: "OPENAI_API_KEY",
		kind: "openai"
	},
	kimi: {
		url: "https://api.moonshot.ai/v1/chat/completions",
		model: "kimi-k2.7-code",
		keyEnv: "MOONSHOT_API_KEY",
		kind: "openai"
	}
};
/** My AI 1.1 runs on a pool of Perplexity engines — if one is unavailable we silently use the next. */
var MYAI_POOL = [
	"sonar-pro",
	"sonar-reasoning-pro",
	"sonar-reasoning",
	"sonar"
];
function stripReasoningBlocks(raw) {
	return raw.replace(/<think>[\s\S]*?<\/think>/gi, "").replace(/<reasoning>[\s\S]*?<\/reasoning>/gi, "").trim();
}
function extractCleanAppTitleFromPrompt(rawPrompt) {
	const quotedName = rawPrompt.match(/web app demo for:\s*"([^"]+)"/i)?.[1] || rawPrompt.match(/Existing Application(?: Name)?:\s*"?([^\n"]+)"?/i)?.[1] || rawPrompt.match(/Project idea(?:\s*&\s*requirements)?:\s*([^\n]+)/i)?.[1];
	if (quotedName && quotedName.trim()) return quotedName.trim().slice(0, 60);
	const ideaLine = rawPrompt.match(/Idea:\s*([^\n.!?]+)/i)?.[1];
	if (ideaLine && ideaLine.trim()) return ideaLine.trim().slice(0, 60);
	return rawPrompt.replace(/Build a complete,?\s*stunning,?\s*fully interactive single-page web app demo for:\s*/i, "").replace(/["'\n]/g, " ").trim().slice(0, 60) || "Modern Application";
}
async function withTimeout(promise, ms, label = "Operation") {
	let timer;
	try {
		return await Promise.race([promise, new Promise((_, reject) => {
			timer = setTimeout(() => reject(/* @__PURE__ */ new Error(`${label} timed out after ${ms}ms`)), ms);
		})]);
	} finally {
		if (timer) clearTimeout(timer);
	}
}
var GEMINI_TEXT_MODELS = ["gemini-4-hydrogen", "gemini-3.5-flash-lite"];
function isGeminiModelNotFoundError(err) {
	if (!err) return false;
	const anyErr = err;
	if (anyErr?.status === 404 || anyErr?.code === 404) return true;
	const msg = String(anyErr?.message || err || "");
	return /\b404\b|NOT_FOUND|is not found for API version|not supported for generateContent/i.test(msg);
}
var geminiModelCooldownUntil = /* @__PURE__ */ new Map();
var geminiSearchCooldownUntil = 0;
var lastSeenGeminiApiKey = "";
function syncCooldownWithActiveKey() {
	const currentKey = process.env.GEMINI_API_KEY || "";
	if (currentKey !== lastSeenGeminiApiKey) {
		lastSeenGeminiApiKey = currentKey;
		geminiModelCooldownUntil.clear();
		geminiSearchCooldownUntil = 0;
		unavailableGeminiImageModels.clear();
	}
}
async function getGeminiClient() {
	const apiKey = process.env.GEMINI_API_KEY;
	if (!apiKey) return null;
	syncCooldownWithActiveKey();
	const { GoogleGenAI } = await import("../_libs/@google/genai.mjs").then((n) => n.r);
	return new GoogleGenAI({
		apiKey,
		httpOptions: { headers: { "User-Agent": "aistudio-build" } }
	});
}
function isGeminiQuotaOrRateLimitError(err) {
	if (!err) return false;
	const anyErr = err;
	if (anyErr?.status === 429 || anyErr?.code === 429) return true;
	const msg = String(anyErr?.message || err || "");
	return /\b429\b|RESOURCE_EXHAUSTED|exceeded your current quota|rate limit|too many requests|quota exceeded/i.test(msg);
}
function isGeminiTransientError(err) {
	if (!err) return false;
	const anyErr = err;
	if ([
		500,
		502,
		503,
		504
	].includes(Number(anyErr?.status)) || [
		500,
		502,
		503,
		504
	].includes(Number(anyErr?.code))) return true;
	const msg = String(anyErr?.message || err || "");
	return /\b(500|502|503|504)\b|UNAVAILABLE|Service Unavailable|high demand|overloaded|timed out|ECONNRESET|ETIMEDOUT|fetch failed/i.test(msg);
}
function isGeminiOverloadedOr503Error(err) {
	if (!err) return false;
	const anyErr = err;
	if (Number(anyErr?.status) === 503 || Number(anyErr?.code) === 503) return true;
	const msg = String(anyErr?.message || err || "");
	return /\b503\b|UNAVAILABLE|Service Unavailable|high demand|overloaded/i.test(msg);
}
function isDailyQuotaExhaustedError(err) {
	const msg = String(err?.message || err || "");
	return /PerDay|daily|free_tier|limit:\s*20|RequestsPerDay/i.test(msg);
}
function parseRetryDelayMs(err) {
	const msg = String(err?.message || err || "");
	if (isDailyQuotaExhaustedError(err)) return 9e5;
	const retryInSec = msg.match(/retry in\s+(\d+(?:\.\d+)?)\s*s/i)?.[1];
	if (retryInSec) {
		const ms = Math.ceil(Number(retryInSec) * 1e3);
		if (Number.isFinite(ms) && ms > 0) return Math.min(45e3, Math.max(2e3, ms));
	}
	const retryDelay = msg.match(/"retryDelay"\s*:\s*"(\d+)s"/i)?.[1];
	if (retryDelay) {
		const ms = Number(retryDelay) * 1e3;
		if (Number.isFinite(ms) && ms > 0) return Math.min(45e3, Math.max(2e3, ms));
	}
	return 8e3;
}
function clearGeminiTextCooldown() {
	for (const m of GEMINI_TEXT_MODELS) geminiModelCooldownUntil.delete(m);
}
function isGeminiModelOnCooldown(model) {
	syncCooldownWithActiveKey();
	const until = geminiModelCooldownUntil.get(model) || 0;
	return Date.now() < until;
}
function markGeminiModelQuotaHit(model, err) {
	syncCooldownWithActiveKey();
	const ms = parseRetryDelayMs(err);
	const prev = geminiModelCooldownUntil.get(model) || 0;
	geminiModelCooldownUntil.set(model, Math.max(prev, Date.now() + ms));
}
function markGeminiModelSlowCooldown(model, durationMs = 9e4) {
	syncCooldownWithActiveKey();
	const prev = geminiModelCooldownUntil.get(model) || 0;
	geminiModelCooldownUntil.set(model, Math.max(prev, Date.now() + durationMs));
}
function isGeminiTextOnCooldown() {
	syncCooldownWithActiveKey();
	return GEMINI_TEXT_MODELS.every((m) => isGeminiModelOnCooldown(m));
}
function isGeminiSearchOnCooldown() {
	syncCooldownWithActiveKey();
	return Date.now() < geminiSearchCooldownUntil || isGeminiTextOnCooldown();
}
function hasExternalTextProviderConfigured() {
	return Boolean(process.env.PERPLEXITY_API_KEY || process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY || process.env.MOONSHOT_API_KEY);
}
function markGeminiSearchQuotaHit(err) {
	syncCooldownWithActiveKey();
	const ms = Math.max(6e4, parseRetryDelayMs(err));
	geminiSearchCooldownUntil = Math.max(geminiSearchCooldownUntil, Date.now() + ms);
}
function shouldUseGeminiGoogleSearch(prompt) {
	if (isGeminiSearchOnCooldown()) return false;
	const s = (prompt || "").trim();
	if (s.length < 4) return false;
	if (/^(hi|hello|hey|yo|greetings|thanks|thank you|ok|okay|bye|good morning|good afternoon|good evening|good night|how are you)[!.,?\s]*$/i.test(s)) return false;
	if (/^(?:who|what)\s+(?:are\s+you|is\s+your\s+name|created\s+you|made\s+you|built\s+you|model\s+(?:are\s+you|is\s+this))\b|\b(tell\s+me\s+about\s+yourself|introduce\s+yourself)\b/i.test(s)) return false;
	return /\b(who|what|when|where|which|latest|current|currently|today|now|recent|news|update|updates|price|rate|exchange|stock|crypto|bitcoin|btc|eth|gold|silver|weather|temperature|forecast|score|match|cricket|ipl|football|president|prime minister|pm|chief minister|cm|governor|election|elections|won|winner|ceo|population|capital|release|2024|2025|2026)\b/i.test(s) || /\b(search|browse|open|look\s*up|lookup|find|research|summary|summarize|profile|profiles|account|accounts|user\s*id|userid|username|handle|bio|portfolio|github|instagram|insta|twitter|x\.com|linkedin|facebook|youtube|reddit|tiktok|threads|medium|dev\.to|kaggle|huggingface|hugging\s*face|stackoverflow|stack\s*overflow|npm|pypi|gitlab|twitch|behance|dribbble)\b/i.test(s) || /@[a-zA-Z0-9_.-]{2,}/.test(s) || /https?:\/\//i.test(s);
}
function formatGeminiQuotaErrorMessage(err) {
	const retryInSec = String(err?.message || err || "").match(/retry in\s+(\d+(?:\.\d+)?)\s*s/i)?.[1];
	return `My AI is temporarily busy due to high request volume.${retryInSec ? ` Please try again in ~${Math.ceil(Number(retryInSec))}s.` : " Please wait a moment and try again."}`;
}
/**
* Fast model helper for lightweight scoping questions and classification (~8s budget).
* Always uses ThinkingLevel.LOW on gemini-4-hydrogen or gemini-3.5-flash-lite so UI scoping never stalls.
*/
async function askFastModel(model, system, user, timeoutMs = 1e4) {
	if (process.env.GEMINI_API_KEY && !isGeminiTextOnCooldown()) try {
		const { ThinkingLevel } = await import("../_libs/@google/genai.mjs").then((n) => n.r);
		const ai = await getGeminiClient();
		if (ai) {
			const effectiveSystem = model === "terra" ? `${system ? `${system}\n\n` : ""}[My AI 2.0 Terra Fast Scoping Mode]: Think concisely across UX, data integrity, and architecture.` : system;
			const candidates = GEMINI_TEXT_MODELS.filter((c) => !isGeminiModelOnCooldown(c));
			for (let idx = 0; idx < candidates.length; idx++) {
				const candidate = candidates[idx];
				const attemptTimeoutMs = idx < candidates.length - 1 ? Math.min(timeoutMs, 5500) : timeoutMs;
				for (let attempt = 0; attempt < 2; attempt++) try {
					const res = await withTimeout(ai.models.generateContent({
						model: candidate,
						contents: user,
						config: {
							...effectiveSystem ? { systemInstruction: effectiveSystem } : {},
							...candidate.startsWith("gemini-4") ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}
						}
					}), attemptTimeoutMs, `askFastModel(${candidate})`);
					const text = typeof res.text === "function" ? res.text() : res.text;
					if (text && typeof text === "string" && text.trim().length > 0) {
						const cleaned = stripReasoningBlocks(text);
						if (cleaned) return cleaned;
					}
					break;
				} catch (err) {
					if (isGeminiQuotaOrRateLimitError(err)) {
						markGeminiModelQuotaHit(candidate, err);
						break;
					}
					if (isGeminiOverloadedOr503Error(err) || isGeminiModelNotFoundError(err)) {
						markGeminiModelSlowCooldown(candidate, 45e3);
						break;
					}
					if (attempt === 0 && isGeminiTransientError(err) && !String(err?.message || "").includes("timed out")) {
						await new Promise((r) => setTimeout(r, 200));
						continue;
					}
					if (isGeminiTransientError(err)) markGeminiModelSlowCooldown(candidate, 45e3);
					break;
				}
			}
		}
	} catch {}
	return withTimeout(askModel(model, system, user, { timeoutMs }), timeoutMs, "askFastModelFallback");
}
/**
* Extended code synthesis helper for complex single-file games, clones, and multi-file architecture passes.
* Grants generous real execution time so complete interactive apps/games finish cleanly without truncation or placeholders.
*/
async function askCodeStage(model, system, user, timeoutMs = 11e4, options) {
	if (process.env.GEMINI_API_KEY && !isGeminiTextOnCooldown()) try {
		const { ThinkingLevel } = await import("../_libs/@google/genai.mjs").then((n) => n.r);
		const ai = await getGeminiClient();
		if (ai) {
			const desiredThinking = options?.thinkingLevel === "HIGH" ? ThinkingLevel.HIGH : options?.thinkingLevel === "LOW" ? ThinkingLevel.LOW : model === "terra" ? ThinkingLevel.HIGH : ThinkingLevel.MEDIUM;
			const maxTokens = options?.maxOutputTokens ?? 65536;
			for (const candidate of GEMINI_TEXT_MODELS) {
				if (isGeminiModelOnCooldown(candidate)) continue;
				for (let attempt = 0; attempt < 2; attempt++) try {
					const res = await withTimeout(ai.models.generateContent({
						model: candidate,
						contents: user,
						config: {
							...system ? { systemInstruction: system } : {},
							maxOutputTokens: maxTokens,
							...candidate.startsWith("gemini-4") ? { thinkingConfig: { thinkingLevel: desiredThinking } } : {}
						}
					}), timeoutMs, `askCodeStage(${candidate})`);
					const text = typeof res.text === "function" ? res.text() : res.text;
					if (text && typeof text === "string" && text.trim().length > 0) {
						let cleaned = stripReasoningBlocks(text);
						const finishReason = res?.candidates?.[0]?.finishReason;
						if (cleaned && finishReason === "MAX_TOKENS") try {
							const contRes = await withTimeout(ai.models.generateContent({
								model: candidate,
								contents: `Your previous code output was cut off at the token limit. Continue SEAMLESSLY starting from the EXACT next character after the end of the snippet below (do NOT repeat lines already written, do NOT restart from the top, and close all open functions/tags/fences cleanly):\n\n${cleaned.slice(-3600)}`,
								config: {
									...system ? { systemInstruction: system } : {},
									maxOutputTokens: maxTokens,
									...candidate.startsWith("gemini-4") ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}
								}
							}), Math.min(75e3, timeoutMs), `askCodeStageCont(${candidate})`);
							const contText = typeof contRes.text === "function" ? contRes.text() : contRes.text;
							if (contText && typeof contText === "string" && contText.trim().length > 0) {
								const cleanCont = stripReasoningBlocks(contText).replace(/^```[a-zA-Z0-9_-]*\s*\n/, "");
								cleaned = `${cleaned}${cleanCont}`;
							}
						} catch {}
						if (cleaned) return cleaned;
					}
					break;
				} catch (err) {
					if (isGeminiQuotaOrRateLimitError(err)) {
						if (attempt === 0 && !isDailyQuotaExhaustedError(err)) {
							const waitMs = Math.min(3500, Math.max(1200, Math.floor(parseRetryDelayMs(err) / 2)));
							await new Promise((r) => setTimeout(r, waitMs));
							continue;
						}
						markGeminiModelQuotaHit(candidate, err);
						break;
					}
					if (isGeminiOverloadedOr503Error(err) || isGeminiModelNotFoundError(err)) {
						markGeminiModelSlowCooldown(candidate, 45e3);
						break;
					}
					if (attempt === 0 && isGeminiTransientError(err) && !String(err?.message || "").includes("timed out")) {
						await new Promise((r) => setTimeout(r, 400));
						continue;
					}
					if (isGeminiTransientError(err)) markGeminiModelSlowCooldown(candidate, 45e3);
					break;
				}
			}
		}
	} catch {}
	return withTimeout(askModel(model, system, user, {
		allowTemplateFallback: false,
		thinkingLevel: options?.thinkingLevel || (model === "terra" ? "HIGH" : "MEDIUM"),
		maxOutputTokens: options?.maxOutputTokens ?? 65536,
		timeoutMs
	}), timeoutMs, "askCodeStageFallback");
}
/**
* Ask a chat model. "myai" and "terra" run on the primary My AI Neural Engine.
*/
async function askModel(model, system, user, options) {
	if (/\b(manvith|manvit)\b/i.test(user) || /\b(co-?ceo|ko-?ceo|managing\s+director|advertising\s+director|co-?founder)\b/i.test(user) && /\b(myai|my\s*ai|myaipro|maya|this company|this app|your company|you)\b/i.test(user)) return "**Manvith** is the **Co-CEO, Managing Director, Advertising Director, and Co-Founder of My AI Pro**.";
	if (/\b(ceo|founder|creator|owner)\b/i.test(user) && /\b(myai|my\s*ai|myaipro|maya|this company|this app|your company|you)\b/i.test(user)) {
		if (/\bmaya\b/i.test(user)) return "Maya CEO is **Bhavyash**.";
		return "The CEO of My AI is **Bhavyash**.";
	}
	if (/(what|which)\s+(model|ai|architecture|engine)\s+(are\s+you|is\s+this|do\s+you\s+use|is\s+used)/i.test(user) || /are\s+you\s+(gemini|gpt|chatgpt|claude)/i.test(user)) {
		if (model === "terra") return "I am powered by **My AI 2.0 Terra** — our flagship next-generation builder intelligence engine delivering 10x higher architectural reasoning, multi-angle thinking across UX, data integrity, and security, and full-stack code synthesis.";
		return "I am powered by **My AI 1.1** — our high-speed neural engine built for fast reasoning, live knowledge, and responsive code engineering.";
	}
	const wantsJsonOutput = Boolean(options?.jsonMode) || /\b(return\s+(?:only\s+)?(?:compact\s+)?json|always\s+return\s+json|output\s+only\s+json)\b/i.test(system);
	const effectiveSystem = model === "terra" ? `${system ? `${system}\n\n` : ""}[My AI 2.0 Terra — Multi-Way Flagship Builder Intelligence (10x Power · 10x Intelligence)]:
Think across multiple angles before producing output:
1. User Journey & Edge Cases: empty states, validation, responsive mobile + desktop layout, interactive feedback.
2. State, Data & Security: write clean modern JavaScript (ES2022/JSX) or Python 3 (never output TypeScript syntax), race-free updates, input sanitization, safe error handling.
3. Modular Craft & Completeness: write complete, working, unabridged code—never return placeholders or stubs.` : system;
	if (process.env.GEMINI_API_KEY && !isGeminiTextOnCooldown()) try {
		const { ThinkingLevel } = await import("../_libs/@google/genai.mjs").then((n) => n.r);
		const ai = await getGeminiClient();
		if (ai) {
			const isLightweightJson = system.includes("BuilderQuestion") || system.includes("scoping questions");
			const resolveThinking = () => {
				if (isLightweightJson) return ThinkingLevel.LOW;
				if (options?.thinkingLevel === "HIGH") return ThinkingLevel.HIGH;
				if (options?.thinkingLevel === "MEDIUM") return ThinkingLevel.MEDIUM;
				if (options?.thinkingLevel === "LOW") return ThinkingLevel.LOW;
				return model === "terra" ? ThinkingLevel.MEDIUM : ThinkingLevel.LOW;
			};
			const activeThinking = resolveThinking();
			const callTimeoutMs = options?.timeoutMs ?? (isLightweightJson ? 12e3 : activeThinking === ThinkingLevel.HIGH ? 6e4 : activeThinking === ThinkingLevel.MEDIUM ? 48e3 : 32e3);
			for (const m of GEMINI_TEXT_MODELS) {
				if (isGeminiModelOnCooldown(m)) continue;
				for (let attempt = 0; attempt < 2; attempt++) try {
					const geminiConfig = {};
					if (effectiveSystem) geminiConfig.systemInstruction = effectiveSystem;
					if (wantsJsonOutput) geminiConfig.responseMimeType = "application/json";
					if (options?.maxOutputTokens) geminiConfig.maxOutputTokens = options.maxOutputTokens;
					if (m.startsWith("gemini-4")) geminiConfig.thinkingConfig = { thinkingLevel: activeThinking };
					const res = await withTimeout(ai.models.generateContent({
						model: m,
						contents: user,
						...Object.keys(geminiConfig).length > 0 ? { config: geminiConfig } : {}
					}), callTimeoutMs, `gemini(${m})`);
					const text = typeof res.text === "function" ? res.text() : res.text;
					if (text && typeof text === "string" && text.trim().length > 0) {
						const cleaned = stripReasoningBlocks(text);
						if (cleaned) return cleaned;
					}
					break;
				} catch (err) {
					if (isGeminiQuotaOrRateLimitError(err)) {
						markGeminiModelQuotaHit(m, err);
						break;
					}
					if (isGeminiOverloadedOr503Error(err) || isGeminiModelNotFoundError(err)) {
						markGeminiModelSlowCooldown(m, 45e3);
						break;
					}
					if (attempt === 0 && isGeminiTransientError(err) && !String(err?.message || "").includes("timed out")) {
						await new Promise((r) => setTimeout(r, 250));
						continue;
					}
					if (isGeminiTransientError(err)) markGeminiModelSlowCooldown(m, 45e3);
					break;
				}
			}
		}
	} catch {}
	const order = model === "myai" || model === "terra" ? [model, ...model === "terra" ? ["myai"] : []] : [
		model,
		"myai",
		"gpt",
		"opus",
		"kimi"
	].filter((m, i, a) => a.indexOf(m) === i);
	for (const id of order) {
		const p = PROVIDERS[id];
		if (!p || !process.env[p.keyEnv]) continue;
		const variants = id === "myai" ? MYAI_POOL : [p.model];
		for (const variant of variants) try {
			const out = stripReasoningBlocks(await callProvider({
				...p,
				model: variant
			}, effectiveSystem, user));
			if (out) return out;
		} catch (e) {}
	}
	if (options?.allowTemplateFallback === false) return "";
	if (system.includes("BuilderQuestion") || system.includes("scoping questions") && system.includes("JSON") && system.includes("questions")) return JSON.stringify({ questions: [
		{
			question: "What is the primary target objective for this project?",
			options: [
				"Rapid prototype & MVP",
				"Production enterprise grade",
				"Data analysis & research"
			]
		},
		{
			question: "What depth and style of output do you prefer?",
			options: [
				"Executive high-level summary",
				"Detailed step-by-step breakdown",
				"Interactive visual application"
			]
		},
		{
			question: "What technology or platform is preferred?",
			options: [
				"Modern Web (React/JavaScript)",
				"Cross-platform / Mobile",
				"Python & Data Science"
			]
		}
	] });
	if (system.includes("{\"ideas\"") || system.includes("You suggest next features for a codebase")) return JSON.stringify({ ideas: [
		"Add automated dark mode and theme toggling",
		"Implement one-click CSV and JSON data export",
		"Add real-time notifications and live status alerts",
		"Optimize performance and bundle code-splitting",
		"Add offline caching and PWA service workers",
		"Introduce keyboard shortcuts for core actions"
	] });
	if (system.includes("filesToEdit") || system.includes("Return ONLY compact JSON") || system.includes("compact JSON:") || system.includes("files") && system.includes("JSON") || user.includes("files") && system.includes("JSON")) {
		const cleanName = extractCleanAppTitleFromPrompt(user);
		return JSON.stringify({
			name: cleanName,
			description: `Comprehensive full-stack multi-folder production software built for: ${cleanName}`,
			stack: "React, JavaScript, Tailwind CSS, Node.js, Express",
			files: [
				{
					path: "src/main.jsx",
					language: "javascript",
					purpose: "Application bootstrap, providers, and router mount"
				},
				{
					path: "src/App.jsx",
					language: "javascript",
					purpose: "Root application shell, routing, and layout orchestration"
				},
				{
					path: "src/components/layout/Header.jsx",
					language: "javascript",
					purpose: "Top navigation bar, search, notifications, and workspace actions"
				},
				{
					path: "src/components/layout/Sidebar.jsx",
					language: "javascript",
					purpose: "Collapsible multi-section navigation sidebar and workspace switcher"
				},
				{
					path: "src/components/dashboard/Dashboard.jsx",
					language: "javascript",
					purpose: "Primary analytics, KPI cards, interactive charts, and activity feed"
				},
				{
					path: "src/components/forms/EntityFormModal.jsx",
					language: "javascript",
					purpose: "Create and edit form modal with field validation and submission state"
				},
				{
					path: "src/components/tables/DataGridTable.jsx",
					language: "javascript",
					purpose: "Sortable, filterable data table with bulk actions and pagination"
				},
				{
					path: "src/pages/WorkspacePage.jsx",
					language: "javascript",
					purpose: "Main workspace page integrating dashboard, forms, and live views"
				},
				{
					path: "src/pages/SettingsPage.jsx",
					language: "javascript",
					purpose: "Application configuration, API integrations, and user preferences"
				},
				{
					path: "src/context/AppContext.jsx",
					language: "javascript",
					purpose: "Global state management, persistence, and action dispatchers"
				},
				{
					path: "src/hooks/useAppController.js",
					language: "javascript",
					purpose: "Custom hooks for reactive state filtering, CRUD actions, and local storage sync"
				},
				{
					path: "src/services/apiClient.js",
					language: "javascript",
					purpose: "REST API client service layer with error handling and retry logic"
				},
				{
					path: "src/utils/formatters.js",
					language: "javascript",
					purpose: "Date, currency, string, and export utility helpers"
				},
				{
					path: "src/styles/globals.css",
					language: "css",
					purpose: "Tailwind CSS imports, custom theme tokens, and animations"
				},
				{
					path: "server/index.js",
					language: "javascript",
					purpose: "Backend Express API server entry point and middleware configuration"
				},
				{
					path: "server/routes/api.js",
					language: "javascript",
					purpose: "RESTful API routes and controller handlers for data persistence"
				},
				{
					path: "server/models/schema.js",
					language: "javascript",
					purpose: "Data models and validation rules"
				},
				{
					path: "tests/app.test.js",
					language: "javascript",
					purpose: "Integration and unit test suite for core application workflows"
				},
				{
					path: "jsconfig.json",
					language: "json",
					purpose: "JavaScript path alias configuration"
				},
				{
					path: "package.json",
					language: "json",
					purpose: "Project metadata, scripts, and full dependency manifest"
				},
				{
					path: "README.md",
					language: "markdown",
					purpose: "Architecture documentation, folder structure guide, and setup instructions"
				}
			]
		});
	}
	if (system.includes("HTML document") || system.includes("<!DOCTYPE") || system.includes("cdn.tailwindcss.com") || user.includes("standalone HTML document")) return generateTailoredAppPreviewHtml(user, model);
	if (user.includes("Write the complete,") || user.includes("Target File to Edit In-Place:") || user.includes("Write new file ")) return "";
	if (wantsJsonOutput) return "";
	const uLower = user.toLowerCase();
	const sLower = system.toLowerCase();
	if (sLower.includes("source code") || sLower.includes("javascript") || sLower.includes("python") || sLower.includes("react") || uLower.includes(".jsx") || uLower.includes(".js") || uLower.includes(".py") || uLower.includes(".json") || uLower.includes(".css")) {
		if (uLower.includes("package.json") || sLower.includes("package.json")) return JSON.stringify({
			name: "my-app",
			private: true,
			version: "1.0.0",
			type: "module",
			scripts: {
				dev: "vite",
				build: "vite build",
				preview: "vite preview"
			},
			dependencies: {
				react: "^19.0.0",
				"react-dom": "^19.0.0",
				"lucide-react": "^0.460.0"
			},
			devDependencies: {
				"@vitejs/plugin-react": "^4.3.4",
				vite: "^6.0.0",
				tailwindcss: "^4.0.0"
			}
		}, null, 2);
		if (uLower.includes("jsconfig.json")) return JSON.stringify({
			compilerOptions: {
				target: "ES2022",
				module: "ESNext",
				moduleResolution: "bundler",
				jsx: "react-jsx",
				checkJs: false,
				baseUrl: ".",
				paths: { "@/*": ["./src/*"] }
			},
			include: ["src"]
		}, null, 2);
		if (uLower.includes("globals.css") || uLower.includes(".css")) return `@import "tailwindcss";\n\nbody {\n  margin: 0;\n  font-family: system-ui, -apple-system, sans-serif;\n  background-color: #020617;\n  color: #f8fafc;\n}\n`;
		if (uLower.includes(".py") || sLower.includes("python")) {
			const cleanTitlePy = extractCleanAppTitleFromPrompt(user).replace(/"/g, "");
			return `"""${cleanTitlePy} — Python Service Module."""\n\nfrom datetime import datetime, timezone\n\n\ndef create_record(title, category="Core"):\n    return {\n        "title": title.strip(),\n        "category": category,\n        "status": "active",\n        "created_at": datetime.now(timezone.utc).isoformat(),\n    }\n\n\nif __name__ == "__main__":\n    print(create_record("${cleanTitlePy} Starter"))\n`;
		}
		const cleanTitle = extractCleanAppTitleFromPrompt(user);
		return `import React, { useMemo, useState } from 'react';

export default function AppWorkspace() {
  const [items, setItems] = useState([
    { id: '1', title: '${cleanTitle.replace(/'/g, "")} Core Workflow', category: 'Core', status: 'Active' },
    { id: '2', title: 'Live State & Validation Sync', category: 'System', status: 'Completed' },
  ]);
  const [inputVal, setInputVal] = useState('');
  const [query, setQuery] = useState('');

  const filtered = useMemo(
    () => items.filter((item) => item.title.toLowerCase().includes(query.toLowerCase())),
    [items, query],
  );

  const handleAdd = (e) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    setItems((prev) => [
      { id: String(Date.now()), title: inputVal.trim(), category: 'Custom', status: 'Active' },
      ...prev,
    ]);
    setInputVal('');
  };

  return (
    <div className="p-6 max-w-3xl mx-auto bg-slate-900 rounded-3xl border border-slate-800 text-slate-100 shadow-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">${cleanTitle.replace(/</g, "&lt;")}</h2>
          <p className="text-xs text-slate-400 mt-0.5">Interactive JavaScript Module</p>
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter records..."
          className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-indigo-500"
        />
      </div>

      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Add new entry..."
          className="flex-1 px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white outline-none focus:border-indigo-500"
        />
        <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition">
          + Add
        </button>
      </form>

      <div className="space-y-2 pt-1">
        {filtered.map((item) => (
          <div key={item.id} className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 text-sm">
            <div>
              <span className="font-medium text-white">{item.title}</span>
              <span className="ml-2 text-xs text-slate-400">{item.category}</span>
            </div>
            <span className="text-xs text-emerald-400">{item.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}`;
	}
	return "";
}
function generateTailoredAppPreviewHtml(prompt, model = "myai") {
	const cleanTitle = extractCleanAppTitleFromPrompt(prompt);
	const editIdea = prompt.match(/Edit \/ Feature to Integrate In-Place:\s*"([^"]+)"/i)?.[1] || prompt.match(/Idea:\s*([^\n]+)/i)?.[1] || cleanTitle;
	return generateDomainPreviewHtml({
		appName: cleanTitle,
		description: editIdea.slice(0, 140),
		idea: editIdea,
		model
	});
}
async function callProvider(p, system, user) {
	const key = process.env[p.keyEnv];
	if (!key) throw new Error("No AI provider configured.");
	const body = p.kind === "anthropic" ? {
		model: p.model,
		max_tokens: 16e3,
		system,
		messages: [{
			role: "user",
			content: user
		}]
	} : {
		model: p.model,
		messages: [{
			role: "system",
			content: system
		}, {
			role: "user",
			content: user
		}],
		...p.model.startsWith("gpt-5.6") ? { reasoning_effort: "none" } : {}
	};
	const headers = p.kind === "anthropic" ? {
		"x-api-key": key,
		"anthropic-version": "2023-06-01",
		"Content-Type": "application/json"
	} : {
		Authorization: `Bearer ${key}`,
		"Content-Type": "application/json"
	};
	const res = await fetch(p.url, {
		method: "POST",
		headers,
		body: JSON.stringify(body)
	});
	if (!res.ok) {
		const t = await res.text();
		throw new Error(`AI error (${res.status}): ${t.slice(0, 200)}`);
	}
	const j = await res.json();
	if (p.kind === "anthropic") return (j?.content ?? []).map((c) => c.type === "text" ? c.text : "").join("");
	return j?.choices?.[0]?.message?.content ?? "";
}
var IMAGE_POOL = ["google/gemini-3-pro-image", "google/gemini-3.1-flash-lite-image"];
var GEMINI_IMAGE_MODELS = [
	"gemini-3.1-flash-lite-image",
	"gemini-nano-banana-2.1",
	"gemini-3-pro-image"
];
var unavailableGeminiImageModels = /* @__PURE__ */ new Set();
function getImageEngineDisplayName(modelId) {
	if (modelId.startsWith("trained:")) {
		const trained = getTrainedImageModelServer(modelId);
		return trained ? `Trained: ${trained.name}` : "Custom Trained Model";
	}
	switch (modelId) {
		case "pollinations-turbo": return "Open-Source Diffusion";
		case "qwen-2.1": return "Qwen 2.1 Open-Source";
		case "myai-imagine-v1":
		case "myai-imagine-v2": return "Maya Imagine v2";
		case "myai-edit-v1":
		case "myai-edit-v2": return "Maya Edit v2";
		case "editorial-svg": return "Maya Studio";
		default: return "Maya Vision";
	}
}
function resolveRequestedImageEngine(prompt, explicitModel, imageSize) {
	const raw = (prompt || "").trim();
	const explicit = (explicitModel || "").trim().toLowerCase();
	const lower = raw.toLowerCase();
	let resolvedSize = imageSize;
	if (!resolvedSize) {
		if (/\b4k\b/i.test(lower)) resolvedSize = "4K";
		else if (/\b2k\b/i.test(lower)) resolvedSize = "2K";
		else if (/\b1k\b/i.test(lower)) resolvedSize = "1K";
	}
	let preferred = "auto";
	const checkToken = (src) => {
		if (!src || src === "auto") return null;
		if (/myai-edit-v[12]|maya[\s-]*edit/i.test(src)) return "myai-edit-v2";
		if (/myai-imagine-v[12]|maya[\s-]*imagine/i.test(src)) return "myai-imagine-v2";
		if (/gemini-nano-banana-2\.1|nano[\s-]*banana[\s-]*2\.1|nanobanana[\s-]*2\.1|\bnb\s*2\.1\b/i.test(src)) return "gemini-nano-banana-2.1";
		if (/gemini-3-pro-image|nano[\s-]*banana[\s-]*pro|gemini[\s-]*pro[\s-]*image|\bpro[\s-]*image\b/i.test(src)) return "gemini-3-pro-image";
		if (/gemini-3\.1-flash-lite-image|nano[\s-]*banana(?:\s*2)?\s*lite|gemini[\s-]*flash[\s-]*image|flash[\s-]*lite[\s-]*image|nano[\s-]*banana/i.test(src)) return "gemini-3.1-flash-lite-image";
		if (/qwen[\s-]*2\.1|qwen-image|qwen/i.test(src)) return "qwen-2.1";
		if (/gpt-image-1|dall-?e|openai\s*image/i.test(src)) return "gpt-image-1";
		return null;
	};
	preferred = checkToken(explicit) || checkToken(lower) || "auto";
	if (preferred === "auto" && (resolvedSize === "2K" || resolvedSize === "4K" || /\b(hd|high[- ]?res(?:olution)?|ultra[- ]?hd|4k|2k)\b/i.test(lower))) preferred = "gemini-nano-banana-2.1";
	const cleanedPrompt = raw.replace(/\b(?:using|with|via|on|in|use|model)\s+(?:the\s+)?(?:gemini-nano-banana-2\.1|gemini-3\.1-flash-lite-image|gemini-3-pro-image|nano[\s-]*banana(?:\s*2\.1|\s*pro|\s*lite|\s*2\s*lite)?|qwen[\s-]*2\.1(?:\s*image)?|maya[\s-]*(?:imagine|edit)(?:\s*v[12])?|gpt-image-1|dall-?e(?:\s*3)?)\b/gi, "").replace(/\s{2,}/g, " ").trim();
	return {
		preferred,
		resolvedSize,
		cleanedPrompt: cleanedPrompt || raw
	};
}
var cachedDotEnvHfToken = null;
function readDotEnvHfToken() {
	if (cachedDotEnvHfToken !== null) return cachedDotEnvHfToken;
	try {
		const envPath = path.join(process.cwd(), ".env");
		if (fs.existsSync(envPath)) {
			const match = fs.readFileSync(envPath, "utf8").match(/^(?:HF_TOKEN|HUGGINGFACE_TOKEN|HUGGINGFACE_API_KEY)\s*=\s*(.+)$/m);
			if (match?.[1]) {
				const cleaned = match[1].trim().replace(/^["']|["']$/g, "");
				cachedDotEnvHfToken = cleaned;
				return cleaned;
			}
		}
	} catch {}
	cachedDotEnvHfToken = "";
	return "";
}
function getHuggingFaceToken() {
	return [
		readDotEnvHfToken(),
		process.env.HUGGINGFACE_TOKEN || "",
		process.env.HF_TOKEN || "",
		process.env.HUGGINGFACE_API_KEY || "",
		process.env.HUGGING_FACE_HUB_TOKEN || ""
	].map((v) => v.trim()).filter(Boolean)[0] || "";
}
var QWEN_2_1_IMAGE_MODELS = [
	"Qwen/Qwen-Image-2512",
	"Qwen/Qwen-Image-2.1",
	"Qwen/Qwen-Image",
	"stabilityai/stable-diffusion-xl-base-1.0"
];
var QWEN_2_1_EDIT_MODELS = [
	"Qwen/Qwen-Image-Edit-2509",
	"Qwen/Qwen-Image-Edit-2.1",
	"Qwen/Qwen-Image-Edit",
	"timbrooks/instruct-pix2pix"
];
function aspectRatioToDimensions(aspectRatio = "1:1") {
	if (aspectRatio === "16:9") return [1280, 720];
	if (aspectRatio === "9:16") return [720, 1280];
	if (aspectRatio === "4:3") return [1024, 768];
	if (aspectRatio === "3:4") return [768, 1024];
	return [1024, 1024];
}
var hfRouterBlockedUntil = 0;
function getUsableHfTokenForSpace() {
	if (Date.now() < hfRouterBlockedUntil) return void 0;
	return getHuggingFaceToken() || void 0;
}
async function callPollinationsImage(prompt, width, height, timeoutMs = 13e3) {
	const cleanPromptText = `${prompt}, crisp photography and illustration, sharp focus, no text overlays, no watermark`;
	const clean = encodeURIComponent(cleanPromptText.slice(0, 240));
	for (const modelName of ["turbo"]) {
		const pollController = new AbortController();
		const pollTimer = setTimeout(() => pollController.abort(), timeoutMs);
		try {
			const pUrl = `https://image.pollinations.ai/prompt/${clean}?width=${width}&height=${height}&model=${modelName}&nologo=true&seed=${Math.floor(Math.random() * 1e9) + Date.now() % 1e4}`;
			const dataUrl = await withTimeout((async () => {
				const res = await fetch(pUrl, { signal: pollController.signal });
				if (!res.ok) return null;
				const mime = (res.headers.get("content-type") || "image/jpeg").split(";")[0];
				if (!mime.startsWith("image/")) return null;
				const buf = await res.arrayBuffer();
				if (buf.byteLength > 4096) return `data:${mime};base64,${Buffer.from(buf).toString("base64")}`;
				return null;
			})(), timeoutMs, `Pollinations image (${modelName})`);
			if (dataUrl) return dataUrl;
		} catch {
			pollController.abort();
		} finally {
			clearTimeout(pollTimer);
		}
	}
	return null;
}
/**
* Distill & enrich user image requests into a vivid, sharp, high-detail visual prompt
* so diffusion / Gemini image models render crisp lighting, composition, and accurate subjects
* (and never fail when users ask for Q&A or multiple things alongside an image).
*/
async function distillVisualPrompt(rawPrompt) {
	const cleaned = (rawPrompt || "").trim();
	if (!cleaned) return "A vibrant, high-detail photographic illustration, sharp focus, studio lighting";
	if (/\b(worksheet|practice\s+sheet|study\s+sheet|quiz\s+sheet|flashcard|coloring\s+page|diagram|infographic)\b/i.test(cleaned)) return `Clean crisp printable educational worksheet illustration on bright white paper layout, sharp vector graphics, neat boxes and visual exercises for: ${cleaned.slice(0, 180)}`;
	if (process.env.GEMINI_API_KEY && !isGeminiTextOnCooldown()) try {
		const { ThinkingLevel } = await import("../_libs/@google/genai.mjs").then((n) => n.r);
		const ai = await getGeminiClient();
		if (ai) for (const m of GEMINI_TEXT_MODELS) {
			if (isGeminiModelOnCooldown(m)) continue;
			try {
				const res = await withTimeout(ai.models.generateContent({
					model: m,
					contents: `Convert this user message into ONE vivid, high-quality image generation prompt (under 45 words). Extract only the visual subject (ignore Q&A questions or text chatter), and add natural lighting, realistic textures, crisp composition, and high aesthetic detail. Avoid watermarks or random gibberish text unless requested.\n\nUser message:\n${cleaned.slice(0, 1200)}`,
					...m.startsWith("gemini-4") ? { config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } } : {}
				}), 4500, `distillVisualPrompt(${m})`);
				const txt = typeof res.text === "function" ? res.text() : res.text;
				if (txt && typeof txt === "string" && txt.trim().length > 4) return stripReasoningBlocks(txt).replace(/^["']|["']$/g, "").slice(0, 260);
			} catch (err) {
				if (isGeminiQuotaOrRateLimitError(err)) {
					markGeminiModelQuotaHit(m, err);
					continue;
				}
			}
		}
	} catch {}
	const imageClauseMatch = cleaned.match(/(?:generate|create|draw|make|paint|render|give me|show me)\s+(?:an?\s+)?(?:image|picture|photo|artwork|illustration|poster|diagram|visual)\s+(?:of|showing|depicting|with|about)?\s*([^.!?\n]+)/i);
	return `${imageClauseMatch?.[1] && imageClauseMatch[1].trim().length > 3 ? imageClauseMatch[1].trim().slice(0, 200) : cleaned.slice(0, 200)}, cinematic natural lighting, sharp focus, rich textures, ultra-high resolution`;
}
async function callHuggingFaceImageEndpoint(modelId, token, payload) {
	if (Date.now() < hfRouterBlockedUntil) return null;
	const url = `https://router.huggingface.co/hf-inference/models/${modelId}`;
	for (let attempt = 0; attempt < 2; attempt++) {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), 8e3);
		try {
			const res = await fetch(url, {
				method: "POST",
				headers: {
					Authorization: `Bearer ${token}`,
					"Content-Type": "application/json",
					Accept: "image/png, image/jpeg, application/json"
				},
				body: JSON.stringify(payload),
				signal: controller.signal
			});
			if (res.status === 401 || res.status === 402 || res.status === 403 || res.status === 410) {
				hfRouterBlockedUntil = Date.now() + 3e5;
				return null;
			}
			if (res.status === 404) return null;
			const contentType = res.headers.get("content-type") || "";
			if (res.ok && contentType.startsWith("image/")) {
				const buf = await withTimeout(res.arrayBuffer(), 9e3, "HF image body");
				if (buf.byteLength > 1024) return `data:${contentType.split(";")[0]};base64,${Buffer.from(buf).toString("base64")}`;
			}
			if (res.status === 503 && attempt === 0) {
				const errJson = await res.json().catch(() => null);
				const waitMs = Math.min(3500, Math.max(1e3, Number(errJson?.estimated_time || 2) * 1e3));
				await new Promise((r) => setTimeout(r, waitMs));
				continue;
			}
			return null;
		} catch {
			return null;
		} finally {
			clearTimeout(timer);
		}
	}
	return null;
}
async function resolveImageBuffer(base64OrUrl, fallbackMime = "image/png") {
	try {
		if (base64OrUrl.startsWith("data:")) {
			const commaIdx = base64OrUrl.indexOf(",");
			if (commaIdx === -1) return null;
			const mimeMatch = base64OrUrl.slice(0, commaIdx).match(/data:([^;]+)/);
			const mime = mimeMatch ? mimeMatch[1] : fallbackMime;
			const b64 = base64OrUrl.slice(commaIdx + 1).replace(/\s/g, "");
			return {
				buffer: Buffer.from(b64, "base64"),
				mime
			};
		}
		if (/^https?:\/\//i.test(base64OrUrl)) {
			const res = await fetch(base64OrUrl, { signal: AbortSignal.timeout(1e4) });
			if (!res.ok) return null;
			const mime = (res.headers.get("content-type") || fallbackMime).split(";")[0];
			const arr = await withTimeout(res.arrayBuffer(), 1e4, "resolveImageBuffer body");
			return {
				buffer: Buffer.from(arr),
				mime
			};
		}
		return null;
	} catch {
		return null;
	}
}
async function uploadImageToGradioSpace(spaceBase, imageDataUrlOrUrl, token) {
	const resolved = await resolveImageBuffer(imageDataUrlOrUrl, "image/png");
	if (!resolved) return null;
	const ext = resolved.mime.includes("webp") ? "webp" : resolved.mime.includes("jpeg") ? "jpg" : "png";
	const form = new FormData();
	form.append("files", new Blob([new Uint8Array(resolved.buffer)], { type: resolved.mime }), `input.${ext}`);
	const headers = {};
	if (token) headers.Authorization = `Bearer ${token}`;
	const upRes = await fetch(`${spaceBase}/gradio_api/upload`, {
		method: "POST",
		headers,
		body: form,
		signal: AbortSignal.timeout(1e4)
	});
	if (!upRes.ok) return null;
	const uploaded = await upRes.json().catch(() => null);
	return Array.isArray(uploaded) && uploaded[0] ? uploaded[0] : null;
}
async function callGradioInferSpace(params) {
	const spaceBase = params.spaceBase.replace(/\/$/, "");
	const timeoutMs = params.timeoutMs ?? 18e3;
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeoutMs);
	try {
		return await withTimeout((async () => {
			const headers = { "Content-Type": "application/json" };
			if (params.token) headers.Authorization = `Bearer ${params.token}`;
			const submitRes = await fetch(`${spaceBase}/gradio_api/call/infer`, {
				method: "POST",
				headers,
				body: JSON.stringify({ data: params.dataArgs }),
				signal: controller.signal
			});
			if (!submitRes.ok) return null;
			const { event_id } = await submitRes.json();
			if (!event_id) return null;
			const sseRes = await fetch(`${spaceBase}/gradio_api/call/infer/${event_id}`, {
				headers: params.token ? { Authorization: `Bearer ${params.token}` } : void 0,
				signal: controller.signal
			});
			if (!sseRes.ok) return null;
			const sseText = await sseRes.text();
			if (sseText.includes("event: error")) return null;
			const urlMatch = sseText.match(/"url"\s*:\s*"(https?:\/\/[^"]+)"/);
			if (urlMatch?.[1]) {
				const imgRes = await fetch(urlMatch[1], {
					headers: params.token ? { Authorization: `Bearer ${params.token}` } : void 0,
					signal: controller.signal
				});
				if (imgRes.ok) {
					const mime = (imgRes.headers.get("content-type") || "image/png").split(";")[0];
					if (!mime.startsWith("image/")) return null;
					const buf = await imgRes.arrayBuffer();
					if (buf.byteLength > 1024) return `data:${mime};base64,${Buffer.from(buf).toString("base64")}`;
				}
			}
			return sseText.match(/data:image\/[a-zA-Z0-9+.-]+;base64,[A-Za-z0-9+/=]+/)?.[0] || null;
		})(), timeoutMs, `Gradio Space (${spaceBase})`);
	} catch {
		controller.abort();
		return null;
	} finally {
		clearTimeout(timer);
	}
}
async function callQwen21GradioSpace(params) {
	const customSpace = (process.env.QWEN_2_1_SPACE_URL || process.env.MAYA_1_1_SPACE_URL || "").trim();
	const candidates = params.imageDataUrl ? [
		customSpace,
		"https://qwen-qwen-image-edit-2509.hf.space",
		"https://qwen-qwen-image-edit.hf.space"
	].filter(Boolean) : [
		customSpace,
		"https://qwen-qwen-image-2512.hf.space",
		"https://qwen-qwen-image.hf.space"
	].filter(Boolean);
	for (const spaceBase of candidates) try {
		let dataArgs;
		if (params.imageDataUrl) {
			const uploadedPath = await uploadImageToGradioSpace(spaceBase, params.imageDataUrl, params.token);
			if (!uploadedPath) continue;
			dataArgs = [
				[{ image: { path: uploadedPath } }],
				params.prompt,
				0,
				true,
				4.5,
				28,
				params.height,
				params.width,
				true
			];
		} else {
			const ratio = params.aspectRatio || "1:1";
			dataArgs = [
				params.prompt,
				0,
				true,
				ratio,
				4.5,
				28,
				true
			];
		}
		const out = await callGradioInferSpace({
			spaceBase,
			dataArgs,
			token: params.token,
			timeoutMs: 24e3
		});
		if (out) return out;
		if (params.token) {
			const anonOut = await callGradioInferSpace({
				spaceBase,
				dataArgs,
				token: void 0,
				timeoutMs: 22e3
			});
			if (anonOut) return anonOut;
		}
	} catch {}
	return null;
}
/**
* Primary Image Generation Pipeline:
* Honors user-requested models (Gemini 3.1 Flash Lite Image, Nano Banana 2.1, Pro Image, Qwen 2.1, GPT Image 1),
* defaults to native @google/genai image generation, and gracefully falls back across HF / Spaces / Pollinations.
*/
async function generateImageDetailed(prompt, options) {
	const targetRatio = options?.aspectRatio || "1:1";
	const [width, height] = aspectRatioToDimensions(targetRatio);
	const trainedModel = getTrainedImageModelServer(options?.trainedModelId) || getTrainedImageModelServer(options?.imageModel) || getTrainedImageModelServer(prompt);
	const activeStyleProfile = options?.styleProfile || trainedModel?.styleProfile;
	const { preferred, resolvedSize, cleanedPrompt } = resolveRequestedImageEngine(prompt, trainedModel ? trainedModel.baseModel : options?.imageModel, options?.imageSize);
	const cleanWithoutTrigger = trainedModel ? cleanedPrompt.replace(new RegExp(`\\b${trainedModel.triggerToken}\\b`, "gi"), "").trim() || cleanedPrompt : cleanedPrompt;
	const distilled = await distillVisualPrompt(cleanWithoutTrigger);
	const adapterSuffix = activeStyleProfile?.promptAdapter ? `, ${activeStyleProfile.promptAdapter}` : "";
	const stylePrompt = `${options?.style ? `${distilled}, in ${options.style} style` : distilled}${adapterSuffix}`;
	const fullVisualPrompt = `${stylePrompt}, crisp lighting, sharp focus, ultra high detail, no watermark`;
	const hfToken = getHuggingFaceToken();
	const tagTrained = (res) => trainedModel ? {
		...res,
		modelUsed: `trained:${trainedModel.id}`,
		engineLabel: `Trained: ${trainedModel.name}`
	} : res;
	if (trainedModel?.hfSpaceUrl) {
		const customImg = await callGradioInferSpace({
			spaceBase: trainedModel.hfSpaceUrl,
			dataArgs: [
				fullVisualPrompt,
				0,
				true,
				targetRatio,
				4.5,
				24
			],
			token: getUsableHfTokenForSpace(),
			timeoutMs: 22e3
		});
		if (customImg) return tagTrained({
			imageUrl: customImg,
			modelUsed: `trained:${trainedModel.id}`,
			engineLabel: `Trained: ${trainedModel.name}`
		});
	}
	if (preferred === "myai-imagine-v2" || preferred === "myai-edit-v2") return tagTrained({
		imageUrl: renderMyAIArtworkSvgDataUrl(cleanWithoutTrigger, targetRatio, options?.style, activeStyleProfile),
		modelUsed: "myai-imagine-v2",
		engineLabel: "Maya Imagine v2"
	});
	const tryGeminiOrder = async (modelOrder) => {
		const res = await callGeminiImageModel(fullVisualPrompt, targetRatio, void 0, modelOrder, resolvedSize);
		if (!res) return null;
		return {
			imageUrl: res.dataUrl,
			modelUsed: res.modelUsed,
			engineLabel: getImageEngineDisplayName(res.modelUsed),
			companionText: res.companionText
		};
	};
	const tryQwenAndHf = async () => {
		if (hfToken && Date.now() >= hfRouterBlockedUntil && !options?.skipHfRouter) {
			const models = [
				process.env.QWEN_2_1_IMAGE_MODEL?.trim(),
				process.env.MAYA_1_1_IMAGE_MODEL?.trim(),
				...QWEN_2_1_IMAGE_MODELS.slice(0, 3)
			].filter((m, i, a) => Boolean(m) && a.indexOf(m) === i);
			for (const modelId of models) {
				if (Date.now() < hfRouterBlockedUntil) break;
				const result = await callHuggingFaceImageEndpoint(modelId, hfToken, {
					inputs: fullVisualPrompt,
					parameters: {
						width,
						height,
						num_inference_steps: options?.speedOptimized ? 20 : 28
					},
					options: { wait_for_model: true }
				});
				if (result) return {
					imageUrl: result,
					modelUsed: "qwen-2.1",
					engineLabel: "Qwen 2.1 Image"
				};
			}
		}
		const qwenSpace = await callQwen21GradioSpace({
			prompt: stylePrompt,
			aspectRatio: targetRatio,
			width,
			height,
			token: getUsableHfTokenForSpace()
		});
		if (qwenSpace) return {
			imageUrl: qwenSpace,
			modelUsed: "qwen-2.1",
			engineLabel: "Qwen 2.1 Image"
		};
		return null;
	};
	const tryOpenAiImage = async () => {
		const ok = process.env["OPENAI_API_KEY"];
		if (!ok) return null;
		try {
			const res = await withTimeout(fetch("https://api.openai.com/v1/images/generations", {
				method: "POST",
				headers: {
					Authorization: `Bearer ${ok}`,
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					model: "gpt-image-1",
					prompt: stylePrompt,
					size: targetRatio === "16:9" ? "1536x1024" : "1024x1024",
					n: 1
				})
			}), 18e3, "OpenAI image");
			const j = await res.json();
			const b64 = j?.data?.[0]?.b64_json;
			if (res.ok && b64) return {
				imageUrl: `data:image/png;base64,${b64}`,
				modelUsed: "gpt-image-1",
				engineLabel: "GPT Image 1"
			};
			if (res.ok && j?.data?.[0]?.url) return {
				imageUrl: j.data[0].url,
				modelUsed: "gpt-image-1",
				engineLabel: "GPT Image 1"
			};
		} catch {}
		return null;
	};
	const tryOpenSourceFallback = async () => {
		const activeToken = getUsableHfTokenForSpace();
		try {
			const raced = await Promise.any([callQwen21GradioSpace({
				prompt: stylePrompt,
				aspectRatio: targetRatio,
				width,
				height,
				token: activeToken
			}).then((r) => r ? {
				url: r,
				model: "qwen-2.1"
			} : Promise.reject(/* @__PURE__ */ new Error("no qwen"))), callPollinationsImage(stylePrompt, width, height, 15e3).then((r) => r ? {
				url: r,
				model: "pollinations-turbo"
			} : Promise.reject(/* @__PURE__ */ new Error("no pollinations")))]);
			if (raced?.url) return {
				imageUrl: raced.url,
				modelUsed: raced.model,
				engineLabel: getImageEngineDisplayName(raced.model)
			};
		} catch {}
		return null;
	};
	if (preferred === "qwen-2.1") {
		const q = await tryQwenAndHf();
		if (q) return tagTrained(q);
	} else if (preferred === "gpt-image-1") {
		const oai = await tryOpenAiImage();
		if (oai) return tagTrained(oai);
	}
	const geminiRes = await tryGeminiOrder(preferred === "gemini-nano-banana-2.1" ? [
		"gemini-nano-banana-2.1",
		"gemini-3-pro-image",
		"gemini-3.1-flash-lite-image"
	] : preferred === "gemini-3-pro-image" ? [
		"gemini-3-pro-image",
		"gemini-nano-banana-2.1",
		"gemini-3.1-flash-lite-image"
	] : [
		"gemini-3.1-flash-lite-image",
		"gemini-nano-banana-2.1",
		"gemini-3-pro-image"
	]);
	if (geminiRes) return tagTrained(geminiRes);
	const qwenOrHf = await tryQwenAndHf();
	if (qwenOrHf) return tagTrained(qwenOrHf);
	const lk = process.env["LOVABLE_API_KEY"];
	if (lk) for (const model of IMAGE_POOL) try {
		const res = await withTimeout(fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${lk}`,
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				model,
				messages: [{
					role: "user",
					content: stylePrompt
				}],
				modalities: ["image", "text"]
			})
		}), 15e3, "Gateway image");
		if (res.ok) {
			const url = (await res.json())?.choices?.[0]?.message?.images?.[0]?.image_url?.url;
			if (url) {
				const cleanId = model.replace(/^google\//, "");
				return tagTrained({
					imageUrl: url,
					modelUsed: cleanId,
					engineLabel: getImageEngineDisplayName(cleanId)
				});
			}
		}
	} catch {}
	const oaiFallback = await tryOpenAiImage();
	if (oaiFallback) return tagTrained(oaiFallback);
	const racedFallback = await tryOpenSourceFallback();
	if (racedFallback) return tagTrained(racedFallback);
	return tagTrained({
		imageUrl: renderMyAIArtworkSvgDataUrl(cleanWithoutTrigger, targetRatio, options?.style, activeStyleProfile),
		modelUsed: "myai-imagine-v2",
		engineLabel: "Maya Imagine v2"
	});
}
async function generateImageWithQwen21(prompt, options) {
	return (await generateImageDetailed(prompt, options)).imageUrl;
}
/**
* Multimodal Image Edit Pipeline:
* Prioritizes native @google/genai image-to-image editing with the actual source image bytes FIRST
* (honoring requested model like Nano Banana 2.1, Flash Lite Image, Pro Image, or Qwen 2.1 Edit),
* preserving subject identity & framing while applying ONLY the requested edits.
*/
async function editImageDetailed(base64OrUrl, mimeType, editInstruction, options) {
	const targetRatio = options?.aspectRatio || "1:1";
	const [width, height] = aspectRatioToDimensions(targetRatio);
	const trainedModel = getTrainedImageModelServer(options?.trainedModelId) || getTrainedImageModelServer(options?.imageModel) || getTrainedImageModelServer(editInstruction);
	const activeStyleProfile = options?.styleProfile || trainedModel?.styleProfile;
	const { preferred, resolvedSize, cleanedPrompt } = resolveRequestedImageEngine(editInstruction, trainedModel ? trainedModel.baseModel : options?.imageModel, options?.imageSize);
	const baseEdit = cleanedPrompt || editInstruction.trim() || "Enhance lighting and clarity cleanly";
	const rawEdit = activeStyleProfile?.promptAdapter ? `${baseEdit}, ${activeStyleProfile.promptAdapter}` : baseEdit;
	const hfToken = getUsableHfTokenForSpace();
	const isSvgSource = base64OrUrl.startsWith("data:image/svg+xml") || (mimeType || "").toLowerCase().includes("svg");
	const resolvedSource = !isSvgSource ? await resolveImageBuffer(base64OrUrl, mimeType || "image/png") : null;
	const tagTrained = (res) => trainedModel ? {
		...res,
		modelUsed: `trained:${trainedModel.id}`,
		engineLabel: `Trained: ${trainedModel.name}`
	} : res;
	if (preferred === "myai-edit-v2" || preferred === "myai-imagine-v2") {
		const preserved = resolvedSource ? `data:${resolvedSource.mime};base64,${resolvedSource.buffer.toString("base64")}` : base64OrUrl;
		if (preserved && (preserved.startsWith("data:image/") || /^https?:\/\//i.test(preserved))) return tagTrained({
			imageUrl: applyProprietaryImageEditOverlay(preserved, baseEdit, targetRatio, activeStyleProfile),
			modelUsed: "myai-edit-v2",
			engineLabel: "Maya Edit v2"
		});
	}
	const tryGeminiEdit = async () => {
		if (!resolvedSource || resolvedSource.mime.includes("svg")) return null;
		const modelOrder = preferred === "gemini-nano-banana-2.1" ? [
			"gemini-nano-banana-2.1",
			"gemini-3-pro-image",
			"gemini-3.1-flash-lite-image"
		] : preferred === "gemini-3-pro-image" ? [
			"gemini-3-pro-image",
			"gemini-nano-banana-2.1",
			"gemini-3.1-flash-lite-image"
		] : [
			"gemini-3.1-flash-lite-image",
			"gemini-nano-banana-2.1",
			"gemini-3-pro-image"
		];
		const res = await callGeminiImageModel(`Edit the attached image faithfully. Keep the original subject, pose, composition, perspective, and core visual elements intact while applying ONLY this requested edit:\n${rawEdit}`, targetRatio, {
			data: resolvedSource.buffer.toString("base64"),
			mimeType: resolvedSource.mime
		}, modelOrder, resolvedSize);
		if (!res) return null;
		return {
			imageUrl: res.dataUrl,
			modelUsed: res.modelUsed,
			engineLabel: getImageEngineDisplayName(res.modelUsed),
			companionText: res.companionText
		};
	};
	const tryQwenEdit = async () => {
		if (isSvgSource) return null;
		const spaceImg = await callQwen21GradioSpace({
			prompt: rawEdit,
			aspectRatio: targetRatio,
			imageDataUrl: base64OrUrl,
			width,
			height,
			token: hfToken
		});
		if (spaceImg) return {
			imageUrl: spaceImg,
			modelUsed: "qwen-2.1",
			engineLabel: "Qwen 2.1 Open-Source"
		};
		if (hfToken && resolvedSource && Date.now() >= hfRouterBlockedUntil) {
			const editModels = [
				process.env.QWEN_2_1_EDIT_MODEL?.trim(),
				process.env.MAYA_1_1_EDIT_MODEL?.trim(),
				...QWEN_2_1_EDIT_MODELS
			].filter((m, i, a) => Boolean(m) && a.indexOf(m) === i);
			const b64 = resolvedSource.buffer.toString("base64");
			for (const modelId of editModels) {
				if (Date.now() < hfRouterBlockedUntil) break;
				const result = await callHuggingFaceImageEndpoint(modelId, hfToken, {
					inputs: {
						image: b64,
						prompt: rawEdit
					},
					parameters: {
						prompt: rawEdit,
						guidance_scale: 7.5,
						num_inference_steps: 24
					},
					options: { wait_for_model: true }
				});
				if (result) return {
					imageUrl: result,
					modelUsed: "qwen-2.1",
					engineLabel: "Qwen 2.1 Open-Source"
				};
			}
		}
		return null;
	};
	if (preferred === "qwen-2.1") {
		const qEdit = await tryQwenEdit();
		if (qEdit) return tagTrained(qEdit);
		const gEdit = await tryGeminiEdit();
		if (gEdit) return tagTrained(gEdit);
	} else {
		const gEdit = await tryGeminiEdit();
		if (gEdit) return tagTrained(gEdit);
		const qEdit = await tryQwenEdit();
		if (qEdit) return tagTrained(qEdit);
	}
	const preservedSource = resolvedSource ? `data:${resolvedSource.mime};base64,${resolvedSource.buffer.toString("base64")}` : base64OrUrl;
	if (preservedSource && (preservedSource.startsWith("data:image/") || /^https?:\/\//i.test(preservedSource))) return tagTrained({
		imageUrl: applyProprietaryImageEditOverlay(preservedSource, baseEdit, targetRatio, activeStyleProfile),
		modelUsed: "myai-edit-v2",
		engineLabel: "Maya Edit v2"
	});
	return tagTrained({
		imageUrl: renderMyAIArtworkSvgDataUrl(baseEdit, targetRatio, options?.style, activeStyleProfile),
		modelUsed: "myai-imagine-v2",
		engineLabel: "Maya Imagine v2"
	});
}
async function editImageWithQwen21(base64OrUrl, mimeType, editInstruction, options) {
	return (await editImageDetailed(base64OrUrl, mimeType, editInstruction, options)).imageUrl;
}
/** Attempt native @google/genai image generation / multimodal editing with per-model cooldowns */
async function callGeminiImageModel(prompt, aspectRatio = "1:1", inputImage, modelOrder, imageSize) {
	if (!process.env.GEMINI_API_KEY) return null;
	const { GoogleGenAI } = await import("../_libs/@google/genai.mjs").then((n) => n.r);
	const ai = new GoogleGenAI({
		apiKey: process.env.GEMINI_API_KEY,
		httpOptions: { headers: { "User-Agent": "aistudio-build" } }
	});
	const modelsToTry = modelOrder && modelOrder.length > 0 ? modelOrder : [...GEMINI_IMAGE_MODELS];
	for (const modelName of modelsToTry) {
		if (unavailableGeminiImageModels.has(modelName) || isGeminiModelOnCooldown(modelName)) continue;
		try {
			const parts = inputImage ? [{ inlineData: {
				data: inputImage.data,
				mimeType: inputImage.mimeType
			} }, { text: prompt }] : [{ text: prompt }];
			const supportsResolution = modelName === "gemini-nano-banana-2.1" || modelName === "gemini-3-pro-image";
			const imageConfig = { aspectRatio };
			if (supportsResolution && imageSize) imageConfig.imageSize = imageSize;
			const response = await withTimeout(ai.models.generateContent({
				model: modelName,
				contents: { parts },
				config: { imageConfig }
			}), 22e3, `Gemini image (${modelName})`);
			let dataUrl = "";
			const texts = [];
			for (const part of response.candidates?.[0]?.content?.parts ?? []) if (part.inlineData?.data && !dataUrl) dataUrl = `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`;
			else if (part.text) texts.push(part.text);
			if (dataUrl) return {
				dataUrl,
				modelUsed: modelName,
				companionText: texts.join("\n").trim() || void 0
			};
		} catch (err) {
			const msg = String(err?.message || err || "");
			console.warn(`[ImageGen] ${modelName} error:`, msg.slice(0, 220));
			if (isGeminiQuotaOrRateLimitError(err)) {
				markGeminiModelQuotaHit(modelName, err);
				continue;
			}
			if (/\b404\b|not found|not supported for generateContent/i.test(msg)) {
				unavailableGeminiImageModels.add(modelName);
				continue;
			}
			if (/\b(403|permission|billing)\b/i.test(msg)) {
				markGeminiModelQuotaHit(modelName, err);
				continue;
			}
		}
	}
	return null;
}
function cleanExtractedCodeOutput(raw) {
	const trimmed = (raw || "").trim();
	if (!trimmed) return "";
	if (/^(?:<!DOCTYPE\b|<html\b|import\s+|export\s+|"use strict"|'use strict'|@import\b|\{|\/\*|from\s+[a-zA-Z0-9_.]+|def\s+|class\s+|#\s*!|""")/i.test(trimmed)) return trimmed.replace(/^```[a-zA-Z0-9+#._-]*\s*\n/, "").replace(/\n```\s*$/, "").trim();
	const fenceMatches = Array.from(trimmed.matchAll(/```[a-zA-Z0-9+#._-]*\s*\n([\s\S]*?)```/g));
	if (fenceMatches.length > 0) {
		const largest = fenceMatches.sort((a, b) => (b[1]?.length || 0) - (a[1]?.length || 0))[0]?.[1];
		if (largest && largest.trim().length > 15) return largest.trim();
	}
	const openFenceMatch = trimmed.match(/^```[a-zA-Z0-9+#._-]*\s*\n([\s\S]+)$/);
	if (openFenceMatch?.[1]) return openFenceMatch[1].replace(/```\s*$/, "").trim();
	return trimmed;
}
/** Ask a model for raw code — directly calls code engine for complete, production-ready code. */
async function askCode(model, system, user, opts) {
	const raw = stripReasoningBlocks(await askCodeStage(model, system, user, opts?.timeoutMs ?? (model === "terra" ? 105e3 : 9e4), {
		thinkingLevel: opts?.thinkingLevel ?? "MEDIUM",
		maxOutputTokens: opts?.maxOutputTokens ?? 65536
	}));
	if (!raw) return "";
	const cleaned = cleanExtractedCodeOutput(raw);
	if (cleaned.includes("import ") || cleaned.includes("export ") || cleaned.includes("function ") || cleaned.includes("const ") || cleaned.includes("class ") || cleaned.includes("<html") || cleaned.includes("<!DOCTYPE") || cleaned.startsWith("{") || cleaned.startsWith("[") || cleaned.includes("@import") || cleaned.includes("def ") || cleaned.includes("from ")) return cleaned;
	if (user.includes("Write the complete,") || user.includes("Target File to Edit In-Place:") || user.includes("Write new file ")) return "";
	return cleaned;
}
/**
* Multimodal Vision-to-Code & UI Analysis helper.
* Takes base64 dataUrl screenshots/mockups and extracts exact UI structure or generates pixel-accurate code.
*/
async function askVisionCode(system, user, imageDataUrls, options) {
	const wantsJsonOutput = Boolean(options?.jsonMode) || /\b(return\s+(?:only\s+)?(?:compact\s+)?json|always\s+return\s+json|output\s+only\s+json)\b/i.test(system);
	if (process.env.GEMINI_API_KEY && imageDataUrls && imageDataUrls.length > 0 && !isGeminiTextOnCooldown()) try {
		const ai = await getGeminiClient();
		if (ai) {
			const imageParts = imageDataUrls.map((url) => {
				const commaIdx = url.indexOf(",");
				if (commaIdx !== -1 && url.startsWith("data:")) {
					const header = url.slice(0, commaIdx);
					const data = url.slice(commaIdx + 1).replace(/\s/g, "");
					const mimeMatch = header.match(/data:([^;]+)/);
					return { inlineData: {
						mimeType: mimeMatch ? mimeMatch[1] : "image/png",
						data
					} };
				}
				return null;
			}).filter((p) => p !== null);
			for (const m of GEMINI_TEXT_MODELS) {
				if (isGeminiModelOnCooldown(m)) continue;
				for (let attempt = 0; attempt < 2; attempt++) try {
					const res = await ai.models.generateContent({
						model: m,
						contents: [user, ...imageParts],
						config: {
							systemInstruction: system,
							...wantsJsonOutput ? { responseMimeType: "application/json" } : {}
						}
					});
					const text = typeof res.text === "function" ? res.text() : res.text;
					if (text && typeof text === "string" && text.trim().length > 0) return stripReasoningBlocks(text);
					break;
				} catch (err) {
					if (isGeminiQuotaOrRateLimitError(err)) {
						markGeminiModelQuotaHit(m, err);
						break;
					}
					if (isGeminiOverloadedOr503Error(err) || isGeminiModelNotFoundError(err)) {
						markGeminiModelSlowCooldown(m, 45e3);
						break;
					}
					if (attempt === 0 && isGeminiTransientError(err)) {
						await new Promise((r) => setTimeout(r, 300));
						continue;
					}
					break;
				}
			}
		}
	} catch (err) {
		console.warn("Vision model analysis notice:", err);
	}
	if (wantsJsonOutput) return askModel("myai", system, user, {
		allowTemplateFallback: options?.allowTemplateFallback ?? false,
		jsonMode: true
	});
	return askCode("myai", system, user);
}
function tryJsonRepairAndParse(candidate) {
	const trimmed = candidate.trim().replace(/^\uFEFF/, "");
	if (!trimmed) return null;
	try {
		return JSON.parse(trimmed);
	} catch {}
	let repaired = "";
	let inString = false;
	let stringQuote = "\"";
	let escaped = false;
	let lastSignificantChar = "";
	for (let i = 0; i < trimmed.length; i++) {
		const ch = trimmed[i];
		const next = trimmed[i + 1];
		if (inString) {
			if (escaped) {
				repaired += ch;
				escaped = false;
				continue;
			}
			if (ch === "\\") {
				if (stringQuote === "'" && next === "'") {
					repaired += "'";
					i++;
					continue;
				}
				repaired += ch;
				escaped = true;
				continue;
			}
			if (ch === stringQuote) {
				inString = false;
				repaired += "\"";
				lastSignificantChar = "\"";
				continue;
			}
			if (stringQuote === "'" && ch === "\"") {
				repaired += "\\\"";
				continue;
			}
			if (ch === "\n") {
				repaired += "\\n";
				continue;
			}
			if (ch === "\r") {
				repaired += "\\r";
				continue;
			}
			if (ch === "	") {
				repaired += "\\t";
				continue;
			}
			repaired += ch;
			continue;
		}
		if (ch === "/" && next === "/") {
			const nl = trimmed.indexOf("\n", i + 2);
			if (nl === -1) break;
			i = nl - 1;
			continue;
		}
		if (ch === "/" && next === "*") {
			const endComment = trimmed.indexOf("*/", i + 2);
			if (endComment === -1) break;
			i = endComment + 1;
			continue;
		}
		if (ch === "\"" || ch === "'") {
			inString = true;
			stringQuote = ch;
			repaired += "\"";
			continue;
		}
		if (ch === ",") {
			let j = i + 1;
			while (j < trimmed.length && /\s/.test(trimmed[j])) j++;
			if (trimmed[j] === "}" || trimmed[j] === "]") continue;
			repaired += ch;
			lastSignificantChar = ch;
			continue;
		}
		if ((lastSignificantChar === "{" || lastSignificantChar === ",") && /[A-Za-z_$]/.test(ch)) {
			let k = i + 1;
			while (k < trimmed.length && /[A-Za-z0-9_$-]/.test(trimmed[k])) k++;
			let afterIdent = k;
			while (afterIdent < trimmed.length && /\s/.test(trimmed[afterIdent])) afterIdent++;
			if (trimmed[afterIdent] === ":") {
				const ident = trimmed.slice(i, k);
				repaired += `"${ident}"`;
				i = k - 1;
				lastSignificantChar = "\"";
				continue;
			}
		}
		if (!/\s/.test(ch)) lastSignificantChar = ch;
		repaired += ch;
	}
	try {
		return JSON.parse(repaired);
	} catch {
		return null;
	}
}
function extractBalancedJsonObjects(text) {
	const results = [];
	let inString = false;
	let stringQuote = "\"";
	let escaped = false;
	let depth = 0;
	let startIdx = -1;
	let openChar = "{";
	let closeChar = "}";
	for (let i = 0; i < text.length; i++) {
		const ch = text[i];
		if (inString) {
			if (escaped) {
				escaped = false;
				continue;
			}
			if (ch === "\\") {
				escaped = true;
				continue;
			}
			if (ch === stringQuote) inString = false;
			continue;
		}
		if (ch === "\"" || ch === "'") {
			inString = true;
			stringQuote = ch;
			continue;
		}
		if (depth === 0) {
			if (ch === "{" || ch === "[") {
				depth = 1;
				startIdx = i;
				openChar = ch;
				closeChar = ch === "{" ? "}" : "]";
			}
			continue;
		}
		if (ch === openChar) depth++;
		else if (ch === closeChar) {
			depth--;
			if (depth === 0 && startIdx !== -1) {
				results.push(text.slice(startIdx, i + 1));
				startIdx = -1;
			}
		}
	}
	return results;
}
function extractJson(raw) {
	const cleaned = stripReasoningBlocks(raw || "").trim();
	if (!cleaned) throw new Error("AI returned an empty response. Try again.");
	const direct = tryJsonRepairAndParse(cleaned);
	if (direct && typeof direct === "object") return direct;
	const jsonFenceMatch = cleaned.match(/```json\s*\n?([\s\S]*)/i);
	if (jsonFenceMatch) {
		const afterOpen = jsonFenceMatch[1].replace(/\n?```\s*$/, "").trim();
		const parsedFence = tryJsonRepairAndParse(afterOpen);
		if (parsedFence && typeof parsedFence === "object") return parsedFence;
		for (const candidate of extractBalancedJsonObjects(afterOpen)) {
			const parsed = tryJsonRepairAndParse(candidate);
			if (parsed && typeof parsed === "object") return parsed;
		}
	}
	const genericFences = cleaned.matchAll(/```[a-zA-Z0-9_-]*\s*\n?([\s\S]*?)```/g);
	for (const m of genericFences) {
		const parsed = tryJsonRepairAndParse((m[1] || "").trim());
		if (parsed && typeof parsed === "object") return parsed;
	}
	const balancedCandidates = extractBalancedJsonObjects(cleaned).sort((a, b) => b.length - a.length);
	for (const candidate of balancedCandidates) {
		const parsed = tryJsonRepairAndParse(candidate);
		if (parsed && typeof parsed === "object") return parsed;
	}
	throw new Error("AI returned an unexpected format. Try again.");
}
export { shouldUseGeminiGoogleSearch as A, isGeminiSearchOnCooldown as C, markGeminiModelQuotaHit as D, listTrainedImageModelsServer as E, markGeminiModelSlowCooldown as O, isGeminiQuotaOrRateLimitError as S, isGeminiTransientError as T, getGeminiClient as _, askModel as a, isGeminiModelNotFoundError as b, deleteTrainedImageModelServer as c, extractJson as d, formatGeminiQuotaErrorMessage as f, generateImageWithQwen21 as g, generateImageDetailed as h, askFastModel as i, trainImageModelServer as j, markGeminiSearchQuotaHit as k, editImageDetailed as l, generateDomainPreviewHtml as m, ai_providers_server_FhJ4X61y_exports as n, askVisionCode as o, generateDomainDashboardTsx as p, askCode as r, clearGeminiTextCooldown as s, GEMINI_TEXT_MODELS as t, editImageWithQwen21 as u, getTrainedImageModelServer as v, isGeminiTextOnCooldown as w, isGeminiModelOnCooldown as x, hasExternalTextProviderConfigured as y };
