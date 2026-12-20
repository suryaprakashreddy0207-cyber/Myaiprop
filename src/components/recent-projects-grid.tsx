import { useEffect, useRef, useState } from "react";
import { Database } from "lucide-react";

export interface RecentProjectCardItem {
  id: string;
  name: string;
  idea: string;
  at: number;
  lastOpenedAt?: number;
  preview_html?: string;
  targetPlatform?: "app" | "web";
  status?: string;
  mygenDb?: {
    dbId: string;
    endpoint: string;
    apiKeyPrefix: string;
    collections?: string[];
  };
}

const RECENT_PREVIEW_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const PREVIEW_VIRTUAL_WIDTH = 390;

const CARD_PALETTES = [
  { surface: "bg-[#223539]", tile: "bg-[#43d2eb] text-[#0c2228]" },
  { surface: "bg-[#232b3d]", tile: "bg-[#60a5fa] text-[#0e1b33]" },
  { surface: "bg-[#23332c]", tile: "bg-[#34d399] text-[#0b2319]" },
  { surface: "bg-[#31263d]", tile: "bg-[#a78bfa] text-[#1c102e]" },
  { surface: "bg-[#382b24]", tile: "bg-[#fb923c] text-[#28160b]" },
  { surface: "bg-[#2c2c34]", tile: "bg-[#f472b6] text-[#2a0f1f]" },
];

function hashIndex(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) | 0;
  }
  return Math.abs(h) % CARD_PALETTES.length;
}

function getInitial(name: string): string {
  const clean = (name || "A").trim();
  const match = clean.match(/[A-Za-z0-9]/);
  return (match ? match[0] : "A").toUpperCase();
}

function ScaledLivePreview({ title, html }: { title: string; html: string }) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [dims, setDims] = useState({ width: 160, height: 210 });

  useEffect(() => {
    const el = frameRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setDims({ width: rect.width, height: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = dims.width / PREVIEW_VIRTUAL_WIDTH;
  const virtualHeight = Math.max(400, Math.round(dims.height / Math.max(scale, 0.1)));

  return (
    <div
      ref={frameRef}
      className="relative h-full w-full overflow-hidden rounded-xl bg-white shadow-sm"
    >
      <iframe
        title={`${title} preview`}
        srcDoc={html}
        sandbox="allow-scripts"
        tabIndex={-1}
        loading="lazy"
        className="pointer-events-none absolute top-0 left-0 border-0 bg-white origin-top-left"
        style={{
          width: `${PREVIEW_VIRTUAL_WIDTH}px`,
          height: `${virtualHeight}px`,
          transform: `scale(${scale})`,
        }}
      />
      <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-black/5" />
    </div>
  );
}

export function RecentProjectsGrid({
  projects,
  onOpenProject,
}: {
  projects: RecentProjectCardItem[];
  onOpenProject: (projectId: string) => void;
}) {
  const [now, setNow] = useState<number>(0);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  if (!projects || projects.length === 0) return null;

  const sorted = [...projects]
    .sort((a, b) => (b.lastOpenedAt || b.at || 0) - (a.lastOpenedAt || a.at || 0))
    .slice(0, 8);

  return (
    <section className="w-full pt-2" aria-label="Your apps">
      <div className="mb-2.5 flex items-center justify-between px-1">
        <h2 className="text-xs font-medium text-neutral-400">Your apps</h2>
        <span className="text-[11px] text-neutral-500 tabular-nums">
          {projects.length} {projects.length === 1 ? "project" : "projects"}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
        {sorted.map((project) => {
          const lastTouch = project.lastOpenedAt || project.at || 0;
          const isRecentlyOpened =
            now > 0 && lastTouch > 0 && now - lastTouch <= RECENT_PREVIEW_WINDOW_MS;
          const hasPreview =
            typeof project.preview_html === "string" &&
            project.preview_html.trim().length > 60;
          const showLivePreview = isRecentlyOpened && hasPreview;
          const palette = CARD_PALETTES[hashIndex(project.id || project.name)];
          const initial = getInitial(project.name);

          return (
            <button
              key={project.id}
              type="button"
              onClick={() => onOpenProject(project.id)}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1a1a1a] text-left transition-all hover:border-white/[0.22] hover:bg-[#1f1f1f] active:scale-[0.985] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            >
              <div className="relative w-full aspect-[4/5] overflow-hidden rounded-t-2xl p-2 pb-0">
                {showLivePreview ? (
                  <ScaledLivePreview
                    title={project.name || "Untitled"}
                    html={project.preview_html || ""}
                  />
                ) : (
                  <div
                    className={`flex h-full w-full items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-[1.015] ${palette.surface}`}
                  >
                    <div
                      className={`flex size-14 items-center justify-center rounded-2xl text-2xl font-bold shadow-lg ring-1 ring-black/10 ${palette.tile}`}
                    >
                      {initial}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                <span className="truncate text-[13px] font-medium text-neutral-100">
                  {project.name || "Untitled"}
                </span>
                {project.mygenDb ? (
                  <Database
                    className="size-3.5 shrink-0 text-emerald-400/90"
                    aria-label="MyGen Database connected"
                  />
                ) : null}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
