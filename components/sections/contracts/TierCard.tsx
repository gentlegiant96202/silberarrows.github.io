"use client";

import { ArrowUp, Check } from "lucide-react";
import { formatPrice } from "@/lib/serviceWarrantyPricing";
import { ContractCTA } from "@/components/sections/contracts/ContractCTA";
import { cn } from "@/lib/utils";

export type TierFeature = { name: string; value: string };

function isIncluded(value: string): boolean {
  return value !== "dash";
}

function FeatureRow({
  feature,
  light,
}: {
  feature: TierFeature;
  light: boolean;
}) {
  const included = isIncluded(feature.value);

  let rightText: string | null = null;
  if (feature.value === "check") rightText = null;
  else if (feature.value === "checkUpTo60") rightText = "Up to 60,000 km";
  else if (feature.value === "dash") rightText = "\u2014";
  else rightText = feature.value;

  return (
    <li
      className={cn(
        "flex items-start justify-between gap-4 py-3 text-sm",
        included
          ? light
            ? "text-[#111113]"
            : "text-white"
          : light
            ? "text-[#a1a1aa] line-through"
            : "text-[color:var(--color-silver-600)] line-through"
      )}
    >
      <span className="flex min-w-0 items-start gap-3">
        <span
          className={cn(
            "mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px]",
            included
              ? light
                ? "tick-dark"
                : "silver-tick"
              : light
                ? "border border-black/15 bg-transparent text-[#a1a1aa]"
                : "border border-white/10 bg-transparent text-[color:var(--color-silver-700)]"
          )}
        >
          {included ? <Check size={11} strokeWidth={2.5} /> : "\u2013"}
        </span>
        <span className="leading-snug">{feature.name}</span>
      </span>
      {rightText && (
        <span
          className={cn(
            "max-w-[50%] shrink-0 text-right text-xs uppercase leading-snug tracking-[0.12em]",
            light ? "text-[#52525b]" : "text-[color:var(--color-silver-400)]"
          )}
        >
          {rightText}
        </span>
      )}
    </li>
  );
}

