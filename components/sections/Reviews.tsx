import { ArrowUpRight, Quote, Star } from "lucide-react";
import { reviews, relativeWhen } from "@/lib/reviews";
import { site } from "@/lib/site";
import { cn, preserveBrandWrap } from "@/lib/utils";

function Stars({
  rating,
  size = 13,
  isLight = false,
}: {
  rating: number;
  size?: number;
  isLight?: boolean;
}) {
  return (
    <span
      className="flex items-center gap-0.5"
      aria-label={`${rating} out of 5`}
    >
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          size={size}
          className={
            i < rating
              ? "fill-[#D99B26] text-[#D99B26]"
              : isLight
                ? "fill-black/10 text-black/10"
                : "fill-white/10 text-white/10"
          }
        />
      ))}
    </span>
  );
}

export function Reviews({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const isLight = tone === "light";

  return (
    <section
      id="reviews"
      className={cn(
        "section-band scroll-mt-28 py-20 md:py-28",
        isLight ? "band-light" : "band-dark"
      )}
      aria-labelledby="reviews-title"
    >
      <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-10">
        {/* ── Editorial column (sticky on desktop) ─────────────────────── */}
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <div className="flex items-center gap-3">
              <p
                className={cn(
                  "text-[0.6875rem] font-semibold uppercase tracking-[0.32em]",
                  isLight ? "text-[#52525b]" : "text-silver-shine"
                )}
              >
                Customer Reviews
              </p>
            </div>
            <h2
              id="reviews-title"
              className={cn(
                "text-display text-title mt-5 font-normal",
                isLight ? "!text-[#111113]" : "text-cream"
              )}
            >
              {preserveBrandWrap("Loved by Mercedes-Benz Owners in Dubai")}
            </h2>
            <p
              className={cn(
                "mt-5 max-w-md text-base leading-relaxed md:text-lg",
                isLight
                  ? "text-[#4a4a52]"
                  : "text-[color:var(--color-silver-300)]"
              )}
            >
              {preserveBrandWrap(
                "Real feedback from drivers who trust us with their Mercedes-Benz."
              )}
            </p>

            {/* Aggregate rating — oversized numeral */}
            <div
              className={cn(
                "mt-8 flex items-end gap-5 border-t pt-6",
                isLight ? "border-black/10" : "border-white/10"
              )}
            >
              <span
                className={cn(
                  "text-[4.5rem] font-semibold leading-[0.85] tracking-[-0.05em] sm:text-[5.5rem]",
                  isLight ? "text-[#111113]" : "text-silver-shine"
                )}
              >
                {site.reviews.rating}
              </span>
              <span className="flex flex-col gap-1.5 pb-1.5">
                <Stars rating={5} size={16} isLight={isLight} />
                <span
                  className={cn(
                    "text-xs uppercase tracking-[0.16em]",
                    isLight
                      ? "text-[#52525b]"
                      : "text-[color:var(--color-silver-400)]"
                  )}
                >
                  {site.reviews.count} Google reviews
                </span>
              </span>
            </div>

            <a
              href={site.reviews.url}
              target="_blank"
              rel="noreferrer"
              className={cn(
                "mt-7 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em]",
                isLight ? "btn-outline-dark" : "btn-ghost"
              )}
            >
              Read all reviews on Google
              <ArrowUpRight size={14} />
            </a>
          </div>
        </div>

        {/* ── Masonry of review cards ──────────────────────────────────── */}
        <div className="columns-1 gap-4 md:columns-2 lg:col-span-8">
          {reviews.map((r, i) => (
            <figure
              key={i}
              className={cn(
                "reveal relative mb-4 break-inside-avoid overflow-hidden rounded-2xl p-6 md:p-7",
                isLight ? "surface-light" : "surface"
              )}
            >
              <Quote
                aria-hidden
                size={56}
                strokeWidth={1}
                className={cn(
                  "pointer-events-none absolute -right-2 -top-2",
                  isLight ? "text-black/[0.045]" : "text-white/[0.06]"
                )}
              />
              <Stars rating={r.rating} isLight={isLight} />
              <blockquote
                className={cn(
                  "mt-4 text-[0.9375rem] leading-relaxed",
                  isLight
                    ? "text-[#27272a]"
                    : "text-[color:var(--color-silver-200)]"
                )}
              >
                “{r.text}”
              </blockquote>
              <figcaption
                className={cn(
                  "mt-6 flex items-center gap-3 border-t pt-4",
                  isLight ? "border-black/[0.07]" : "border-white/[0.06]"
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold",
                    isLight
                      ? "bg-[#111113] text-white shadow-sm"
                      : "chrome-badge"
                  )}
                >
                  {r.name.charAt(0)}
                </span>
                <span className="flex flex-col leading-tight">
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      isLight ? "text-[#111113]" : "text-white"
                    )}
                  >
                    {r.name}
                  </span>
                  <span
                    className={cn(
                      "text-[0.6875rem]",
                      isLight
                        ? "text-[#63636b]"
                        : "text-[color:var(--color-silver-500)]"
                    )}
                  >
                    Google review · {relativeWhen(r.daysAgo)}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
