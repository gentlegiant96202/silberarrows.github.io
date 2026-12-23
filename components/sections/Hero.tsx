import { Fragment } from "react";
import { BadgePercent } from "lucide-react";
import {
  BrakeDiscIcon,
  CarIcon,
  CertificateIcon,
  DiagnosticsIcon,
  LaurelIcon,
  MedalIcon,
  RecoveryTruckIcon,
  ShieldCheckIcon,
} from "@/components/icons/TrustIcons";
import { HeroActions } from "@/components/sections/HeroActions";
import {
  HeroCarousel,
  type HeroCarouselImage,
} from "@/components/sections/HeroCarousel";
import {
  HeroTrustStrip,
  splitTwoLines,
  type HeroTrustItem,
} from "@/components/sections/HeroTrustStrip";
import { site } from "@/lib/site";
import type { HeroTitleLine } from "@/lib/content";
import { cn, preserveBrandWrap } from "@/lib/utils";

/**
 * The 10 visible foreground facility photos from the 2026 Facility Guide
 * in exact PDF page & top-to-bottom order (100% original color, zero scrim):
 * Page 1 (Our Facility) → Page 2 (Arrival & Forecourt) → Page 3 (The Workshop)
 * → Page 4 (Reception & Showroom).
 */
const facilitySlides: HeroCarouselImage[] = [
  {
    src: "/assets/images/hero/facility/01-facility-cover-1.jpg",
    alt: "SilberArrows Mercedes-Benz Service Centre on Al Manara Street, Al Quoz 1, Dubai.",
  },
  {
    src: "/assets/images/hero/facility/02-facility-cover-2.jpg",
    alt: "SilberArrows Al Quoz facility exterior and workshop frontage.",
  },
  {
    src: "/assets/images/hero/facility/03-arrival-forecourt-1.jpg",
    alt: "SilberArrows arrival and customer vehicle drop-off forecourt in Al Quoz.",
  },
  {
    src: "/assets/images/hero/facility/04-arrival-forecourt-2.jpg",
    alt: "SilberArrows shaded service arrival bay and signage in Dubai.",
  },
  {
    src: "/assets/images/hero/facility/05-arrival-forecourt-3.jpg",
    alt: "Mercedes-Benz vehicles staged at the SilberArrows Al Quoz forecourt.",
  },
  {
    src: "/assets/images/hero/07-workshop-bays-orig.jpg",
    alt: "SilberArrows Al Quoz Mercedes-Benz service workshop with dedicated bays and lifts servicing E-Class, S-Class, GLS, and G-Class vehicles.",
    objectPosition: "66% center",
  },
  {
    src: "/assets/images/hero/facility/07-workshop-2.jpg",
    alt: "Panoramic view of the SilberArrows multi-bay Mercedes-Benz service workshop.",
  },
  {
    src: "/assets/images/hero/facility/08-workshop-3.jpg",
    alt: "Clean, climate-controlled SilberArrows workshop floor servicing Mercedes-Benz vehicles.",
  },
  {
    src: "/assets/images/hero/facility/09-reception-lounge.jpg",
    alt: "SilberArrows customer reception lounge with hospitality bar and seating.",
    objectPosition: "center 55%",
  },
  {
    src: "/assets/images/hero/facility/10-reception-showroom.jpg",
    alt: "SilberArrows reception and Mercedes-Benz showroom waiting area in Al Quoz, Dubai.",
  },
];

type HeroProps = {
  /** Optional eyebrow above the headline. Homepage renders none; landing
   *  pages pass their keyword line. */
  tagline?: string;
  titleParts?: HeroTitleLine[];
  subtitle?: string;
  badges?: string[];
};

// Two balanced lines (25 / 23 chars). The font size is fitted to the copy
// column at every breakpoint (see `headlineFit`), so it stays two lines on
// every phone width rather than wrapping into a four-line stack.
const defaultTitle: HeroTitleLine[] = [
  [{ text: "Independent" }, { text: "Mercedes-Benz", highlight: true }],
  [{ text: "Service Centre in Dubai" }],
];

const defaultSubtitle =
  "Exclusively servicing Mercedes-Benz only. Our trusted name ensures a service record from us retains your vehicle's value.";

/**
 * Corporate A Regular averages ~0.47em per character (measured from the
 * font's advance widths). 14% headroom absorbs kerning, the page gutter
 * when cqi falls back to the viewport, and optical overflow of the serifs.
 */
