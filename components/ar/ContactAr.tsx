"use client";

import { MapPin, MessageCircle, Phone, Clock, Navigation, ExternalLink } from "lucide-react";
import { contactAr, siteAr } from "@/lib/content-ar";
import { site } from "@/lib/site";
import { SectionHeaderAr } from "@/components/ar/SectionHeaderAr";
import { GoogleLocatorMap } from "@/components/GoogleLocatorMap";
import { useContactModal } from "@/components/ContactModalProvider";
import { cn } from "@/lib/utils";

export function ContactAr({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const { openContactGate } = useContactModal();
  const light = tone === "light";

  return (
    <section
      className={cn(
        "relative py-20 md:py-28",
        light ? "band-light" : "border-t border-white/[0.06]"
      )}
    >
      <div className="container-page">
        <div className="reveal">
          <SectionHeaderAr
            tone={tone}
            eyebrow={contactAr.eyebrow}
            title={contactAr.title}
            intro={contactAr.intro}
          />
        </div>

        <div className="mt-12 grid gap-5 md:mt-16 lg:grid-cols-12 lg:gap-6">
          {/* ── Speak with us ─────────────────────────────────────────── */}
          <div
            className={cn(
              "reveal relative flex flex-col overflow-hidden rounded-3xl p-6 sm:p-8 md:p-10 lg:col-span-5",
              light ? "surface-light" : "surface"
            )}
          >
            {!light && (
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[color:var(--color-platinum)] to-transparent" />
            )}
            <div className="flex items-center gap-3">
              <p
                className={cn(
                  "text-[12px] font-semibold",
                  light ? "text-[#52525b]" : "text-silver-shine"
                )}
              >
                {contactAr.cardEyebrow}
              </p>
            </div>
            <h3
              className={cn(
                "mt-4 text-2xl font-semibold md:text-3xl",
                light ? "text-[#111113]" : "text-white"
              )}
            >
              {contactAr.cardTitle}
            </h3>
            <p
              className={cn(
                "mt-3 text-sm leading-relaxed md:text-[15px]",
                light
                  ? "text-[#4a4a52]"
                  : "text-[color:var(--color-silver-400)]"
              )}
            >
              {contactAr.cardBody}
            </p>

            <div className="mt-7 grid gap-3">
              <button
                type="button"
                onClick={() => openContactGate({ intent: "whatsapp" })}
                className={cn(
                  light ? "btn-obsidian" : "btn-silver",
                  "flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold"
                )}
              >
                <MessageCircle size={16} /> {contactAr.callOrWhatsapp}
              </button>
              <button
                type="button"
                onClick={() => openContactGate({ intent: "phone" })}
                className={cn(
                  light ? "btn-outline-dark" : "btn-ghost",
                  "flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold"
                )}
              >
                <Phone size={14} /> <span dir="ltr">{siteAr.phone}</span>
              </button>
            </div>

            <div
              className={cn(
                "mt-8 border-t text-sm",
                light
                  ? "divide-y divide-black/[0.08] border-black/[0.08] text-[#4a4a52]"
                  : "divide-y divide-white/[0.06] border-white/[0.06] text-[color:var(--color-silver-400)]"
              )}
            >
              <div className="flex items-start gap-3 py-3.5">
                <MapPin
                  size={16}
                  className={cn(
                    "mt-0.5 shrink-0",
                    light
                      ? "text-[#111113]"
                      : "text-[color:var(--color-silver-300)]"
                  )}
                />
                <a
                  href={`${site.googleMaps.profile}&hl=ar`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "transition",
                    light ? "hover:text-[#111113]" : "hover:text-white"
                  )}
                >
                  {siteAr.address.line1}،
                  <br />
                  {siteAr.address.line2}
                </a>
              </div>
              <div className="flex items-start gap-3 py-3.5">
                <Clock
                  size={16}
                  className={cn(
                    "mt-0.5 shrink-0",
                    light
                      ? "text-[#111113]"
                      : "text-[color:var(--color-silver-300)]"
                  )}
                />
                <span>{siteAr.hours}</span>
              </div>
            </div>
          </div>

          {/* ── Workshop map (Google Maps Locator Plus) ───────────────── */}
          <div
            className={cn(
              "reveal relative flex flex-col overflow-hidden rounded-3xl lg:col-span-7",
              light ? "surface-light" : "surface ring-chrome"
            )}
          >
            <GoogleLocatorMap
              lang="ar"
              title={contactAr.mapTitle}
              className="min-h-[420px] w-full flex-1 sm:min-h-[450px]"
            />

            <div
              className={cn(
                "flex flex-col gap-4 border-t px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7",
                light
                  ? "border-black/[0.08] bg-white"
                  : "border-white/[0.08] bg-[color:var(--color-ink-900)]"
              )}
            >
              <div>
                <p
                  className={cn(
                    "text-[12px]",
                    light
                      ? "text-[#52525b]"
                      : "text-[color:var(--color-silver-300)]"
                  )}
                >
                  {contactAr.visit}
                </p>
                <h3
                  className={cn(
                    "mt-1 text-xl font-semibold md:text-2xl",
                    light ? "text-[#111113]" : "text-white"
                  )}
                >
                  {siteAr.address.line1}
                </h3>
                <p
                  className={cn(
                    "mt-0.5 text-sm",
                    light
                      ? "text-[#52525b]"
                      : "text-[color:var(--color-silver-400)]"
                  )}
                >
                  {siteAr.address.line2}، {siteAr.address.country}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={`${site.googleMaps.profile}&hl=ar`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    light ? "btn-outline-dark" : "btn-ghost",
                    "inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold"
                  )}
                >
                  <ExternalLink size={13} /> {contactAr.viewOnMaps}
                </a>
                <a
                  href={`${site.googleMaps.directions}&hl=ar`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    light ? "btn-obsidian" : "btn-silver",
                    "inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold"
                  )}
                >
                  <Navigation size={13} /> {contactAr.directions}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
