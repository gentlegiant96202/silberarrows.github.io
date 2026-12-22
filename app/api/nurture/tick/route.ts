import { NextRequest, NextResponse } from "next/server";
import { processDueNurtureRuns } from "@/lib/nurture";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Vercel Cron worker — runs every 5 minutes to send scheduled WhatsApp nurture
 * steps whose `scheduled_for` has arrived (re-checking Asia/Dubai quiet hours).
 */
export async function GET(request: NextRequest) {
  const cronSecret = (process.env.CRON_SECRET || "").trim();
  if (cronSecret) {
    const auth = request.headers.get("authorization") || "";
    if (auth !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const summary = await processDueNurtureRuns(25);
    return NextResponse.json({ ok: true, ...summary });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Nurture tick failed";
    console.error("[nurture/tick] error:", message);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
