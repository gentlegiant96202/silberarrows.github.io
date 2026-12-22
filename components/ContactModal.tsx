"use client";

import { useEffect } from "react";
import { X, Phone, MessageCircle, Check } from "lucide-react";
import { site } from "@/lib/site";
import { modalAr, siteAr } from "@/lib/content-ar";
import { LeadForm } from "@/components/LeadForm";
import type { LeadContext } from "@/lib/analytics";
import { offerWhatsAppHref } from "@/lib/offers";
import { useChatGPTWhatsAppHref } from "@/lib/chatgpt-landing";
import { cn } from "@/lib/utils";

export type ContactLocale = "en" | "ar";
export type ContactGateIntent = "quote" | "whatsapp" | "phone";

const STRINGS = {
  en: {
    live: "Live",
    title: {
      quote: "Get in Touch",
      whatsapp: "Connect on WhatsApp",
      phone: "Call SilberArrows",
    },
    sub: {
      quote:
        "Enter your details and we'll contact you shortly — plus unlock direct Call & WhatsApp.",
      whatsapp:
        "Enter your name and number to open a direct WhatsApp chat with our Mercedes-Benz advisors.",
      phone:
        "Enter your name and number to unlock our direct service phone line & WhatsApp.",
    },
    submit: {
      quote: "Submit request",
      whatsapp: "Continue to WhatsApp",
      phone: "Continue to Call",
    },
    unlockedEyebrow: "Details Received",
    unlockedTitle: "Reach Us Directly",
    unlockedSub:
      "Our Mercedes-Benz specialists have your request and will reach out shortly — or connect right now:",
    call: "Call",
    whatsapp: "Chat on WhatsApp",
    close: "Close",
    phoneLabel: site.phone,
    phoneTel: site.phoneTel,
    whatsappHref: site.whatsapp,
  },
  ar: {
    live: modalAr.live,
    title: {
      quote: modalAr.title,
      whatsapp: "تواصل عبر واتساب",
      phone: "اتصل بـ SilberArrows",
    },
    sub: {
      quote: modalAr.sub,
      whatsapp:
        "أدخل اسمك ورقم الواتساب للبدء بالمحادثة المباشرة مع فريق صيانة مرسيدس-بنز.",
      phone:
        "أدخل اسمك ورقمك للحصول على رقم الاتصال المباشر وواتساب فريق الصيانة.",
    },
    submit: {
      quote: modalAr.submit,
      whatsapp: "المتابعة إلى واتساب",
      phone: "المتابعة للاتصال",
    },
    unlockedEyebrow: "تم استلام الطلب",
    unlockedTitle: "تواصل معنا مباشرة",
    unlockedSub:
      "تم استلام بياناتك وسيتواصل معك أحد مستشارينا قريباً — أو تواصل معنا مباشرة الآن:",
    call: modalAr.call,
    whatsapp: "راسلنا على واتساب الآن",
    close: modalAr.close,
    phoneLabel: siteAr.phone,
    phoneTel: siteAr.phoneTel,
    whatsappHref: siteAr.whatsapp,
  },
} as const;

export function ContactModal({
  open,
  onClose,
  locale = "en",
  context = null,
  intent = "quote",
  whatsappHrefOverride = null,
  unlocked = false,
  onUnlock,
}: {
  open: boolean;
  onClose: () => void;
  locale?: ContactLocale;
  context?: LeadContext | null;
  intent?: ContactGateIntent;
  whatsappHrefOverride?: string | null;
  unlocked?: boolean;
  onUnlock: () => void;
}) {
  const t = STRINGS[locale];
  const rtl = locale === "ar";

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const baseWhatsappHref =
    whatsappHrefOverride ||
    (context && !rtl ? offerWhatsAppHref(context) : t.whatsappHref);

  const resolvedWhatsappHref = useChatGPTWhatsAppHref(
    baseWhatsappHref,
    !whatsappHrefOverride && !context
  );

  if (!open) return null;

  // Put whichever channel the user originally tapped first with the primary button style.
  const callFirst = intent === "phone";

  const whatsappBtn = (primary: boolean) => (
    <a
      key="whatsapp"
      href={resolvedWhatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        primary ? "btn-gradient h-14" : "btn-outline-cream h-12",
        "inline-flex w-full items-center justify-center gap-2.5 px-5 text-base"
      )}
    >
      <MessageCircle
        size={primary ? 20 : 18}
        strokeWidth={1.75}
        className={cn("shrink-0", !primary && "btn-icon")}
        aria-hidden
      />
      {t.whatsapp}
    </a>
  );

  const callBtn = (primary: boolean) => (
    <a
      key="call"
      href={t.phoneTel}
      className={cn(
        primary ? "btn-gradient h-14" : "btn-outline-cream h-12",
        "inline-flex w-full items-center justify-center gap-2.5 px-5 text-base"
      )}
    >
      <Phone
        size={primary ? 20 : 18}
        strokeWidth={1.75}
        className={cn("shrink-0", !primary && "btn-icon")}
        aria-hidden
      />
      <span>
        {t.call} <span dir="ltr">{t.phoneLabel}</span>
      </span>
    </a>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-title"
      lang={rtl ? "ar" : undefined}
      dir={rtl ? "rtl" : "ltr"}
      className={cn(
        "fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4",
        rtl && "font-arabic"
      )}
    >
      <div
        className="absolute inset-0 bg-black/80 lg:bg-black/70 lg:backdrop-blur-md"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md border border-white/10 bg-[#111113] ring-silver p-7 anim-rise">
        <button
          aria-label={t.close}
          onClick={onClose}
          className="absolute top-4 end-4 p-1.5 text-[color:var(--color-silver-300)] hover:text-white hover:bg-white/10 transition"
        >
          <X size={18} />
        </button>

        {unlocked ? (
          <div>
            <div className="mb-3 flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
                <Check size={15} strokeWidth={2.2} aria-hidden />
              </span>
              <span
                className={cn(
                  "text-xs text-emerald-300",
                  !rtl && "uppercase tracking-[0.2em]"
                )}
              >
                {t.unlockedEyebrow}
              </span>
            </div>

            <h3
              id="contact-title"
              className="text-display text-3xl font-normal leading-[1.08] text-cream"
            >
              {t.unlockedTitle}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[color:var(--color-silver-400)]">
              {t.unlockedSub}
            </p>

            {/* Unlocked direct links intentionally do NOT re-fire ad conversions:
                the verified Lead conversion already fired once on form submit. */}
            <div className="mt-6 space-y-3">
              {callFirst ? (
                <>
                  {callBtn(true)}
                  {whatsappBtn(false)}
                </>
              ) : (
                <>
                  {whatsappBtn(true)}
                  {callBtn(false)}
                </>
              )}
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.7)] animate-pulse" />
              <span
                className={cn(
                  "text-xs text-emerald-300",
                  !rtl && "uppercase tracking-[0.2em]"
                )}
              >
                {t.live}
              </span>
            </div>

            <h3
              id="contact-title"
              className="text-display text-3xl font-normal leading-[1.08] text-cream"
            >
              {t.title[intent]}
            </h3>
            <p className="mt-1 text-sm text-[color:var(--color-silver-400)]">
              {t.sub[intent]}
            </p>

            <LeadForm
              locale={locale}
              context={context}
              intent={intent}
              idPrefix="modal"
              submitLabel={t.submit[intent]}
              onSuccess={() => onUnlock()}
              className="mt-6"
            />
          </div>
        )}
      </div>
    </div>
  );
}
