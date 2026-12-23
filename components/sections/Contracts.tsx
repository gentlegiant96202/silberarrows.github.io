import { Check } from "lucide-react";
import { contracts } from "@/lib/content";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { CTAButton } from "@/components/CTAButton";
import { cn } from "@/lib/utils";

export function Contracts({
  className,
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  const isLight = tone === "light";

  return (
    <section
      className={cn(
        "section-band overflow-clip py-20 md:py-28",
        isLight ? "band-light" : "band-dark",
        className
      )}
    >
      <div className="container-page">
        <div className="reveal">
          <SectionHeader
            variant="split"
            tone={tone}
            eyebrow="Service Contracts"
            title={contracts.heading}
            intro={contracts.sub}
          />
        </div>

        <div className="mt-12 grid gap-5 md:mt-16 lg:grid-cols-2 lg:gap-6">
          {contracts.plans.map((plan) => {
            // On light sections, keep the featured ("Most Popular") plan in
            // inverted obsidian so the eye goes straight to the flagship tier.
            const darkCard = !isLight || plan.featured;
            return (
              <div
                key={plan.name}
                className={cn(
                  "reveal group relative overflow-hidden rounded-3xl p-6 sm:p-8 md:p-10",
                  darkCard
                    ? cn(
                        isLight
                          ? "bg-[#0b0b0d] text-white shadow-[0_24px_56px_-22px_rgba(9,9,11,0.55)]"
                          : "surface",
                        plan.featured && "ring-chrome"
                      )
                    : "surface-light text-[#111113]"
                )}
              >
                {plan.featured && (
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

                {/* Plan header */}
                <div className="relative flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <h3
                        className={cn(
                          "text-2xl font-semibold tracking-tight md:text-3xl",
                          darkCard ? "text-white" : "text-[#111113]"
                        )}
                      >
                        {plan.name}
                      </h3>
                      {plan.featured && (
                        <span className="text-[0.625rem] uppercase tracking-[0.2em] text-[color:var(--color-silver-400)]">
                          Plan
                        </span>
                      )}
                    </div>
                    <p
                      className={cn(
                        "mt-1 text-sm",
                        darkCard
                          ? "text-[color:var(--color-silver-400)]"
                          : "text-[#52525b]"
                      )}
                    >
                      {plan.description}
                    </p>
                  </div>
                  {plan.featured && (
                    <span className="silver-chip inline-flex items-center rounded-full px-3 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.22em]">
                      Most Popular
                    </span>
                  )}
                </div>

                {/* Price */}
                <div
                  className={cn(
                    "relative mt-8 border-t pt-6",
                    darkCard ? "border-white/10" : "border-black/10"
                  )}
                >
                  <span
                    className={cn(
                      "text-xs uppercase tracking-[0.18em]",
                      darkCard
                        ? "text-[color:var(--color-silver-500)]"
                        : "text-[#63636b]"
                    )}
                  >
                    Starting from
                  </span>
                  <p
                    className={cn(
                      "mt-2 text-[2.75rem] font-semibold leading-none tracking-[-0.03em] sm:text-5xl md:text-6xl",
                      darkCard ? "text-silver-shine" : "text-[#111113]"
                    )}
                  >
                    {plan.price}
                  </p>
                  <p
                    className={cn(
                      "mt-3 text-sm",
                      darkCard
                        ? "text-[color:var(--color-silver-300)]"
                        : "text-[#4a4a52]"
                    )}
                  >
                    {plan.period}
                  </p>
                </div>

                {/* Inclusions */}
                <ul
                  className={cn(
                    "relative mt-7 divide-y border-y",
                    darkCard
                      ? "divide-white/[0.06] border-white/[0.06]"
                      : "divide-black/[0.07] border-black/[0.08]"
                  )}
                >
                  {contracts.rows.map((r) => {
                    const value =
                      plan.name === "Standard" ? r.standard : r.premium;
                    const included = value !== "\u2014";
                    return (
                      <li
                        key={r.feature}
                        className={cn(
                          "flex items-center justify-between gap-4 py-3 text-sm",
                          included
                            ? darkCard
                              ? "text-white"
                              : "text-[#111113]"
                            : darkCard
                              ? "text-[color:var(--color-silver-600)] line-through"
                              : "text-[#9a9aa3] line-through"
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <span
                            className={cn(
                              "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[0.625rem]",
                              included
                                ? darkCard
                                  ? "silver-tick"
                                  : "tick-dark"
                                : darkCard
                                  ? "border border-white/10 bg-transparent text-[color:var(--color-silver-700)]"
                                  : "border border-black/15 bg-transparent text-[#9a9aa3]"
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
                          className={cn(
                            "shrink-0 text-xs uppercase tracking-[0.16em]",
                            darkCard
                              ? "text-[color:var(--color-silver-400)]"
                              : "text-[#52525b]"
                          )}
                        >
                          {value}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <div className="relative mt-8">
                  <CTAButton
                    label={`Choose ${plan.name}`}
                    variant={
                      plan.featured
                        ? "silver"
                        : isLight
                          ? "outline-dark"
                          : "ghost"
                    }
                    className="w-full sm:w-auto"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
