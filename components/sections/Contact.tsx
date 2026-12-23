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
  className,
}: {
  showHeader?: boolean;
  /** Phone CTA + "Call or WhatsApp" wording. Off on form-only offer pages. */
  showDirectContact?: boolean;
  className?: string;
}) {
  const { openModal, openContactGate } = useContactModal();
  const CardHeading = showHeader ? "h3" : "h2";
  return (
    <section
      className={cn(
        "section-band py-20 md:py-28",
        className
      )}
    >
      <div className="container-page">
        {showHeader && (
          <div className="reveal">
            <SectionHeader
              variant="split"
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
          <div className="reveal surface relative flex flex-col overflow-hidden p-6 sm:p-8 md:p-10 lg:col-span-5">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[color:var(--color-platinum)] to-transparent" />
            <div className="flex items-center gap-3">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.32em] text-silver-shine">
                Get in Touch
              </p>
            </div>
            <CardHeading className="text-display mt-4 text-3xl font-normal leading-[1.08] text-cream md:text-4xl">
              Speak with a specialist
            </CardHeading>
            <p className="mt-3 text-sm leading-relaxed text-[color:var(--color-silver-400)] md:text-[0.9375rem]">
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
                className="btn-silver flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold uppercase tracking-[0.16em]"
              >
                <MessageCircle size={16} />{" "}
                {showDirectContact ? "Call or WhatsApp Us" : "Send an Enquiry"}
              </button>
              {showDirectContact && (
                <button
                  type="button"
                  onClick={() => openContactGate({ intent: "phone" })}
                  className="btn-ghost flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold uppercase tracking-[0.16em]"
                >
                  <Phone size={14} /> {site.phone}
                </button>
              )}
            </div>

            <div className="mt-8 divide-y divide-white/[0.06] border-t border-white/[0.06] text-sm text-[color:var(--color-silver-400)]">
              <div className="flex items-start gap-3 py-3.5">
                <MapPin
                  size={16}
                  className="mt-0.5 shrink-0 text-[color:var(--color-silver-300)]"
                />
                <a
                  href={site.googleMaps.profile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-white"
                >
                  {site.address.line1},
                  <br />
                  {site.address.line2}
                </a>
              </div>
              <div className="flex items-start gap-3 py-3.5">
                <Clock
                  size={16}
                  className="mt-0.5 shrink-0 text-[color:var(--color-silver-300)]"
                />
                <span>{site.hours}</span>
              </div>
            </div>
          </div>

          {/* ── Workshop map (Google Maps Locator Plus) ───────────────── */}
          <div className="reveal surface ring-chrome relative flex flex-col overflow-hidden lg:col-span-7">
            <GoogleLocatorMap
              lang="en"
              title="SilberArrows - Mercedes-Benz Service Centre location map"
              className="min-h-[22rem] w-full flex-1 sm:min-h-[25rem]"
            />

            <div className="flex flex-col gap-4 border-t border-white/[0.08] bg-[color:var(--color-ink-900)] px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <div>
                <p className="text-[0.6875rem] uppercase tracking-[0.22em] text-[color:var(--color-silver-300)]">
                  Visit Our Workshop
                </p>
                <CardHeading className="text-display mt-1 text-xl font-normal leading-[1.12] text-cream md:text-2xl">
                  {site.address.line1}
                </CardHeading>
                <p className="mt-0.5 text-sm text-[color:var(--color-silver-400)]">
                  {site.address.line2}, {site.address.country}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={site.googleMaps.profile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]"
                >
                  <ExternalLink size={13} /> Google Maps
                </a>
                <a
                  href={site.googleMaps.directions}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-silver inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]"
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
