import { NextRequest, NextResponse } from "next/server";
import { markPhoneReplied } from "@/lib/nurture";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * DoubleTick inbound webhook — when a customer replies on WhatsApp
 * (`MESSAGE_RECEIVED`), immediately cancels any remaining scheduled nurture
 * messages for that number so automation never interrupts a live advisor chat.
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
    const payload = await request.json().catch(() => ({}));
    const event = String(payload?.event || payload?.eventType || "").toUpperCase();
    const from = String(payload?.from || payload?.phone || payload?.customerPhone || "");

    // Treat any inbound customer message event as a reply
    if (from && (!event || event.includes("MESSAGE_RECEIVED") || payload?.message)) {
      const stopped = await markPhoneReplied(from);
      return NextResponse.json({ ok: true, stopped });
    }

    return NextResponse.json({ ok: true, stopped: 0 });
  } catch (err) {
    console.error("[webhooks/doubletick] error:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
