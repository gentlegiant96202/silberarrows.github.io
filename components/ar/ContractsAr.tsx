"use client";

import { Check, ArrowLeft } from "lucide-react";
import { contractsAr } from "@/lib/content-ar";
import { SectionHeaderAr } from "@/components/ar/SectionHeaderAr";
import { useContactModal } from "@/components/ContactModalProvider";
import { cn } from "@/lib/utils";

export function ContractsAr({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const { openModal } = useContactModal();
  const light = tone === "light";

  return (
    <section
      className={cn(
        "relative overflow-clip py-20 md:py-28",
        light ? "band-light" : "border-t border-white/[0.06]"
      )}
    >
      <div className="container-page">
        <div className="reveal">
          <SectionHeaderAr
            tone={tone}
            eyebrow={contractsAr.eyebrow}
            title={contractsAr.heading}
            intro={contractsAr.sub}
          />
        </div>

        <div className="mt-12 grid gap-5 md:mt-16 lg:grid-cols-2 lg:gap-6">
          {contractsAr.plans.map((plan) => (
            <div
              key={plan.key}
              className={cn(
                "reveal group relative overflow-hidden rounded-3xl p-6 sm:p-8 md:p-10",
                light
                  ? cn("surface-light", plan.featured && "ring-2 ring-[#111113]/85")
                  : cn("surface", plan.featured && "ring-chrome")
              )}
            >
              {plan.featured && !light && (
                <>
                  <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[color:var(--color-platinum)] to-transparent" />
                  <div
                    className="pointer-events-none absolute -start-24 -top-24 h-72 w-72 rounded-full opacity-60 blur-3xl"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(229,228,226,0.16), transparent 70%)",
                    }}
                  />
                </>
              )}

              {/* Plan header */}
              <div className="relative flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-baseline gap-2">
                    <h3
                      className={cn(
                        "text-2xl font-semibold md:text-3xl",
                        light ? "text-[#111113]" : "text-white"
                      )}
                    >
                      {plan.name}
                    </h3>
                    {plan.featured && (
                      <span
                        className={cn(
                          "text-[11px]",
                          light
                            ? "text-[#52525b]"
                            : "text-[color:var(--color-silver-400)]"
                        )}
                      >
                        {contractsAr.planLabel}
                      </span>
                    )}
                  </div>
                  <p
                    className={cn(
                      "mt-1 text-sm",
                      light
                        ? "text-[#52525b]"
                        : "text-[color:var(--color-silver-400)]"
                    )}
                  >
                    {plan.description}
                  </p>
                </div>
                {plan.featured && (
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold",
                      light ? "bg-[#111113] text-white" : "silver-chip"
                    )}
                  >
                    {contractsAr.mostPopular}
                  </span>
                )}
              </div>

              {/* Price */}
              <div
                className={cn(
                  "relative mt-8 border-t pt-6",
                  light ? "border-black/10" : "border-white/10"
                )}
              >
                <span
                  className={cn(
                    "text-xs",
                    light
                      ? "text-[#71717a]"
                      : "text-[color:var(--color-silver-500)]"
                  )}
                >
                  {contractsAr.startingFrom}
                </span>
                <p
                  className={cn(
                    "mt-2 text-[2.5rem] font-semibold leading-none sm:text-5xl md:text-[3.5rem]",
                    light ? "text-[#111113]" : "text-silver-shine"
                  )}
                >
                  {plan.price}
                </p>
                <p
                  className={cn(
                    "mt-3 text-sm",
                    light
                      ? "text-[#4a4a52]"
                      : "text-[color:var(--color-silver-300)]"
                  )}
                >
                  {plan.period}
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
                {contractsAr.rows.map((r) => {
                  const value = plan.key === "standard" ? r.standard : r.premium;
                  const included = value !== "\u2014";
                  return (
                    <li
                      key={r.feature}
                      className={cn(
                        "flex items-center justify-between gap-4 py-3 text-sm",
                        included
                          ? light
                            ? "text-[#111113]"
                            : "text-white"
                          : light
                            ? "text-[#a1a1aa] line-through"
                            : "text-[color:var(--color-silver-600)] line-through"
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span
                          className={cn(
                            "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px]",
                            included
                              ? light
                                ? "tick-dark"
                                : "silver-tick"
                              : light
                                ? "border border-black/15 bg-transparent text-[#a1a1aa]"
                                : "border border-white/10 bg-transparent text-[color:var(--color-silver-700)]"
                          )}
                        >
                          {included ? (
                            <Check size={11} strokeWidth={2.5} />
                          ) : (
                            "\u2013"
                          )}
                        </span>
                        <span className="leading-snug">{r.feature}</span>
                      </span>
                      <span
                        dir="ltr"
                        className={cn(
                          "shrink-0 text-xs",
                          light
                            ? "text-[#52525b]"
                            : "text-[color:var(--color-silver-400)]"
                        )}
                      >
                        {value}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="relative mt-8">
                <button
                  onClick={openModal}
                  className={cn(
                    light
                      ? plan.featured
                        ? "btn-obsidian"
                        : "btn-outline-dark"
                      : plan.featured
                        ? "btn-silver"
                        : "btn-ghost",
                    "group inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold sm:w-auto"
                  )}
                >
                  <span className="whitespace-nowrap">
                    {contractsAr.choose(plan.name)}
                  </span>
                  <ArrowLeft
                    size={16}
                    className="transition-transform group-hover:-translate-x-1"
                  />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
