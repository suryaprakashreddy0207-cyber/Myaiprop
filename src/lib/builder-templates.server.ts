export type AppDomain =
  | "workflow"
  | "calculator"
  | "ecommerce"
  | "finance"
  | "kanban"
  | "chat"
  | "quiz"
  | "fitness"
  | "portfolio"
  | "workspace";

export function detectAppDomain(idea: string): AppDomain {
  const s = (idea || "").toLowerCase();
  if (/\b(node-?red|flow\s*editor|visual\s*workflow|node\s*editor|flow\s*builder|dag|wiring|mqtt|inject\s*node|debug\s*node|automation\s*flow)\b/.test(s)) {
    return "workflow";
  }
  if (/\b(calculator|calc|converter|mortgage|loan|emi|bmi|tip\s+split|scientific)\b/.test(s)) {
    return "calculator";
  }
  if (/\b(store|shop|ecommerce|e-commerce|marketplace|cart|checkout|product|catalog|restaurant|food|menu|grocery|clothing|boutique)\b/.test(s)) {
    return "ecommerce";
  }
  if (/\b(finance|expense|budget|invoice|wallet|bank|banking|crypto|stock|ledger|accounting|payroll|money|savings)\b/.test(s)) {
    return "finance";
  }
  if (/\b(kanban|todo|to-do|task|sprint|ticket|crm|pipeline|issue|project\s+manager|trello|jira|notes)\b/.test(s)) {
    return "kanban";
  }
  if (/\b(chat|chatbot|assistant|support\s+bot|messaging|messenger|ai\s+chat|prompt)\b/.test(s)) {
    return "chat";
  }
  if (/\b(quiz|flashcard|study|course|exam|edtech|learning|trivia|test\s+prep)\b/.test(s)) {
    return "quiz";
  }
  if (/\b(fitness|workout|gym|habit|health|calorie|diet|water|run|yoga|sleep)\b/.test(s)) {
    return "fitness";
  }
  if (/\b(portfolio|agency|landing|resume|cv|photographer|designer|studio|personal\s+site)\b/.test(s)) {
    return "portfolio";
  }
  return "workspace";
}

function escapeHtml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeJsString(str: string): string {
  return String(str || "")
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/"/g, '\\"')
    .replace(/\r?\n/g, " ");
}

type ThemePalette = {
  isLight: boolean;
  bodyClass: string;
  bodyStyle: string;
  cardClass: string;
  subCardClass: string;
  inputClass: string;
  textPrimary: string;
  textMuted: string;
  accentGradient: string;
  buttonGradient: string;
  borderClass: string;
};

function resolveThemePalette(ideaText: string): ThemePalette {
  const s = (ideaText || "").toLowerCase();
  const wantsDark = /\b(dark\s*mode|midnight|black|obsidian|cyberpunk|neon\s*dark|stealth)\b/.test(s);
  const wantsWarmSunset = /\b(sunset|coral|warm|amber|peach|orange|gold|food|restaurant|bakery|travel)\b/.test(s);
  const wantsOceanMint = /\b(ocean|aqua|mint|emerald|nature|eco|fitness|health|spa|wellness)\b/.test(s);
  const isLight = !wantsDark;

  if (isLight) {
    const bgStyle = wantsWarmSunset
      ? "background: radial-gradient(circle at 12% 10%, rgba(251,146,60,0.22), transparent 42%), radial-gradient(circle at 88% 15%, rgba(236,72,153,0.20), transparent 40%), radial-gradient(circle at 50% 90%, rgba(168,85,247,0.16), transparent 45%), #fffaf5;"
      : wantsOceanMint
        ? "background: radial-gradient(circle at 12% 10%, rgba(16,185,129,0.20), transparent 42%), radial-gradient(circle at 88% 15%, rgba(6,182,212,0.22), transparent 40%), radial-gradient(circle at 50% 90%, rgba(59,130,246,0.16), transparent 45%), #f4fcff;"
        : "background: radial-gradient(circle at 10% 10%, rgba(99,102,241,0.18), transparent 42%), radial-gradient(circle at 90% 12%, rgba(236,72,153,0.18), transparent 40%), radial-gradient(circle at 50% 92%, rgba(6,182,212,0.18), transparent 45%), #f8faff;";

    const accentGradient = wantsWarmSunset
      ? "from-orange-500 via-rose-500 to-fuchsia-600"
      : wantsOceanMint
        ? "from-emerald-500 via-teal-500 to-cyan-600"
        : "from-violet-600 via-fuchsia-500 to-cyan-500";

    const buttonGradient = wantsWarmSunset
      ? "bg-gradient-to-r from-orange-500 via-rose-500 to-pink-600 hover:brightness-110 text-white shadow-lg shadow-rose-500/25"
      : wantsOceanMint
        ? "bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 hover:brightness-110 text-white shadow-lg shadow-teal-500/25"
        : "bg-gradient-to-r from-indigo-600 via-fuchsia-600 to-pink-500 hover:brightness-110 text-white shadow-lg shadow-indigo-500/25";

    return {
      isLight: true,
      bodyClass: "text-slate-800 font-sans min-h-screen antialiased selection:bg-fuchsia-500 selection:text-white",
      bodyStyle: bgStyle,
      cardClass: "bg-white/85 backdrop-blur-xl border border-indigo-100/90 shadow-[0_14px_40px_-14px_rgba(79,70,229,0.18)]",
      subCardClass: "bg-gradient-to-br from-white to-indigo-50/60 border border-indigo-100",
      inputClass: "bg-white border border-indigo-200 text-slate-800 placeholder:text-slate-400 focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/20",
      textPrimary: "text-slate-900",
      textMuted: "text-slate-500",
      accentGradient,
      buttonGradient,
      borderClass: "border-indigo-100",
    };
  }

  return {
    isLight: false,
    bodyClass: "text-slate-100 font-sans min-h-screen antialiased selection:bg-fuchsia-500 selection:text-white",
    bodyStyle:
      "background: radial-gradient(circle at 12% 8%, rgba(139,92,246,0.28), transparent 40%), radial-gradient(circle at 88% 12%, rgba(236,72,153,0.24), transparent 40%), radial-gradient(circle at 50% 92%, rgba(6,182,212,0.22), transparent 45%), #070b1a;",
    cardClass: "bg-slate-900/75 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_-15px_rgba(99,102,241,0.28)]",
    subCardClass: "bg-slate-950/75 border border-white/10",
    inputClass: "bg-slate-950/90 border border-indigo-500/30 text-white placeholder:text-slate-400 focus:border-fuchsia-400 focus:ring-2 focus:ring-fuchsia-500/25",
    textPrimary: "text-white",
    textMuted: "text-slate-300",
    accentGradient: "from-cyan-400 via-violet-500 to-fuchsia-500",
    buttonGradient: "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:brightness-110 text-white shadow-lg shadow-purple-500/30",
    borderClass: "border-white/10",
  };
}

