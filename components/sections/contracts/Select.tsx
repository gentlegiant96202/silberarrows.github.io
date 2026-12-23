"use client";

import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/** Numbered chrome badge shown before a step label; turns into a tick when done. */
export function StepBadge({
  index,
  done,
  tone = "dark",
}: {
  index: number;
  done: boolean;
  tone?: "dark" | "light";
}) {
  const light = tone === "light";
  return (
    <span
      className={cn(
        "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold transition",
        light ? "bg-[#111113] text-white" : "chrome-badge",
        !done && "opacity-90"
      )}
      aria-hidden
    >
      {done ? <Check size={12} strokeWidth={3} /> : index}
    </span>
  );
}

export function Select({
  label,
  value,
  onChange,
  options,
  placeholder,
  disabled,
  step,
  tone = "dark",
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  disabled?: boolean;
  /** Renders a numbered step badge beside the label. */
  step?: number;
  tone?: "dark" | "light";
  className?: string;
}) {
  const empty = !value;
  const attention = empty && !disabled;
  const light = tone === "light";

  return (
    <label className={cn("block", className)}>
      <span className="mb-2.5 flex items-center gap-2">
        {step !== undefined && <StepBadge index={step} done={!empty} tone={tone} />}
        <span
          className={cn(
            "text-[11px] font-semibold uppercase tracking-[0.2em]",
            light ? "text-[#111113]" : "text-silver-shine"
          )}
        >
          {label}
        </span>
      </span>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={cn(
            "w-full appearance-none rounded-xl border px-4 py-4 pr-12 text-base font-normal outline-none transition md:text-[17px]",
            light
              ? cn(
                  "bg-[#f6f6f4] hover:border-black/35 hover:bg-white focus:border-[#111113] focus:bg-white focus:ring-2 focus:ring-black/10 disabled:cursor-not-allowed disabled:opacity-45",
                  attention
                    ? "border-black/30 text-[#111113] shadow-[0_0_0_2px_rgba(17,17,19,0.06)]"
                    : empty
                      ? "border-black/15 text-[#71717a]"
                      : "border-[#111113]/40 bg-white font-medium text-[#111113]"
                )
              : cn(
                  "bg-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] hover:border-white/40 hover:bg-white/[0.09] focus:border-[color:var(--color-platinum)] focus:bg-white/[0.1] focus:ring-2 focus:ring-[color:var(--color-platinum)]/30 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white/[0.06]",
                  attention
                    ? "pulse-glow border-white/25 text-[color:var(--color-silver-200)]"
                    : empty
                      ? "border-white/15 text-[color:var(--color-silver-400)]"
                      : "border-white/30 text-white"
                )
          )}
        >
          <option value="" disabled>
            {placeholder ?? `Select ${label.toLowerCase()}`}
          </option>
          {options.map((opt) => (
            <option
              key={opt}
              value={opt}
              className={light ? "bg-white text-[#111113]" : "bg-[#111113] text-white"}
            >
              {opt}
            </option>
          ))}
        </select>
        <span
          className={cn(
            "pointer-events-none absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg transition",
            light
              ? attention
                ? "bg-[#111113] text-white"
                : "bg-black/[0.06] text-[#3f3f46]"
              : attention
                ? "silver-tick animate-pulse text-black"
                : "bg-white/10 text-[color:var(--color-silver-300)]"
          )}
        >
          <ChevronDown size={16} strokeWidth={2.5} />
        </span>
      </div>
    </label>
  );
}
