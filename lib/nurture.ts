import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  assignDoubleTickAgent,
  assignDoubleTickTags,
  computeScheduledFor,
  isDoubleTickConfigured,
  isWithinDubaiServiceHours,
  normalizePhoneE164,
  resolveTemplatePlaceholders,
  sendDoubleTickTemplate,
} from "@/lib/doubletick";

const AFTER_HOURS_WELCOME_TEMPLATE = "service_enquiry_welcome_after_hours";

const DEFAULT_SERVICE_AGENT_PHONE = (
  process.env.DOUBLETICK_SERVICE_AGENT_PHONE || "971508233691"
).trim();

export interface NurtureStepRow {
  id: string;
  step_order: number;
  name: string;
  enabled: boolean;
  mandatory: boolean;
  delay_minutes: number;
  respect_quiet_hours: boolean;
  window_start_hour: number;
  window_start_minute: number;
  window_end_hour: number;
  window_end_minute: number;
  template_name: string;
  template_language: string;
  header_type: string | null;
  header_media_url: string | null;
  placeholders: string[] | null;
  assign_agent_phone: string | null;
  tags: string[] | null;
}

function sourceChannelTag(source?: string | null, landingUrl?: string | null): string | null {
  const url = (landingUrl || "").toLowerCase();
  const src = (source || "").toLowerCase();
  if (src === "google ads whatsapp") {
    return "Google Ads WhatsApp";
  }
  if (src === "website whatsapp" || src === "whatsapp") {
    return "Website WhatsApp";
  }
  if (url.includes("gclid=") || url.includes("gbraid=") || url.includes("utm_source=google")) {
    return "Google Ads";
  }
  if (url.includes("fbclid=") || url.includes("utm_source=meta") || url.includes("utm_source=facebook") || url.includes("utm_source=instagram")) {
    return "Meta Ads";
  }
  if (src.startsWith("/chatgpt") || url.includes("oppref=")) {
    return "ChatGPT Ads";
  }
  if (url.includes("utm_source=chatgpt")) {
    return "ChatGPT Organic";
  }
  return "Website Organic";
}

async function executeStepForLead(
  step: NurtureStepRow,
  lead: {
    name: string;
    e164: string;
    digits: string;
    offerName?: string | null;
    channelTag?: string | null;
  }
): Promise<{ ok: boolean; messageId?: string; error?: string }> {
  const placeholders = resolveTemplatePlaceholders(
    Array.isArray(step.placeholders) ? step.placeholders : [],
    { name: lead.name, offerName: lead.offerName }
  );

  const useAfterHoursWelcome =
    step.step_order === 1 &&
    step.template_name === "service_enquiry_welcome" &&
    !isWithinDubaiServiceHours({
      windowStartHour: step.window_start_hour,
      windowStartMinute: step.window_start_minute,
      windowEndHour: step.window_end_hour,
      windowEndMinute: step.window_end_minute,
    });

  let sendRes = await sendDoubleTickTemplate({
    to: lead.e164,
    templateName: useAfterHoursWelcome
      ? AFTER_HOURS_WELCOME_TEMPLATE
      : step.template_name,
    language: step.template_language || "en",
    placeholders,
    headerType: step.header_type,
    headerMediaUrl: step.header_media_url,
  });

  // Safety belt: if the after-hours template is still pending Meta review or fails,
  // fall back immediately to the standard welcome so no lead is ever left unacknowledged.
  if (useAfterHoursWelcome && !sendRes.ok && !sendRes.skipped) {
    console.warn(
      "[nurture] after-hours welcome failed, falling back to standard welcome:",
      sendRes.error || sendRes.status
    );
    sendRes = await sendDoubleTickTemplate({
      to: lead.e164,
      templateName: step.template_name,
      language: step.template_language || "en",
      placeholders,
      headerType: step.header_type,
      headerMediaUrl: step.header_media_url,
    });
  }

  // Fire tags & advisor assignment in parallel (best-effort; never fail the send).
  const tags = [...(step.tags || [])];
  if (step.step_order === 1 && lead.channelTag && !tags.includes(lead.channelTag)) {
    tags.push(lead.channelTag);
  }
  const sideEffects: Promise<unknown>[] = [];
  if (tags.length > 0) {
    sideEffects.push(
      assignDoubleTickTags({
        customerPhoneDigits: lead.digits,
        tags,
        name: lead.name,
      })
    );
  }
  const assignPhone = (step.assign_agent_phone || DEFAULT_SERVICE_AGENT_PHONE).trim();
  if (assignPhone) {
    sideEffects.push(
      assignDoubleTickAgent({
        customerPhoneDigits: lead.digits,
        assignedUserPhoneDigits: assignPhone,
      }).then((res) => {
        if (!res.ok && !res.skipped) {
          console.warn("[nurture] assignDoubleTickAgent failed:", res.error || res.status);
        }
        return res;
      })
    );
  }
  if (sideEffects.length > 0) {
    await Promise.allSettled(sideEffects);
  }

  return {
    ok: sendRes.ok,
    messageId: sendRes.messageId,
    error: sendRes.error || sendRes.reason,
  };
}