const HEADLINE_EM_PER_CHAR = 0.47;
const HEADLINE_FIT_HEADROOM = 1.18;

function lineText(line: HeroTitleLine): string {
  return line.map((s) => s.text).join(" ");
}

/**
 * Font size at which the longest headline line exactly fills the copy block
 * (`100cqi` = the block's inline size; the block is a CSS container). Used
 * as the upper bound of `min(<breakpoint size>, fit)` so the headline never
 * wraps mid-line from `sm` up, while short titles keep the full breakpoint size.
 */
function headlineFit(lines: HeroTitleLine[]): string {
  const longest = Math.max(1, ...lines.map((l) => lineText(l).length));
  const em = longest * HEADLINE_EM_PER_CHAR * HEADLINE_FIT_HEADROOM;
  return `calc(100cqi / ${em.toFixed(2)})`;
}

/**
 * "15+" + "Years Experience" → ["15+ Years", "Experience"]: the value shares
 * the first line with the label's first word, in the same weight as the rest
 * of the strip.
 */
function statLines(value: string, label: string): HeroTrustItem["lines"] {
  const [first, ...rest] = label.trim().split(/\s+/);
  return [`${value} ${first}`, rest.join(" ")];
}

/**
 * Trust points along the hero's base. Six fixed items plus the page's
 * badges (2 on the homepage, up to 3 on landing pages) fill the row.
 */
function trustItems(badges: string[]): HeroTrustItem[] {
  const badgeIcons = [ShieldCheckIcon, RecoveryTruckIcon, CertificateIcon] as const;
  const [years, vehicles] = site.stats;
  return [
    { icon: LaurelIcon, lines: ["Established", String(site.established)] },
    { icon: MedalIcon, lines: statLines(years.value, years.label) },
    { icon: CarIcon, lines: statLines(vehicles.value, vehicles.label) },
    { icon: BrakeDiscIcon, lines: ["Mercedes-Benz", "Genuine Parts"] },
    { icon: DiagnosticsIcon, lines: ["XENTRY", "Diagnostics"] },
    { icon: CertificateIcon, lines: ["Factory-Trained", "Technicians"] },
    ...badges.map((b, i) => ({
      icon: badgeIcons[i % badgeIcons.length],
      lines: splitTwoLines(b),
    })),
  ];
}

