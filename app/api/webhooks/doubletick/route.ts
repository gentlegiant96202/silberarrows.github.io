import { NextRequest, NextResponse } from "next/server";
import { getDoubleTickConfig } from "@/lib/doubletick";
import {
  enrollLeadInNurture,
  findRecentNurtureRun,
  markPhoneReplied,
} from "@/lib/nurture";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function extractInboundText(payload: Record<string, unknown>): string {
  const msg = payload?.message as Record<string, unknown> | undefined;
  const raw =
    (typeof msg?.text === "string" && msg.text) ||
    (typeof msg?.body === "string" && msg.body) ||
    (typeof msg?.caption === "string" && msg.caption) ||
    (typeof payload?.text === "string" && payload.text) ||
    "";
  return raw.trim();
}

/**
 * Matches our website WhatsApp prefilled enquiry message (EN or AR),
 * allowing minor edits or extra text the customer appends after it.
 *
 * EN: "Hello SilberArrows, I have an enquiry regarding my Mercedes-Benz."
 * AR: "مرحباً SilberArrows، لدي استفسار بخصوص سيارتي مرسيدس-بنز."
 */
function matchesWebsiteWhatsappPrefill(text: string): boolean {
  if (!text) return false;
  const norm = text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "") // strip Arabic diacritics & tatweel
    .replace(/[\u2010-\u2015]/g, "-") // normalize non-breaking / typographic dashes
    .replace(/\s+/g, " ")
    .trim();

  const matchesEn =
    norm.includes("hello silberarrows") &&
    norm.includes("enquiry regarding my mercedes");

  const matchesAr =
    norm.includes("silberarrows") &&
    norm.includes("استفسار بخصوص سيارتي مرسيدس");

  return matchesEn || matchesAr;
}

/**
 * Extracts a safe first-name friendly string from the WhatsApp profile name.
 * Falls back to "there" if the profile name is blank, numeric, or emoji-only
 * so `Hello {{1}},` always reads cleanly.
 */
function extractWhatsappName(payload: Record<string, unknown>): string {
  const contact = payload?.contact as Record<string, unknown> | undefined;
  const raw =
    (typeof contact?.name === "string" && contact.name) ||
    (typeof payload?.senderName === "string" && payload.senderName) ||
    (typeof payload?.profileName === "string" && payload.profileName) ||
    (typeof payload?.customerName === "string" && payload.customerName) ||
    "";

  const cleaned = raw
    .replace(/[^\p{L}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

  const firstToken = cleaned.split(" ")[0] || "";
  return firstToken.length >= 2 ? cleaned : "there";
}

/**
 * DoubleTick inbound webhook (`MESSAGE_RECEIVED`):
 * 1. If the customer's message matches our website WhatsApp prefilled enquiry
 *    format (EN or AR), enroll them into the same 4-step Service nurture
 *    sequence (with 24h deduplication so form leads or repeat taps are never
 *    double-welcomed).
 * 2. For any other inbound customer message, immediately cancel remaining
 *    non-mandatory scheduled nurture messages so automation never interrupts
 *    a live advisor conversation.
 */
export async function POST(request: NextRequest) {
  const secret = (process.env.DOUBLETICK_WEBHOOK_SECRET || "").trim();
  if (secret) {
    const auth = (request.headers.get("authorization") || "").trim();
    const bearer = auth.toLowerCase().startsWith("bearer ")
      ? auth.slice(7).trim()
      : auth;
    const token = (request.nextUrl.searchParams.get("token") || "").trim();
    if (bearer !== secret && token !== secret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const payload = (await request.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    const event = String(payload?.event || payload?.eventType || "").toUpperCase();
    const direction = String(payload?.direction || "").toUpperCase();
    const from = String(
      payload?.from || payload?.phone || payload?.customerPhone || ""
    );
    const fromDigits = from.replace(/\D/g, "");
    const { wabaDigits } = getDoubleTickConfig();

    // Never process our own outbound/echoed messages
    if (
      !fromDigits ||
      direction === "OUTBOUND" ||
      payload?.isFromMe === true ||
      fromDigits === wabaDigits
    ) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const isInboundMessage =
      !event || event.includes("MESSAGE_RECEIVED") || Boolean(payload?.message);

    if (!isInboundMessage) {
      return NextResponse.json({ ok: true, stopped: 0 });
    }

    const messageText = extractInboundText(payload);

    if (matchesWebsiteWhatsappPrefill(messageText)) {
      const recent = await findRecentNurtureRun(from, 24);

      if (!recent) {
        const name = extractWhatsappName(payload);
        const result = await enrollLeadInNurture({
          name,
          fullPhone: from,
          source: "Website WhatsApp",
        });
        return NextResponse.json({
          ok: true,
          trigger: "whatsapp_prefill",
          ...result,
        });
      }

      if (recent.lead_source === "Website WhatsApp") {
        // Customer sent the same prefilled message again within 24h — keep
        // their active sequence running without double-sending Step 1.
        return NextResponse.json({
          ok: true,
          trigger: "whatsapp_prefill",
          duplicate: true,
          enrolled: 0,
        });
      }

      // Already enrolled within 24h via the web form (e.g. tapped WhatsApp on
      // /thank-you/service) — skip duplicate welcome and stop Day 1 / Day 5
      // follow-ups while keeping mandatory Step 2 (Facility Guide PDF).
      const stopped = await markPhoneReplied(from);
      return NextResponse.json({
        ok: true,
        trigger: "whatsapp_prefill_existing_lead",
        stopped,
      });
    }

    // Any normal inbound customer reply stops remaining non-mandatory follow-ups
    const stopped = await markPhoneReplied(from);
    return NextResponse.json({ ok: true, stopped });
  } catch (err) {
    console.error("[webhooks/doubletick] error:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