/**
 * Enrolls a freshly submitted form lead into all enabled Service nurture steps.
 * - Step 1 (delay = 0 and allowed right now) fires immediately via DoubleTick.
 * - Delayed steps are queued in `nurture_runs` with Asia/Dubai quiet-hours
 *   scheduling so `/api/nurture/tick` sends them during daytime hours only.
 * Never throws so lead capture always succeeds.
 */
export async function enrollLeadInNurture(input: {
  name: string;
  fullPhone: string;
  eventId?: string | null;
  source?: string | null;
  landingUrl?: string | null;
  offerName?: string | null;
}): Promise<{ enrolled: number; immediateSent: boolean; skipped?: string }> {
  const normalized = normalizePhoneE164(input.fullPhone);
  if (!normalized) {
    return { enrolled: 0, immediateSent: false, skipped: "invalid_phone" };
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    // Fallback: if Supabase admin isn't configured, still try instant service_first
    if (isDoubleTickConfigured()) {
      const res = await sendDoubleTickTemplate({
        to: normalized.e164,
        templateName: "service_first",
        language: "en",
        placeholders: resolveTemplatePlaceholders(["first_name"], {
          name: input.name,
          offerName: input.offerName,
        }),
      });
      return { enrolled: 0, immediateSent: res.ok };
    }
    return { enrolled: 0, immediateSent: false, skipped: "no_supabase" };
  }

  const { data: stepsData, error: stepsErr } = await supabase
    .from("nurture_steps")
    .select("*")
    .eq("enabled", true)
    .order("step_order", { ascending: true });

  if (stepsErr) {
    // Migration 0005 not yet applied — fall back cleanly to sending service_first if API key exists
    console.error("[nurture] failed to read nurture_steps:", stepsErr.message);
    if (isDoubleTickConfigured()) {
      const res = await sendDoubleTickTemplate({
        to: normalized.e164,
        templateName: "service_first",
        language: "en",
        placeholders: resolveTemplatePlaceholders(["first_name"], {
          name: input.name,
          offerName: input.offerName,
        }),
      });
      return { enrolled: 0, immediateSent: res.ok, skipped: "table_missing_fallback_sent" };
    }
    return { enrolled: 0, immediateSent: false, skipped: "table_missing" };
  }

  const steps = (stepsData || []) as NurtureStepRow[];
  if (steps.length === 0) {
    return { enrolled: 0, immediateSent: false, skipped: "no_enabled_steps" };
  }

  // Cancel any older pending runs for the same phone so re-submissions start fresh
  await supabase
    .from("nurture_runs")
    .update({ status: "skipped", error: "superseded_by_new_lead" })
    .eq("lead_phone_digits", normalized.digits)
    .eq("status", "pending");

  const nowMs = Date.now();
  const channelTag = sourceChannelTag(input.source, input.landingUrl);

  // Compute monotonic scheduled timestamps with Dubai quiet-hours protection
  let prevScheduledMs = nowMs;
  const planned = steps.map((step, idx) => {
    const scheduled = computeScheduledFor({
      baseUtcMs: nowMs,
      delayMinutes: step.delay_minutes,
      respectQuietHours: step.respect_quiet_hours,
      windowStartHour: step.window_start_hour,
      windowStartMinute: step.window_start_minute,
      windowEndHour: step.window_end_hour,
      windowEndMinute: step.window_end_minute,
      minUtcMs: idx === 0 ? nowMs : prevScheduledMs + 5 * 60_000,
    });
    prevScheduledMs = scheduled.getTime();
    return { step, scheduled };
  });

  const rowsToInsert = planned.map(({ step, scheduled }) => ({
    lead_event_id: input.eventId || null,
    lead_name: input.name,
    lead_phone: normalized.e164,
    lead_phone_digits: normalized.digits,
    lead_source: channelTag || input.source || null,
    offer_name: input.offerName || null,
    step_id: step.id,
    step_order: step.step_order,
    status: "pending",
    scheduled_for: scheduled.toISOString(),
  }));

  const { data: inserted, error: insertErr } = await supabase
    .from("nurture_runs")
    .insert(rowsToInsert)
    .select("id, step_id, scheduled_for");

  if (insertErr) {
    console.error("[nurture] failed to insert nurture_runs:", insertErr.message);
    return { enrolled: 0, immediateSent: false, skipped: "insert_failed" };
  }

  let immediateSent = false;

  // Fire any step due immediately (delay_minutes === 0 and within allowed window)
  for (let i = 0; i < planned.length; i++) {
    const { step, scheduled } = planned[i];
    const runRow = inserted?.[i];
    if (!runRow) continue;

    if (step.delay_minutes === 0 && scheduled.getTime() <= nowMs + 60_000) {
      if (!isDoubleTickConfigured()) {
        await supabase
          .from("nurture_runs")
          .update({ status: "failed", error: "DOUBLETICK_API_KEY not configured on server" })
          .eq("id", runRow.id);
        continue;
      }

      const result = await executeStepForLead(step, {
        name: input.name,
        e164: normalized.e164,
        digits: normalized.digits,
        offerName: input.offerName,
        channelTag,
      });

      if (result.ok) {
        immediateSent = true;
        await supabase
          .from("nurture_runs")
          .update({
            status: "sent",
            sent_at: new Date().toISOString(),
            message_id: result.messageId || null,
            error: null,
          })
          .eq("id", runRow.id);
      } else {
        await supabase
          .from("nurture_runs")
          .update({
            status: "failed",
            error: result.error || "Unknown DoubleTick error",
          })
          .eq("id", runRow.id);
      }
    }
  }

  return { enrolled: rowsToInsert.length, immediateSent };
}