export function Hero({
  tagline,
  titleParts = defaultTitle,
  subtitle = defaultSubtitle,
  badges = site.badges,
}: HeroProps) {
  return (
    <section
      className="relative isolate overflow-x-clip border-b border-white/[0.06]"
      style={{
        background:
          "linear-gradient(135deg, #070708 0%, #141519 42%, #1b1d23 68%, #0b0b0d 100%)",
      }}
    >
      {/* Multi-layered studio depth atmosphere (never overlays the photo):
          1) Architectural directional key-light behind the workshop frame and
             softer warm-platinum fill behind the display headline.
          2) Diagonal metallic sheen for showroom depth.
          3) Faint brushed-silver geometric grid + obsidian ground fade into the
             trust strip and following section. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 62% 66% at 75% 42%, rgba(229, 231, 238, 0.16) 0%, rgba(176, 182, 194, 0.06) 40%, transparent 70%), radial-gradient(ellipse 52% 54% at 15% 24%, rgba(251, 248, 243, 0.09) 0%, rgba(212, 212, 216, 0.03) 45%, transparent 70%), linear-gradient(125deg, rgba(255, 255, 255, 0.035) 0%, transparent 36%, rgba(255, 255, 255, 0.02) 64%, rgba(0, 0, 0, 0.48) 100%)",
        }}
      />
      <div
        aria-hidden
        className="hero-geo-depth pointer-events-none absolute inset-0 -z-10 opacity-85"
      />
      {/* Blend cleanly out of the black sticky header and ground the trust strip */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-24 bg-gradient-to-b from-[#070708]/90 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[#0c0b0b] via-[#0c0b0b]/65 to-transparent"
      />

      {/* Editorial asymmetric two-column hero:
          Mobile (< lg): headline, offer, and all CTAs sit cleanly at the top,
          followed directly below by the unobstructed original-color workshop
          photograph and the trust strip.
          Desktop (lg+): obsidian copy column on the left paired with a larger
          architectural brushed-platinum photo stage on the right. */}
      <div className="container-page relative z-10 flex min-w-0 flex-col justify-between pt-7 pb-8 sm:pt-9 md:pb-10 lg:min-h-[min(calc(100svh-7rem),54rem)] lg:pt-10 lg:pb-9 xl:pt-12">
        <div className="grid min-w-0 flex-1 grid-cols-1 items-center gap-7 sm:gap-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.14fr)] lg:gap-11 xl:gap-14">
          {/* ── Copy block (first on mobile AND left on desktop) ────── */}
          <div className="@container min-w-0 w-full">
            {tagline && (
              <div className="anim-fade mb-4 flex items-center gap-3 lg:mb-5">
                <span
                  aria-hidden
                  className="h-px w-8 shrink-0 bg-gradient-to-r from-[#e5e4e2]/80 to-transparent"
                />
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.26em] text-silver-shine">
                  {tagline}
                </p>
              </div>
            )}

            <h1
              className="anim-rise text-display font-display font-normal text-cream text-[length:min(2.35rem,var(--hero-title-fit))] sm:text-[length:min(3.15rem,var(--hero-title-fit))] md:text-[length:min(3.65rem,var(--hero-title-fit))] lg:text-[length:min(3.25rem,var(--hero-title-fit))] xl:text-[length:min(3.85rem,var(--hero-title-fit))] 2xl:text-[length:min(4.35rem,var(--hero-title-fit))]"
              style={
                {
                  "--hero-title-fit": headlineFit(titleParts),
                  lineHeight: 1.1,
                } as React.CSSProperties
              }
            >
              {titleParts.map((line, i) => (
                <span
                  key={i}
                  className="block"
                  style={
                    { animationDelay: `${0.05 * i}s` } as React.CSSProperties
                  }
                >
                  {line.map((seg, j) => (
                    <Fragment key={j}>
                      {j > 0 && " "}
                      <span
                        className={cn(
                          // Single tokens (e.g. "Mercedes-Benz") must not
                          // break at the hyphen; Corporate A has no U+2011.
                          !seg.text.includes(" ") && "whitespace-nowrap",
                          seg.highlight && "text-hero-accent"
                        )}
                      >
                        {seg.text}
                      </span>
                    </Fragment>
                  ))}
                </span>
              ))}
            </h1>

            <p className="anim-rise mt-4 max-w-xl text-base leading-relaxed text-cream/80 md:mt-5 md:text-lg lg:mt-6">
              {preserveBrandWrap(subtitle)}
            </p>

            <div className="anim-rise mt-4 flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 lg:mt-6">
              <p className="hero-offer-chip inline-flex max-w-full items-center gap-2.5 rounded-full px-4 py-2 text-sm text-cream/90">
                <BadgePercent
                  size={16}
                  className="shrink-0 text-whatsapp"
                  aria-hidden
                />
                <span>
                  <span className="font-bold text-whatsapp">20% OFF</span> your
                  first Minor or Major Service
                </span>
              </p>
              <p className="text-xs text-cream/55 sm:text-sm">
                Limited slots this month · New customers only. T&amp;Cs apply.
              </p>
            </div>

            <HeroActions />
          </div>

          {/* ── Architectural Facility Slideshow Stage (100% original color) ── */}
          <div className="anim-rise min-w-0 w-full">
            <div className="relative p-1.5 sm:p-2 bg-gradient-to-br from-white/[0.08] via-white/[0.02] to-transparent border border-white/[0.12] shadow-[0_36px_90px_-28px_rgba(0,0,0,0.95)]">
              {/* Subtle top metallic hairline sheen on the architectural frame */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
              />

              <div className="relative aspect-[16/10] w-full overflow-hidden bg-black lg:aspect-[15/10]">
                <HeroCarousel
                  images={facilitySlides}
                  intervalMs={2000}
                  transitionMs={450}
                  sizes="(min-width: 1024px) 54vw, 100vw"
                  quality={90}
                  pauseOnHover={false}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── Trust strip ────────────────────────────────────────────── */}
        <div className="mt-8 md:mt-10 lg:mt-10">
          <div
            aria-hidden
            className="h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent"
          />
          <HeroTrustStrip
            items={trustItems(badges)}
            className="anim-rise pt-6 md:pt-7"
          />
        </div>
      </div>
    </section>
  );
}
