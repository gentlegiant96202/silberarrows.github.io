import { BrandText } from "@/components/BrandText";
import { OfferActions } from "@/components/offers/OfferActions";
import type { LeadContext } from "@/lib/analytics";
import { cn, preserveBrandWrap } from "@/lib/utils";

export type ClosingOption = {
  title: string;
  fromPrice: string;
  body: string;
};

/**
 * Closing slide: "One Mercedes-Benz. Two ways to protect it." — two options
 * side by side behind a hairline, the sign-off line, and the offer CTA.
 */
export function ClosingCTA({
  options,
  context,
  tone = "dark",
}: {
  options: [ClosingOption, ClosingOption];
  context: LeadContext;
  tone?: "dark" | "light";
}) {
  const light = tone === "light";

  return (
    <section
      className={cn(
        "relative overflow-clip py-20 md:py-28",
        light ? "band-light" : "border-t border-white/[0.06]"
      )}
    >
      {!light && (
        <>
          <div className="absolute inset-0 bg-grid opacity-20 pointer-events-none" />
          <div
            className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full opacity-50"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(212,212,216,0.16), transparent 62%)",
            }}
          />
        </>
      )}

      <div className="container-page relative text-center">
        <h2
          className={cn(
            "reveal text-display mx-auto max-w-3xl font-display font-normal text-[2.25rem] sm:text-5xl lg:text-6xl",
            light ? "!text-[#111113]" : "text-hero-gradient"
          )}
        >
          <BrandText text="One Mercedes-Benz. Two ways to protect it." />
        </h2>

        <div
          className={cn(
            "reveal mx-auto mt-12 grid max-w-4xl border-y md:mt-16 md:grid-cols-2",
            light ? "border-black/10" : "border-white/10"
          )}
        >
          {options.map((opt, i) => (
            <div
              key={opt.title}
              className={
                i === 1
                  ? light
                    ? "border-t border-black/10 px-6 py-10 md:border-l md:border-t-0 md:px-10"
                    : "border-t border-white/10 px-6 py-10 md:border-l md:border-t-0 md:px-10"
                  : "px-6 py-10 md:px-10"
              }
            >
              <h3
                className={cn(
                  "font-display text-2xl tracking-tight md:text-3xl",
                  light ? "text-[#111113]" : "text-white"
                )}
              >
                <BrandText text={opt.title} />
              </h3>
              <p
                className={cn(
                  "mt-3 text-3xl font-semibold leading-none tracking-[-0.02em] md:text-4xl",
                  light ? "text-[#111113]" : "text-silver-shine"
                )}
              >
                <span
                  className={cn(
                    "text-lg font-normal tracking-normal md:text-xl",
                    light ? "text-[#52525b]" : "text-[color:var(--color-silver-400)]"
                  )}
                >
                  From{" "}
                </span>
                {opt.fromPrice}
              </p>
              <p
                className={cn(
                  "mt-3 text-sm leading-relaxed",
                  light ? "text-[#4a4a52]" : "text-[color:var(--color-silver-400)]"
                )}
              >
                {preserveBrandWrap(opt.body)}
              </p>
            </div>
          ))}
        </div>

        <p
          className={cn(
            "reveal mx-auto mt-12 max-w-2xl font-display text-2xl leading-tight md:text-3xl",
            light ? "text-[#111113]" : "text-cream"
          )}
        >
          <BrandText text="Your Mercedes-Benz. Still in specialist hands." />
        </p>

        <OfferActions
          tone={tone}
          context={context}
          align="center"
          className="reveal mt-8 md:mt-10"
        />
      </div>
    </section>
  );
}