export function TierCard({
  tierName,
  badge,
  description,
  featured = false,
  coverageLabel,
  price,
  vatNote,
  features,
  ctaMessage,
  isTeaser = false,
  hint,
  topLabel,
  footer,
  tone = "dark",
  className,
  headingLevel = "h3",
}: {
  tierName: string;
  /** Optional small label next to the tier name (e.g. variant "AMG"). */
  badge?: string;
  /** Optional tagline under the tier name (e.g. "Drivetrain only"). When set,
   * the coverage label moves under the price. */
  description?: string;
  featured?: boolean;
  coverageLabel: string;
  price: number | null;
  vatNote: string;
  features: TierFeature[];
  /** Prefilled WhatsApp message. CTA is hidden when price is unavailable. */
  ctaMessage: string;
  /** When true, shows a "Starting from" teaser with `hint` instead of the CTA. */
  isTeaser?: boolean;
  /** Hint line rendered in teaser mode in place of the CTA. */
  hint?: string;
  /** Overrides the small label above the price (default: Price / Starting from). */
  topLabel?: string;
  /**
   * Custom footer. When provided it replaces both the teaser hint and the
   * default WhatsApp / Call CTA — used by offer pages that route the CTA
   * through the offer-aware contact modal.
   */
  footer?: React.ReactNode;
  tone?: "dark" | "light";
  className?: string;
  /** Use "h2" when the card sits directly under the page H1 with no section heading. */
  headingLevel?: "h2" | "h3";
}) {
  const TierHeading = headingLevel;
  const light = tone === "light";
  const available = price !== null && price !== 0;
  const resolvedTopLabel =
    topLabel ??
    (isTeaser ? "Starting from" : available ? "Price" : "Availability");
  const subPriceText = !available
    ? "Not offered for this model"
    : description
      ? `${coverageLabel} \u00b7 ${vatNote}`
      : vatNote;

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-3xl p-6 transition duration-500 sm:p-8 md:p-9",
        light
          ? cn("surface-light", featured && "ring-2 ring-[#111113]/85")
          : cn("surface", featured && "ring-chrome"),
        // "Locked" until a model is chosen — the exact price unlocks the card
        isTeaser && !footer && (light ? "opacity-[0.92] hover:opacity-100" : "opacity-[0.82] hover:opacity-100"),
        className
      )}
    >
      {featured && !light && (
        <>
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[color:var(--color-platinum)] to-transparent" />
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-60 blur-3xl"
            style={{
              background:
                "radial-gradient(circle, rgba(229,228,226,0.16), transparent 70%)",
            }}
          />
        </>
      )}

      {/* Header */}
      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-2">
            <TierHeading
              className={cn(
                "text-2xl font-semibold tracking-tight md:text-3xl",
                light ? "text-[#111113]" : "text-white"
              )}
            >
              {tierName}
            </TierHeading>
            {badge && (
              <span
                className={cn(
                  "text-[10px] uppercase tracking-[0.2em]",
                  light
                    ? "text-[#52525b]"
                    : "text-[color:var(--color-silver-400)]"
                )}
              >
                {badge}
              </span>
            )}
          </div>
          <p
            className={cn(
              "mt-1 text-sm",
              light ? "text-[#52525b]" : "text-[color:var(--color-silver-400)]"
            )}
          >
            {description ?? coverageLabel}
          </p>
        </div>
        {featured && (
          <span
            className={cn(
              "inline-flex items-center rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em]",
              light ? "bg-[#111113] text-white" : "silver-chip"
            )}
          >
            Most Popular
          </span>
        )}
      </div>

      {/* Price */}
      <div
        className={cn(
          "relative mt-7 border-t pt-6",
          light ? "border-black/10" : "border-white/10"
        )}
      >
        <span
          className={cn(
            "text-xs uppercase tracking-[0.18em]",
            light ? "text-[#71717a]" : "text-[color:var(--color-silver-500)]"
          )}
        >
          {resolvedTopLabel}
        </span>
        <p
          key={`${isTeaser ? "teaser" : "price"}-${price ?? "na"}`}
          className={cn(
            "anim-rise mt-2 text-[2.5rem] font-semibold leading-none tracking-[-0.03em] sm:text-5xl md:text-6xl",
            light
              ? isTeaser && !footer
                ? "text-[#3f3f46]"
                : "text-[#111113]"
              : isTeaser && !footer
                ? "text-silver-soft"
                : "text-silver-shine"
          )}
        >
          {formatPrice(price)}
        </p>
        <p
          className={cn(
            "mt-3 text-xs uppercase tracking-[0.16em]",
            light ? "text-[#71717a]" : "text-[color:var(--color-silver-500)]"
          )}
        >
          {subPriceText}
        </p>
      </div>

      {/* Inclusions */}
      <ul
        className={cn(
          "relative mt-7 border-y",
          light
            ? "divide-y divide-black/[0.08] border-black/[0.08]"
            : "divide-y divide-white/[0.06] border-white/[0.06]"
        )}
      >
        {features.map((f) => (
          <FeatureRow key={f.name} feature={f} light={light} />
        ))}
      </ul>

      {/* Footer: custom footer, unlock hint or live CTA */}
      <div className="relative mt-7">
        {footer ? (
          footer
        ) : isTeaser ? (
          hint && (
            <p
              className={cn(
                "flex items-center justify-center gap-2.5 rounded-xl border border-dashed px-4 py-3.5 text-center text-xs font-semibold uppercase tracking-[0.14em]",
                light
                  ? "border-black/25 bg-[#f6f6f4] text-[#27272a]"
                  : "border-[color:var(--color-platinum)]/30 bg-white/[0.03] text-[color:var(--color-silver-200)]"
              )}
            >
              <ArrowUp
                size={15}
                strokeWidth={2.5}
                className={cn(
                  "animate-bounce",
                  light ? "text-[#111113]" : "text-[color:var(--color-platinum)]"
                )}
              />
              {hint}
            </p>
          )
        ) : (
          available && <ContractCTA message={ctaMessage} tone={tone} />
        )}
      </div>
    </div>
  );
}
