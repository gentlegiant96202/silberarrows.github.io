"use client";

import { usePathname } from "next/navigation";
import { Phone, MessageCircle } from "lucide-react";
import { useContactModal } from "@/components/ContactModalProvider";
import { isOfferDetailPath } from "@/lib/offers";

/**
 * Sticky bottom bar on phones/tablets. Shows Call and WhatsApp buttons; both
 * open the Name + WhatsApp modal first, then immediately unlock direct Call &
 * WhatsApp links inside the modal (no re-gating within the same session).
 *
 * Offer pages render their own form-only bar (OfferMobileBar) instead.
 */
export function MobileContactBar() {
  const { open, openContactGate } = useContactModal();
  const pathname = usePathname();

  if (isOfferDetailPath(pathname)) return null;

  return (
    <div
      role="region"
      aria-label="Contact"
      aria-hidden={open ? true : undefined}
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-cream/10 bg-[#0c0b0b]/95"
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cream/30 to-transparent" />
      <div className="container-page grid grid-cols-2 gap-2.5 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]">
        <button
          type="button"
          onClick={() => openContactGate({ intent: "phone" })}
          className="btn-gradient inline-flex h-12 items-center justify-center gap-2.5 px-4 text-base"
        >
          <Phone size={20} strokeWidth={1.75} className="shrink-0" aria-hidden />
          Call
        </button>
        <button
          type="button"
          onClick={() => openContactGate({ intent: "whatsapp" })}
          className="btn-outline-cream inline-flex h-12 items-center justify-center gap-2.5 px-4 text-base"
        >
          <MessageCircle
            size={20}
            strokeWidth={1.75}
            className="btn-icon shrink-0"
            aria-hidden
          />
          WhatsApp
        </button>
      </div>
    </div>
  );
}
