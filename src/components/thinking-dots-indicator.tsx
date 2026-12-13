import { cn } from "@/lib/utils";

interface ThinkingDotsIndicatorProps {
  label?: string;
  className?: string;
}

const CLUSTER_DOTS = [
  // Center anchor dot
  { cx: 16, cy: 16, r: 2.05, opacity: 0.98 },
  // Inner orbital cluster
  { cx: 19.6, cy: 11.2, r: 1.75, opacity: 0.92 },
  { cx: 21.8, cy: 16.5, r: 1.7, opacity: 0.86 },
  { cx: 18.8, cy: 21.8, r: 1.85, opacity: 0.92 },
  { cx: 12.2, cy: 21.4, r: 1.45, opacity: 0.72 },
  { cx: 10.6, cy: 16.4, r: 1.9, opacity: 0.96 },
  { cx: 12.2, cy: 10.4, r: 1.65, opacity: 0.85 },
  // Outer dotted ring
  { cx: 17.4, cy: 6.2, r: 1.5, opacity: 0.7 },
  { cx: 23.4, cy: 8.8, r: 1.15, opacity: 0.45 },
  { cx: 26.2, cy: 14.4, r: 1.4, opacity: 0.6 },
  { cx: 25.0, cy: 20.6, r: 1.25, opacity: 0.55 },
  { cx: 21.4, cy: 25.4, r: 1.15, opacity: 0.45 },
  { cx: 14.2, cy: 26.4, r: 1.5, opacity: 0.65 },
  { cx: 8.6, cy: 23.6, r: 1.25, opacity: 0.5 },
  { cx: 6.4, cy: 18.2, r: 1.15, opacity: 0.45 },
  { cx: 7.4, cy: 12.0, r: 1.35, opacity: 0.58 },
  { cx: 10.8, cy: 7.2, r: 1.05, opacity: 0.38 },
];

export function ThinkingDotsIndicator({
  label = "Thinking",
  className,
}: ThinkingDotsIndicatorProps) {
  return (
    <div
      className={cn("inline-flex items-center gap-2.5 select-none", className)}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <svg
        viewBox="0 0 32 32"
        className="size-6 shrink-0 text-slate-100 motion-safe:animate-[spin_2.6s_linear_infinite]"
        fill="currentColor"
        aria-hidden="true"
      >
        {CLUSTER_DOTS.map((dot, idx) => (
          <circle
            key={idx}
            cx={dot.cx}
            cy={dot.cy}
            r={dot.r}
            opacity={dot.opacity}
          />
        ))}
      </svg>
      <span className="text-[15px] font-normal tracking-tight text-slate-300">
        {label}
      </span>
    </div>
  );
}
