import { useMemo, useState } from "react";
import { Check, Search, Shuffle, SlidersHorizontal, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  TEMPLATE_CADENCES,
  TEMPLATE_MOTIFS,
  TEMPLATE_PALETTES,
  TEMPLATE_TYPOGRAPHY,
  TOTAL_TEMPLATE_COUNT,
  composeTemplate,
  getTemplateById,
  searchTemplates,
  type PresentationTemplateSpec,
  type TemplateCategory,
} from "@/lib/presentation-templates";

const CATEGORIES: Array<{ id: TemplateCategory; label: string }> = [
  { id: "all", label: "All" },
  { id: "executive", label: "Executive" },
  { id: "pitch", label: "Pitch" },
  { id: "tech", label: "Tech & AI" },
  { id: "finance", label: "Finance" },
  { id: "education", label: "Education" },
  { id: "creative", label: "Creative" },
  { id: "minimal", label: "Minimal" },
];

export function TemplateMotifBackdrop({
  template,
  className,
}: {
  template: PresentationTemplateSpec;
  className?: string;
}) {
  const { palette, motif } = template;
  if (motif.id === "grid") {
    return (
      <div
        className={cn("pointer-events-none absolute inset-0", className)}
        style={{
          backgroundImage: `linear-gradient(${palette.isLight ? "rgba(15,23,42,0.06)" : "rgba(255,255,255,0.06)"} 1px, transparent 1px), linear-gradient(90deg, ${palette.isLight ? "rgba(15,23,42,0.06)" : "rgba(255,255,255,0.06)"} 1px, transparent 1px)`,
          backgroundSize: "36px 36px",
        }}
      />
    );
  }
  if (motif.id === "diagonal") {
    return (
      <div
        className={cn("pointer-events-none absolute inset-0", className)}
        style={{
          background: `linear-gradient(125deg, transparent 58%, ${palette.accent}1a 58%, ${palette.accent2}24 100%)`,
        }}
      />
    );
  }
  if (motif.id === "sidebar") {
    return (
      <div
        className={cn("pointer-events-none absolute inset-y-0 left-0 w-1.5", className)}
        style={{
          background: `linear-gradient(180deg, ${palette.accent}, ${palette.accent2})`,
        }}
      />
    );
  }
  if (motif.id === "frame") {
    return (
      <div
        className={cn("pointer-events-none absolute inset-3 rounded-xl border", className)}
        style={{ borderColor: `${palette.accent}45` }}
      />
    );
  }
  if (motif.id === "horizon") {
    return (
      <div
        className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-2/5", className)}
        style={{
          background: `linear-gradient(0deg, ${palette.accent}22 0%, transparent 100%)`,
        }}
      />
    );
  }
  if (motif.id === "spotlight") {
    return (
      <div
        className={cn("pointer-events-none absolute inset-0", className)}
        style={{
          background: `radial-gradient(circle at 50% 30%, ${palette.accent}24 0%, transparent 62%)`,
        }}
      />
    );
  }
  if (motif.id === "mesh") {
    return (
      <div
        className={cn("pointer-events-none absolute inset-0", className)}
        style={{
          background: `radial-gradient(circle at 84% 18%, ${palette.accent}28 0%, transparent 45%), radial-gradient(circle at 14% 86%, ${palette.accent2}22 0%, transparent 48%)`,
        }}
      />
    );
  }
  return null;
}

export function TemplateMiniCard({
  template,
  selected,
  onSelect,
  compact = false,
}: {
  template: PresentationTemplateSpec;
  selected: boolean;
  onSelect: () => void;
  compact?: boolean;
}) {
  const { palette, typography } = template;
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border text-left transition cursor-pointer",
        selected
          ? "border-sky-400 ring-2 ring-sky-400/35"
          : "border-white/10 hover:border-white/25",
      )}
    >
      {/* 16:9 Live Slide Miniature */}
      <div
        className={cn(
          "relative w-full overflow-hidden flex flex-col justify-between p-2.5",
          compact ? "h-16" : "aspect-video",
        )}
        style={{ background: template.bgCss, color: palette.fg }}
      >
        <TemplateMotifBackdrop template={template} />
        <div className="relative z-10 flex items-center justify-between">
          <div className="h-1 w-6 rounded-full" style={{ background: palette.accent }} />
          {selected && (
            <span
              className="flex size-4 items-center justify-center rounded-full"
              style={{ background: palette.accent, color: palette.isLight ? "#fff" : "#070e20" }}
            >
              <Check className="size-2.5 stroke-[3]" />
            </span>
          )}
        </div>
        <div className="relative z-10 space-y-1">
          <div
            className={cn("font-bold leading-none truncate", compact ? "text-[11px]" : "text-xs")}
            style={{ fontFamily: typography.headingCss, letterSpacing: typography.tracking }}
          >
            Keynote Title
          </div>
          <div className="flex gap-1">
            <div className="h-1 w-10 rounded-full opacity-55" style={{ background: palette.mutedFg }} />
            <div className="h-1 w-5 rounded-full opacity-35" style={{ background: palette.accent2 }} />
          </div>
        </div>
      </div>

      {/* Template Meta Footer */}
      <div className="flex items-center justify-between gap-2 bg-[#16181e] px-2.5 py-1.5 border-t border-white/[0.06]">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-semibold text-neutral-100">{palette.name}</p>
          {!compact && (
            <p className="truncate text-[10px] text-neutral-400">
              {typography.name} · {template.motif.name}
            </p>
          )}
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          <span className="size-2.5 rounded-full border border-white/15" style={{ background: palette.bg2 }} />
          <span className="size-2.5 rounded-full border border-white/15" style={{ background: palette.accent }} />
        </div>
      </div>
    </button>
  );
}