const SMOOTH_UI_HEAD_CSS = `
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

export function generateDomainPreviewHtml(params: {
  appName: string;
  description: string;
  idea: string;
  stack?: string;
  moduleCount?: number;
  model?: string;
}): string {
  const combinedText = `${params.idea} ${params.appName} ${params.description}`;
  const domain = detectAppDomain(combinedText);
  const theme = resolveThemePalette(combinedText);
  const safeName = escapeHtml(params.appName || "Custom Application");
  const safeDesc = escapeHtml((params.description || params.idea || "Interactive colorful application").slice(0, 180));
  const safeStack = escapeHtml(params.stack || "React, JavaScript, Tailwind CSS");
  const modCount = params.moduleCount || 28;
  const engineLabel = params.model === "terra" ? "MyGen 2.0 Terra" : "MyGen 1.1";

  if (domain === "workflow") {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName} — Visual Node-RED Flow Studio</title>
  <script src="https://cdn.tailwindcss.com"></script>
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
  </script>
</body>
</html>`;
  }

  if (domain === "calculator") {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName}</title>
  <script src="https://cdn.tailwindcss.com"></script>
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
  </script>
</body>
</html>`;
  }

  if (domain === "ecommerce") {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName}</title>
  <script src="https://cdn.tailwindcss.com"></script>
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
  </script>
</body>
</html>`;
  }

  if (domain === "finance") {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName}</title>
  <script src="https://cdn.tailwindcss.com"></script>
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
  </script>
</body>
</html>`;
  }

  if (domain === "kanban") {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName}</title>
  <script src="https://cdn.tailwindcss.com"></script>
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
  </script>
</body>
</html>`;
  }

  if (domain === "chat") {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName}</title>
  <script src="https://cdn.tailwindcss.com"></script>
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
  </script>
</body>
</html>`;
  }

  if (domain === "quiz") {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName}</title>
  <script src="https://cdn.tailwindcss.com"></script>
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
  </script>
</body>
</html>`;
  }

  if (domain === "fitness") {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName}</title>
  <script src="https://cdn.tailwindcss.com"></script>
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
  </script>
</body>
</html>`;
  }

  if (domain === "portfolio") {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName}</title>
  <script src="https://cdn.tailwindcss.com"></script>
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
  </script>
</body>
</html>`;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${safeName}</title>
  <script src="https://cdn.tailwindcss.com"></script>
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
  </script>
</body>
</html>`;
}

export function generateDomainDashboardTsx(cleanTitle: string, idea: string, engineNote: string): string {
  const domain = detectAppDomain(`${idea} ${cleanTitle}`);

  if (domain === "calculator") {
    return `import React, { useState } from "react";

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
  }

  if (domain === "ecommerce") {
    return `import React, { useMemo, useState } from "react";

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
  }

  if (domain === "workflow") {
    return `import React, { useState } from "react";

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
  }

  return "";
}
