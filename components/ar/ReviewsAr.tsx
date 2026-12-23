import { ArrowUpLeft, Quote, Star } from "lucide-react";
import { reviews } from "@/lib/reviews";
import { relativeWhenAr, reviewsAr, siteAr } from "@/lib/content-ar";
import { cn } from "@/lib/utils";

function Stars({
  rating,
  size = 13,
  light = false,
}: {
  rating: number;
  size?: number;
  light?: boolean;
}) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${rating} من 5`}>
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          size={size}
          className={
            i < rating
              ? "fill-[#D99B26] text-[#D99B26]"
              : light
                ? "fill-black/10 text-black/10"
                : "fill-white/10 text-white/10"
          }
        />
      ))}
    </span>
  );
}

/**
 * Same real Google reviews as the English site. The quotes are left in their
 * original English (isolated LTR) rather than translated — a translated review
 * is no longer the customer's words. The framing, rating and dates are Arabic.
 */
export function ReviewsAr({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const light = tone === "light";

  return (
    <section
      id="reviews"
      className={cn(
        "relative scroll-mt-28 py-20 md:py-28",
        light ? "band-light" : "border-t border-white/[0.06]"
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
                  "text-[12px] font-semibold",
                  light ? "text-[#52525b]" : "text-silver-shine"
                )}
              >
                {reviewsAr.eyebrow}
              </p>
            </div>
            <h2
              id="reviews-title"
              className={cn(
                "text-display text-title mt-5 font-normal",
                light ? "!text-[#111113]" : "text-cream"
              )}
            >
              {reviewsAr.title}
            </h2>
            <p
              className={cn(
                "mt-5 max-w-md text-base leading-relaxed md:text-lg",
                light ? "text-[#4a4a52]" : "text-[color:var(--color-silver-300)]"
              )}
            >
              {reviewsAr.intro}
            </p>

            {/* Aggregate rating — oversized numeral */}
            <div
              className={cn(
                "mt-8 flex items-end gap-5 border-t pt-6",
                light ? "border-black/10" : "border-white/10"
              )}
            >
              <span
                dir="ltr"
                className={cn(
                  "text-[4.5rem] font-semibold leading-[0.85] sm:text-[5.5rem]",
                  light ? "text-[#111113]" : "text-silver-shine"
                )}
              >
                {siteAr.reviews.rating}
              </span>
              <span className="flex flex-col gap-1.5 pb-1.5">
                <Stars rating={5} size={16} light={light} />
                <span
                  className={cn(
                    "text-xs",
                    light
                      ? "text-[#52525b]"
                      : "text-[color:var(--color-silver-400)]"
                  )}
                >
                  {siteAr.reviews.count} {reviewsAr.countLabel}
                </span>
              </span>
            </div>

            <a
              href={siteAr.reviews.url}
              target="_blank"
              rel="noreferrer"
              className={cn(
                light ? "btn-outline-dark" : "btn-ghost",
                "mt-7 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
              )}
            >
              {reviewsAr.readAll}
              <ArrowUpLeft size={14} />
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
                light ? "surface-light" : "surface"
              )}
            >
              <Quote
                aria-hidden
                size={56}
                strokeWidth={1}
                className={cn(
                  "pointer-events-none absolute -start-2 -top-2",
                  light ? "text-black/[0.05]" : "text-white/[0.06]"
                )}
              />
              <Stars rating={r.rating} light={light} />
              <blockquote
                lang="en"
                dir="ltr"
                className={cn(
                  "mt-4 text-start text-[15px] leading-relaxed",
                  light
                    ? "text-[#27272a]"
                    : "text-[color:var(--color-silver-200)]"
                )}
              >
                “{r.text}”
              </blockquote>
              <figcaption
                className={cn(
                  "mt-6 flex items-center gap-3 border-t pt-4",
                  light ? "border-black/[0.08]" : "border-white/[0.06]"
                )}
              >
                <span
                  className={cn(
                    "inline-flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold",
                    light ? "bg-[#111113] text-white" : "chrome-badge"
                  )}
                >
                  {r.name.charAt(0)}
                </span>
                <span className="flex flex-col leading-tight">
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      light ? "text-[#111113]" : "text-white"
                    )}
                  >
                    <bdi>{r.name}</bdi>
                  </span>
                  <span
                    className={cn(
                      "text-[11px]",
                      light
                        ? "text-[#71717a]"
                        : "text-[color:var(--color-silver-500)]"
                    )}
                  >
                    {reviewsAr.googleReview} · {relativeWhenAr(r.daysAgo)}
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
