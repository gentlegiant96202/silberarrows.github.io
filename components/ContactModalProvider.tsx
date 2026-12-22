"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import {
  ContactModal,
  type ContactGateIntent,
  type ContactLocale,
} from "@/components/ContactModal";
import type { LeadContext } from "@/lib/analytics";
import { trackOfferSelect } from "@/lib/analytics";
import { getOfferByPath, offerLeadContext } from "@/lib/offers";

const UNLOCK_STORAGE_KEY = "_sa_contact_unlocked";

export type OpenContactGateOptions = {
  intent?: ContactGateIntent;
  whatsappHref?: string | null;
  context?: LeadContext | null;
};

type Ctx = {
  open: boolean;
  unlocked: boolean;
  /** Offer / campaign context attached to the current modal session, if any. */
  context: LeadContext | null;
  /**
   * Open the generic contact form. Safe to pass straight to `onClick` — the
   * event argument is ignored. On an offer page the offer is still attached.
   */
  openModal: () => void;
  /**
   * Open the gated Call / WhatsApp modal with explicit intent (and optional
   * pre-filled WhatsApp URL). After submitting Name & WhatsApp once in this
   * session, subsequent opens reveal the direct Call & WhatsApp buttons right away.
   */
  openContactGate: (opts?: OpenContactGateOptions) => void;
  /**
   * Open the form with an offer context. The context is sent with the lead
   * (Supabase `offer` / `intent`, Meta `content_ids`, CRM webhook) and drives
   * offer-specific copy inside the modal.
   */
  openModalWith: (context: LeadContext) => void;
  closeModal: () => void;
};

const ContactModalContext = createContext<Ctx | null>(null);

export function useContactModal() {
  const ctx = useContext(ContactModalContext);
  if (!ctx) throw new Error("useContactModal must be used within provider");
  return ctx;
}

export function ContactModalProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [context, setContext] = useState<LeadContext | null>(null);
  const [intent, setIntent] = useState<ContactGateIntent>("quote");
  const [whatsappHrefOverride, setWhatsappHrefOverride] = useState<string | null>(
    null
  );
  const [unlocked, setUnlocked] = useState(false);
  const pathname = usePathname();

  // Restore unlocked state for the current browsing session so visitors who
  // already submitted their Name & WhatsApp aren't gated a second time.
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(UNLOCK_STORAGE_KEY) === "1") {
        setUnlocked(true);
      }
    } catch {
      /* ignore private-mode storage errors */
    }
  }, []);

  // The provider lives in the root layout, so it derives the locale from the
  // route: everything under /ar gets the Arabic (RTL) form.
  const locale: ContactLocale =
    pathname === "/ar" || pathname?.startsWith("/ar/") ? "ar" : "en";

  const pageOffer = useMemo(() => getOfferByPath(pathname), [pathname]);

  const openContactGate = useCallback(
    (opts?: OpenContactGateOptions) => {
      const nextIntent = opts?.intent ?? "quote";
      setIntent(nextIntent);
      setWhatsappHrefOverride(opts?.whatsappHref ?? null);
      if (opts?.context !== undefined) {
        setContext(opts.context);
      } else {
        setContext(
          pageOffer ? offerLeadContext(pageOffer, `site-${nextIntent}`) : null
        );
      }
      setOpen(true);
    },
    [pageOffer]
  );

  const openModal = useCallback(() => {
    openContactGate({ intent: "quote" });
  }, [openContactGate]);

  const openModalWith = useCallback((next: LeadContext) => {
    setIntent("quote");
    setWhatsappHrefOverride(null);
    setContext(next);
    setOpen(true);
    trackOfferSelect(next, "modal");
  }, []);

  const closeModal = useCallback(() => {
    setOpen(false);
    setContext(null);
    setWhatsappHrefOverride(null);
  }, []);

  const handleUnlock = useCallback(() => {
    setUnlocked(true);
    try {
      window.sessionStorage.setItem(UNLOCK_STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
  }, []);

  // Navigating away resets any per-page offer context / override.
  useEffect(() => {
    setContext(null);
    setWhatsappHrefOverride(null);
  }, [pathname]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const value = useMemo(
    () => ({
      open,
      unlocked,
      context,
      openModal,
      openContactGate,
      openModalWith,
      closeModal,
    }),
    [open, unlocked, context, openModal, openContactGate, openModalWith, closeModal]
  );

  return (
    <ContactModalContext.Provider value={value}>
      {children}
      <ContactModal
        open={open}
        onClose={closeModal}
        locale={locale}
        context={context}
        intent={intent}
        whatsappHrefOverride={whatsappHrefOverride}
        unlocked={unlocked}
        onUnlock={handleUnlock}
      />
    </ContactModalContext.Provider>
  );
}