/**
 * Processes due `pending` nurture_runs (called by Vercel Cron `/api/nurture/tick`).
 * Re-checks Dubai quiet hours before sending so messages never slip out at night.
 */
export async function processDueNurtureRuns(limit = 25): Promise<{
  processed: number;
  sent: number;
  rescheduled: number;
  failed: number;
}> {
  const supabase = getSupabaseAdmin();
  if (!supabase || !isDoubleTickConfigured()) {
    return { processed: 0, sent: 0, rescheduled: 0, failed: 0 };
  }

  const nowIso = new Date().toISOString();
  const { data: dueRuns, error } = await supabase
    .from("nurture_runs")
    .select(
      "id, lead_name, lead_phone, lead_phone_digits, lead_source, offer_name, step_id, step_order, scheduled_for"
    )
    .eq("status", "pending")
    .lte("scheduled_for", nowIso)
    .order("scheduled_for", { ascending: true })
    .limit(limit);

  if (error || !dueRuns || dueRuns.length === 0) {
    return { processed: 0, sent: 0, rescheduled: 0, failed: 0 };
  }

  const stepIds = Array.from(new Set(dueRuns.map((r) => r.step_id)));
  const { data: stepsData } = await supabase
    .from("nurture_steps")
    .select("*")
    .in("id", stepIds);
  const stepMap = new Map<string, NurtureStepRow>(
    ((stepsData || []) as NurtureStepRow[]).map((s) => [s.id, s])
  );

  let sent = 0;
  let rescheduled = 0;
  let failed = 0;

  for (const run of dueRuns) {
    // Atomic claim: move pending -> sending so overlapping crons never double-send
    const { data: claimed } = await supabase
      .from("nurture_runs")
      .update({ status: "sending" })
      .eq("id", run.id)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

    if (!claimed) continue;

    const step = stepMap.get(run.step_id);
    if (!step || !step.enabled) {
      await supabase
        .from("nurture_runs")
        .update({ status: "skipped", error: "step_disabled" })
        .eq("id", run.id);
      continue;
    }

    // Re-check Dubai quiet hours right at execution time (safety belt)
    const nowMs = Date.now();
    const safeTime = computeScheduledFor({
      baseUtcMs: nowMs,
      delayMinutes: 0,
      respectQuietHours: step.respect_quiet_hours,
      windowStartHour: step.window_start_hour,
      windowStartMinute: step.window_start_minute,
      windowEndHour: step.window_end_hour,
      windowEndMinute: step.window_end_minute,
    });

    if (safeTime.getTime() > nowMs + 60_000) {
      await supabase
        .from("nurture_runs")
        .update({ status: "pending", scheduled_for: safeTime.toISOString() })
        .eq("id", run.id);
      rescheduled += 1;
      continue;
    }

    const result = await executeStepForLead(step, {
      name: run.lead_name,
      e164: run.lead_phone,
      digits: run.lead_phone_digits,
      offerName: run.offer_name,
      channelTag: run.lead_source,
    });

    if (result.ok) {
      sent += 1;
      await supabase
        .from("nurture_runs")
        .update({
          status: "sent",
          sent_at: new Date().toISOString(),
          message_id: result.messageId || null,
          error: null,
        })
        .eq("id", run.id);
    } else {
      failed += 1;
      await supabase
        .from("nurture_runs")
        .update({
          status: "failed",
          error: result.error || "Unknown DoubleTick error",
        })
        .eq("id", run.id);
    }
  }

  return { processed: dueRuns.length, sent, rescheduled, failed };
}

