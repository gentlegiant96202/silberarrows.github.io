"use client";

import { MapPin, MessageCircle, Phone, Clock, Navigation, ExternalLink } from "lucide-react";
import { site } from "@/lib/site";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { GoogleLocatorMap } from "@/components/GoogleLocatorMap";
import { useContactModal } from "@/components/ContactModalProvider";
import { cn } from "@/lib/utils";

export function Contact({
  showHeader = true,
  showDirectContact = true,
  tone = "dark",
  className,
}: {
  showHeader?: boolean;
  /** Phone CTA + "Call or WhatsApp" wording. Off on form-only offer pages. */
  showDirectContact?: boolean;
  tone?: "dark" | "light";
  className?: string;
}) {
  const { openModal, openContactGate } = useContactModal();
  const CardHeading = showHeader ? "h3" : "h2";
  const isLight = tone === "light";

  return (
    <section
      className={cn(
        "section-band py-20 md:py-28",
        isLight ? "band-light" : "band-dark",
        className
      )}
    >
      <div className="container-page">
        {showHeader && (
          <div className="reveal">
            <SectionHeader
              variant="split"
              tone={tone}
              eyebrow="Contact"
              title="Contact Us"
              intro="Get in touch with Dubai's trusted Mercedes-Benz specialists."
            />
          </div>
        )}

        <div
          className={cn(
            "grid gap-5 lg:grid-cols-12 lg:gap-6",
            showHeader && "mt-12 md:mt-16"
          )}
        >
          {/* ── Speak with us ─────────────────────────────────────────── */}
          <div
            className={cn(
              "reveal relative flex flex-col overflow-hidden rounded-3xl p-6 sm:p-8 md:p-10 lg:col-span-5",
              isLight ? "surface-light" : "surface"
            )}
          >
            {!isLight && (
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[color:var(--color-platinum)] to-transparent" />
            )}
            <div className="flex items-center gap-3">
              <p
                className={cn(
                  "text-[0.6875rem] font-semibold uppercase tracking-[0.32em]",
                  isLight ? "text-[#52525b]" : "text-silver-shine"
                )}
              >
                Get in Touch
              </p>
            </div>
            <CardHeading
              className={cn(
                "text-display mt-4 text-3xl font-normal leading-[1.08] md:text-4xl",
                isLight ? "text-[#111113]" : "text-cream"
              )}
            >
              Speak with a specialist
            </CardHeading>
            <p
              className={cn(
                "mt-3 text-sm leading-relaxed md:text-[0.9375rem]",
                isLight
                  ? "text-[#4a4a52]"
                  : "text-[color:var(--color-silver-400)]"
              )}
            >
              Speak directly with our Mercedes-Benz specialists for expert
              advice and service booking.
            </p>

            <div className="mt-7 grid gap-3">
              <button
                type="button"
                onClick={() =>
                  showDirectContact
                    ? openContactGate({ intent: "whatsapp" })
                    : openModal()
                }
                className={cn(
                  "flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold uppercase tracking-[0.16em]",
                  isLight ? "btn-obsidian" : "btn-silver"
                )}
              >
                <MessageCircle size={16} />{" "}
                {showDirectContact ? "Call or WhatsApp Us" : "Send an Enquiry"}
              </button>
              {showDirectContact && (
                <button
                  type="button"
                  onClick={() => openContactGate({ intent: "phone" })}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold uppercase tracking-[0.16em]",
                    isLight ? "btn-outline-dark" : "btn-ghost"
                  )}
                >
                  <Phone size={14} /> {site.phone}
                </button>
              )}
            </div>

            <div
              className={cn(
                "mt-8 divide-y border-t text-sm",
                isLight
                  ? "divide-black/[0.07] border-black/[0.08] text-[#4a4a52]"
                  : "divide-white/[0.06] border-white/[0.06] text-[color:var(--color-silver-400)]"
              )}
            >
              <div className="flex items-start gap-3 py-3.5">
                <MapPin
                  size={16}
                  className={cn(
                    "mt-0.5 shrink-0",
                    isLight
                      ? "text-[#111113]"
                      : "text-[color:var(--color-silver-300)]"
                  )}
                />
                <a
                  href={site.googleMaps.profile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "transition",
                    isLight ? "hover:text-[#111113]" : "hover:text-white"
                  )}
                >
                  {site.address.line1},
                  <br />
                  {site.address.line2}
                </a>
              </div>
              <div className="flex items-start gap-3 py-3.5">
                <Clock
                  size={16}
                  className={cn(
                    "mt-0.5 shrink-0",
                    isLight
                      ? "text-[#111113]"
                      : "text-[color:var(--color-silver-300)]"
                  )}
                />
                <span className="inline-flex items-center gap-2">
                  <span className="live-dot shrink-0" aria-hidden />
                  <span>{site.hours}</span>
                </span>
              </div>
            </div>
          </div>

          {/* ── Workshop map (Google Maps Locator Plus) ───────────────── */}
          <div
            className={cn(
              "reveal relative flex flex-col overflow-hidden rounded-3xl lg:col-span-7",
              isLight ? "surface-light" : "surface ring-chrome"
            )}
          >
            <GoogleLocatorMap
              lang="en"
              title="SilberArrows - Mercedes-Benz Service Centre location map"
              className="min-h-[26rem] w-full flex-1 sm:min-h-[28rem]"
            />

            <div
              className={cn(
                "flex flex-col gap-4 border-t px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7",
                isLight
                  ? "border-black/[0.08] bg-white"
                  : "border-white/[0.08] bg-[color:var(--color-ink-900)]"
              )}
            >
              <div>
                <p
                  className={cn(
                    "text-[0.6875rem] uppercase tracking-[0.22em]",
                    isLight
                      ? "text-[#52525b]"
                      : "text-[color:var(--color-silver-300)]"
                  )}
                >
                  Visit Our Workshop
                </p>
                <CardHeading
                  className={cn(
                    "text-display mt-1 text-xl font-normal leading-[1.12] md:text-2xl",
                    isLight ? "text-[#111113]" : "text-cream"
                  )}
                >
                  {site.address.line1}
                </CardHeading>
                <p
                  className={cn(
                    "mt-0.5 text-sm",
                    isLight
                      ? "text-[#4a4a52]"
                      : "text-[color:var(--color-silver-400)]"
                  )}
                >
                  {site.address.line2}, {site.address.country}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={site.googleMaps.profile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]",
                    isLight ? "btn-outline-dark" : "btn-ghost"
                  )}
                >
                  <ExternalLink size={13} /> Google Maps
                </a>
                <a
                  href={site.googleMaps.directions}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]",
                    isLight ? "btn-obsidian" : "btn-silver"
                  )}
                >
                  <Navigation size={13} /> Get Directions
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
