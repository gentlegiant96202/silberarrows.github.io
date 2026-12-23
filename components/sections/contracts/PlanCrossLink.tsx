import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BrandText } from "@/components/BrandText";
import { cn, preserveBrandWrap } from "@/lib/utils";

/**
 * Hairline hand-off between the two protection pages (Service Contracts ⇄
 * Extended Warranty). The whole row is one link so the click target is
 * generous; the outlined button is purely visual.
 */
export function PlanCrossLink({
  eyebrow,
  title,
  body,
  href,
  cta,
  footer,
  tone = "dark",
  className,
}: {
  eyebrow: string;
  title: string;
  body: string;
  href: string;
  cta: string;
  footer?: React.ReactNode;
  tone?: "dark" | "light";
  className?: string;
}) {
  const light = tone === "light";

  return (
    <section
      className={cn(
        "relative py-16 md:py-20",
        light ? "band-light" : "border-t border-white/[0.06]",
        className
      )}
      aria-label={cta}
    >
      <div className="container-page">
        <Link
          href={href}
          className={cn(
            "group reveal grid gap-6 py-8 transition-colors duration-300 md:grid-cols-[1fr_auto] md:items-center md:gap-10 md:py-10",
            light
              ? "border-y border-black/10 hover:bg-black/[0.02]"
              : "border-y border-white/10 hover:bg-white/[0.02]"
          )}
        >
          <div className="min-w-0">
            <p
              className={cn(
                "text-[0.6875rem] font-semibold uppercase tracking-[0.32em]",
                light ? "text-[#52525b]" : "text-silver-shine"
              )}
            >
              {eyebrow}
            </p>
            <h2
              className={cn(
                "text-display mt-4 text-3xl font-normal leading-[1.08] md:text-4xl",
                light ? "text-[#111113]" : "text-cream"
              )}
            >
              <BrandText text={title} />
            </h2>
            <p
              className={cn(
                "mt-3 max-w-2xl text-sm leading-relaxed md:text-[0.9375rem]",
                light ? "text-[#4a4a52]" : "text-[color:var(--color-silver-400)]"
              )}
            >
              {preserveBrandWrap(body)}
            </p>
          </div>

          <span
            className={cn(
              light ? "btn-outline-dark" : "btn-outline-cream",
              "inline-flex h-14 w-full items-center justify-center gap-2.5 px-9 text-base sm:w-auto"
            )}
          >
            {cta}
            <ArrowUpRight
              size={22}
              strokeWidth={1.75}
              className="btn-icon shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </span>
        </Link>
        {footer ? <div className="mt-8">{footer}</div> : null}
      </div>
    </section>
  );
}