/**
 * Stops remaining non-mandatory pending nurture runs when a customer replies on WhatsApp.
 * Mandatory steps (e.g. +5 min Location & Facility Guide PDF) still send as scheduled.
 */
export async function markPhoneReplied(phoneDigits: string): Promise<number> {
  const digits = phoneDigits.replace(/\D/g, "");
  if (!digits) return 0;

  const supabase = getSupabaseAdmin();
  if (!supabase) return 0;

  const { data: mandatorySteps } = await supabase
    .from("nurture_steps")
    .select("id")
    .eq("mandatory", true);

  const mandatoryIds = (mandatorySteps || []).map((s: { id: string }) => s.id);

  let query = supabase
    .from("nurture_runs")
    .update({
      status: "replied",
      replied_at: new Date().toISOString(),
    })
    .eq("lead_phone_digits", digits)
    .eq("status", "pending");

  if (mandatoryIds.length > 0) {
    query = query.not("step_id", "in", `(${mandatoryIds.join(",")})`);
  }

  const { data, error } = await query.select("id");

  if (error) {
    console.error("[nurture] markPhoneReplied error:", error.message);
    return 0;
  }
  return data?.length || 0;
}

/**
 * Looks up the most recent nurture_run for a phone within `windowHours`
 * so inbound WhatsApp prefill triggers never double-welcome a lead who
 * already submitted the form or tapped WhatsApp twice.
 */
export async function findRecentNurtureRun(
  phoneRaw: string,
  windowHours = 24
): Promise<{ id: string; lead_source: string | null; created_at: string } | null> {
  const normalized = normalizePhoneE164(phoneRaw);
  if (!normalized) return null;

  const supabase = getSupabaseAdmin();
  if (!supabase) return null;

  const sinceIso = new Date(Date.now() - windowHours * 60 * 60 * 1000).toISOString();
  const { data, error } = await supabase
    .from("nurture_runs")
    .select("id, lead_source, created_at")
    .eq("lead_phone_digits", normalized.digits)
    .gte("created_at", sinceIso)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("[nurture] findRecentNurtureRun error:", error.message);
    return null;
  }
  return data || null;
}
