"use client";

import { useMemo, useState } from "react";
import {
  getWarrantyModels,
  getWarrantyQuote,
  getWarrantyStartingPrices,
  WARRANTY_TERMS,
  WARRANTY_COMPARISON_FEATURES,
} from "@/lib/serviceWarrantyPricing";
import { Select, StepBadge } from "@/components/sections/contracts/Select";
import { TierCard } from "@/components/sections/contracts/TierCard";
import { QuotePanel } from "@/components/sections/contracts/QuotePanel";
import { cn } from "@/lib/utils";

const STARTING = getWarrantyStartingPrices();
const HINT = "Select your model above for exact pricing";

function buildMessage(
  tier: "Standard" | "Premium",
  periodLabel: string,
  model: string,
  isAmg: boolean,
  price: number
) {
  const amgSuffix = isAmg ? " (AMG)" : "";
  return (
    `Hi Team SilberArrows! I'd like to enquire about Extended Warranty - ${tier} ` +
    `(${periodLabel}) for my Mercedes-Benz ${model}${amgSuffix}. ` +
    `Price shown: AED ${price.toLocaleString()} (excl. VAT).`
  );
}

export function WarrantyCalculator({
  tone = "dark",
  className,
}: {
  tone?: "dark" | "light";
  className?: string;
}) {
  const light = tone === "light";
  const models = useMemo(() => getWarrantyModels(), []);
  const [model, setModel] = useState("");
  const [isAmg, setIsAmg] = useState(false);

  const quote = model ? getWarrantyQuote(model, isAmg) : null;
  const showAmgToggle = quote?.hasAmgOption ?? false;
  const amgApplied = quote?.variantLabel === "AMG";

  function onModelChange(next: string) {
    setModel(next);
    setIsAmg(false);
  }

  function reset() {
    setModel("");
    setIsAmg(false);
  }

  const selectedSummary = quote
    ? `${model}${amgApplied ? " · AMG" : ""}`
    : null;

  // The variant toggle is optional and pre-selected, so it never blocks a
  // quote; progress is driven by the model choice alone.
  const stepsTotal = showAmgToggle ? 2 : 1;
  const stepsDone = model ? stepsTotal : 0;

  return (
    <section
      id="warranty"
      className={cn(
        // scroll-mt clears the sticky header when deep-linked from the home page
        "relative scroll-mt-24 py-16 md:scroll-mt-28 md:py-24",
        light ? "band-light" : "border-t border-white/[0.06]",
        className
      )}
    >
      <div className="container-page">
        {/* No in-section header: this sits directly under the page hero, which
            already carries the title and intro. */}
        <QuotePanel
          tone={tone}
          title={<>Build your quote &mdash; interactive</>}
          status={
            selectedSummary
              ? `Showing pricing for ${selectedSummary}`
              : "Select your model to view your exact pricing"
          }
          stepsDone={stepsDone}
          stepsTotal={stepsTotal}
          canReset={!!model}
          onReset={reset}
          note={
            quote?.isAmgOnly ? (
              <p
                className={cn(
                  "mt-4 text-xs uppercase tracking-[0.16em]",
                  light
                    ? "text-[#4a4a52]"
                    : "text-[color:var(--color-silver-300)]"
                )}
              >
                AMG pricing applies to this model
              </p>
            ) : null
          }
        >
          <div
            className={cn(
              "grid gap-4",
              showAmgToggle ? "sm:grid-cols-2" : "sm:grid-cols-1"
            )}
          >
            <Select
              tone={tone}
              step={1}
              label="Start here: Choose your model"
              value={model}
              onChange={onModelChange}
              options={models}
              placeholder="Select model"
            />
            {showAmgToggle && (
              <div className="anim-rise block">
                <span className="mb-2.5 flex items-center gap-2">
                  <StepBadge index={2} done tone={tone} />
                  <span
                    className={cn(
                      "text-[11px] font-semibold uppercase tracking-[0.2em]",
                      light ? "text-[#111113]" : "text-silver-shine"
                    )}
                  >
                    Variant
                  </span>
                </span>
                <div
                  className={cn(
                    "grid grid-cols-2 gap-1.5 rounded-xl border p-1.5",
                    light
                      ? "border-black/15 bg-[#f6f6f4]"
                      : "border-white/20 bg-white/[0.06]"
                  )}
                >
                  {(
                    [
                      { label: "Standard", amg: false },
                      { label: "AMG", amg: true },
                    ] as const
                  ).map((opt) => {
                    const active = isAmg === opt.amg;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setIsAmg(opt.amg)}
                        aria-pressed={active}
                        className={cn(
                          "rounded-lg px-4 py-3 text-sm font-semibold uppercase tracking-[0.14em] transition",
                          active
                            ? light
                              ? "bg-[#111113] text-white shadow-sm"
                              : "btn-silver text-black"
                            : light
                              ? "text-[#52525b] hover:bg-black/[0.05] hover:text-[#111113]"
                              : "text-[color:var(--color-silver-300)] hover:bg-white/[0.06] hover:text-white"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </QuotePanel>

        <div className="mt-6 grid gap-5 lg:grid-cols-2 lg:gap-6">
          <TierCard
            tone={tone}
            tierName="Standard"
            headingLevel="h2"
            badge={amgApplied ? "AMG" : undefined}
            description="Drivetrain only"
            coverageLabel={WARRANTY_TERMS.periodLabel}
            price={quote ? quote.standardPrice : STARTING.standard}
            vatNote={WARRANTY_TERMS.vatNote}
            features={WARRANTY_COMPARISON_FEATURES.map((f) => ({
              name: f.name,
              value: f.standard,
            }))}
            isTeaser={!quote}
            hint={HINT}
            ctaMessage={
              quote && quote.standardPrice !== null
                ? buildMessage(
                    "Standard",
                    WARRANTY_TERMS.periodLabel,
                    model,
                    amgApplied,
                    quote.standardPrice
                  )
                : ""
            }
          />
          <TierCard
            tone={tone}
            tierName="Premium"
            headingLevel="h2"
            featured
            badge={amgApplied ? "AMG" : undefined}
            description="Comprehensive coverage"
            coverageLabel={WARRANTY_TERMS.periodLabel}
            price={quote ? quote.premiumPrice : STARTING.premium}
            vatNote={WARRANTY_TERMS.vatNote}
            features={WARRANTY_COMPARISON_FEATURES.map((f) => ({
              name: f.name,
              value: f.premium,
            }))}
            isTeaser={!quote}
            hint={HINT}
            ctaMessage={
              quote && quote.premiumPrice !== null
                ? buildMessage(
                    "Premium",
                    WARRANTY_TERMS.periodLabel,
                    model,
                    amgApplied,
                    quote.premiumPrice
                  )
                : ""
            }
          />
        </div>
      </div>
    </section>
  );
}