export function PresentationTemplatePicker({
  value,
  onChange,
  allowAuto = false,
  compact = false,
}: {
  value: string;
  onChange: (templateId: string) => void;
  allowAuto?: boolean;
  compact?: boolean;
}) {
  const [category, setCategory] = useState<TemplateCategory>("all");
  const [query, setQuery] = useState("");
  const [showMixer, setShowMixer] = useState(false);

  const activeTemplate = useMemo(
    () => (value && value !== "auto" ? getTemplateById(value) : getTemplateById(undefined)),
    [value],
  );

  const results = useMemo(
    () => searchTemplates(query, category, compact ? 12 : 16),
    [query, category, compact],
  );

  const handleRandomize = () => {
    const p = TEMPLATE_PALETTES[Math.floor(Math.random() * TEMPLATE_PALETTES.length)];
    const t = TEMPLATE_TYPOGRAPHY[Math.floor(Math.random() * TEMPLATE_TYPOGRAPHY.length)];
    const m = TEMPLATE_MOTIFS[Math.floor(Math.random() * TEMPLATE_MOTIFS.length)];
    const c = TEMPLATE_CADENCES[Math.floor(Math.random() * TEMPLATE_CADENCES.length)];
    onChange(composeTemplate(p.id, t.id, m.id, c.id).id);
  };

  return (
    <div className="space-y-3">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-white">Templates</span>
          <span className="text-[11px] font-mono text-neutral-400 tabular-nums">
            {TOTAL_TEMPLATE_COUNT.toLocaleString()} combinations
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {allowAuto && (
            <button
              type="button"
              onClick={() => onChange("auto")}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer",
                value === "auto"
                  ? "border-sky-400 bg-sky-500/15 text-sky-200"
                  : "border-white/10 bg-[#1e2028] text-neutral-300 hover:text-white",
              )}
            >
              <Sparkles className="size-3" />
              <span>Auto-Match</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowMixer((s) => !s)}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer",
              showMixer
                ? "border-white/30 bg-white/10 text-white"
                : "border-white/10 bg-[#1e2028] text-neutral-300 hover:text-white",
            )}
          >
            <SlidersHorizontal className="size-3" />
            <span>Mix</span>
          </button>
          <button
            type="button"
            onClick={handleRandomize}
            title="Shuffle random combination from 12,000 templates"
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#1e2028] px-2.5 py-1 text-[11px] font-semibold text-neutral-300 hover:text-white transition cursor-pointer"
          >
            <Shuffle className="size-3" />
            <span className="hidden sm:inline">Shuffle</span>
          </button>
        </div>
      </div>

      {/* Live Custom Combinatorial Mixer */}
      {showMixer && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 rounded-xl border border-white/10 bg-[#14161c] p-2.5">
          <label className="space-y-1">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
              Palette (25)
            </span>
            <select
              value={activeTemplate.palette.id}
              onChange={(e) =>
                onChange(
                  composeTemplate(
                    e.target.value,
                    activeTemplate.typography.id,
                    activeTemplate.motif.id,
                    activeTemplate.cadence.id,
                  ).id,
                )
              }
              className="w-full rounded-lg border border-white/10 bg-[#1e212a] px-2 py-1 text-[11px] text-white outline-none"
            >
              {TEMPLATE_PALETTES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
              Typography (10)
            </span>
            <select
              value={activeTemplate.typography.id}
              onChange={(e) =>
                onChange(
                  composeTemplate(
                    activeTemplate.palette.id,
                    e.target.value,
                    activeTemplate.motif.id,
                    activeTemplate.cadence.id,
                  ).id,
                )
              }
              className="w-full rounded-lg border border-white/10 bg-[#1e212a] px-2 py-1 text-[11px] text-white outline-none"
            >
              {TEMPLATE_TYPOGRAPHY.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
              Motif (8)
            </span>
            <select
              value={activeTemplate.motif.id}
              onChange={(e) =>
                onChange(
                  composeTemplate(
                    activeTemplate.palette.id,
                    activeTemplate.typography.id,
                    e.target.value,
                    activeTemplate.cadence.id,
                  ).id,
                )
              }
              className="w-full rounded-lg border border-white/10 bg-[#1e212a] px-2 py-1 text-[11px] text-white outline-none"
            >
              {TEMPLATE_MOTIFS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
              Cadence (6)
            </span>
            <select
              value={activeTemplate.cadence.id}
              onChange={(e) =>
                onChange(
                  composeTemplate(
                    activeTemplate.palette.id,
                    activeTemplate.typography.id,
                    activeTemplate.motif.id,
                    e.target.value,
                  ).id,
                )
              }
              className="w-full rounded-lg border border-white/10 bg-[#1e212a] px-2 py-1 text-[11px] text-white outline-none"
            >
              {TEMPLATE_CADENCES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {/* Search + Category Filter */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1 min-w-0">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-neutral-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search palette, font, grid, keynote..."
            className="w-full rounded-lg border border-white/10 bg-[#14161c] pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white/25"
          />
        </div>
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={cn(
                "whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition cursor-pointer",
                category === cat.id
                  ? "bg-white text-neutral-950 font-semibold"
                  : "text-neutral-400 hover:bg-white/[0.06] hover:text-white",
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Template Grid */}
      <div
        className={cn(
          "grid gap-2.5",
          compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4",
        )}
      >
        {results.map((tpl) => (
          <TemplateMiniCard
            key={tpl.id}
            template={tpl}
            selected={value === tpl.id}
            compact={compact}
            onSelect={() => onChange(tpl.id)}
          />
        ))}
      </div>
    </div>
  );
}
