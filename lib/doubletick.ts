/**
 * Direct DoubleTick Public API client for Mercedes-Benz Service WhatsApp
 * automation & lead nurture (replaces Bothook Bot Studio webhooks).
 */

const DOUBLETICK_BASE_URL = "https://public.doubletick.io";
const DEFAULT_WABA_NUMBER = "97143805515";
const DUBAI_OFFSET_MS = 4 * 60 * 60 * 1000; // Asia/Dubai is UTC+4 year-round (no DST)

export interface DoubleTickStepResult {
  ok: boolean;
  skipped?: boolean;
  reason?: string;
  status?: number;
  messageId?: string;
  error?: string;
}

export function isDoubleTickConfigured(): boolean {
  return Boolean((process.env.DOUBLETICK_API_KEY || "").trim());
}

export function getDoubleTickConfig() {
  const apiKey = (process.env.DOUBLETICK_API_KEY || "").trim();
  const wabaRaw = (
    process.env.DOUBLETICK_SERVICE_WABA_NUMBER ||
    process.env.DOUBLETICK_FROM ||
    DEFAULT_WABA_NUMBER
  ).trim();
  const wabaDigits = wabaRaw.replace(/\D/g, "") || DEFAULT_WABA_NUMBER;
  return {
    apiKey,
    wabaDigits,
    wabaE164: `+${wabaDigits}`,
  };
}

export function normalizePhoneE164(
  raw: string | null | undefined,
  countryCode?: string | null
): { e164: string; digits: string } | null {
  const ccDigits = String(countryCode || "").replace(/\D/g, "");
  const rawStr = String(raw || "").trim();
  const rawDigits = rawStr.replace(/\D/g, "");

  const combined =
    ccDigits && rawStr && !rawStr.startsWith("+") && !rawDigits.startsWith(ccDigits)
      ? `${ccDigits}${rawDigits.replace(/^0+/, "")}`
      : rawStr;

  let digits = String(combined).replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("05") && digits.length === 10) digits = `971${digits.slice(1)}`;
  if (digits.startsWith("5") && digits.length === 9) digits = `971${digits}`;
  if (digits.length < 8 || digits.length > 15) return null;
  return { e164: `+${digits}`, digits };
}

/**
 * WhatsApp rejects template placeholders containing newlines, tabs, or >4 spaces.
 */
function sanitizePlaceholder(value: unknown, fallback = "there"): string {
  const str = String(value ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/ {2,}/g, " ")
    .trim();
  return str || fallback;
}

/**
 * Resolves placeholder token specs (`first_name`, `full_name`, `offer_name`,
 * or literal strings) into final values for DoubleTick.
 */
export function resolveTemplatePlaceholders(
  specs: string[],
  lead: { name: string; offerName?: string | null }
): string[] {
  const fullName = sanitizePlaceholder(lead.name, "there");
  const firstName = sanitizePlaceholder(fullName.split(/\s+/)[0] || fullName, "there");
  const offerName = sanitizePlaceholder(lead.offerName || "Mercedes-Benz Service", "Mercedes-Benz Service");

  return specs.map((token) => {
    const t = String(token || "").trim();
    if (t === "first_name" || t === "{{first_name}}") return firstName;
    if (t === "full_name" || t === "{{full_name}}") return fullName;
    if (t === "offer_name" || t === "{{offer_name}}") return offerName;
    return sanitizePlaceholder(t, firstName);
  });
}

/**
 * Returns true when `utcMs` falls inside the Service Team's Asia/Dubai (UTC+4)
 * operating window (Monday–Saturday, default 08:00 <= local < 18:00; Sunday closed).
 */
export function isWithinDubaiServiceHours(opts?: {
  utcMs?: number;
  windowStartHour?: number;
  windowStartMinute?: number;
  windowEndHour?: number;
  windowEndMinute?: number;
}): boolean {
  const utcMs = opts?.utcMs ?? Date.now();
  const startH = opts?.windowStartHour ?? 8;
  const startM = opts?.windowStartMinute ?? 0;
  const endH = opts?.windowEndHour ?? 18;
  const endM = opts?.windowEndMinute ?? 0;

  const startTotalMin = startH * 60 + startM;
  const endTotalMin = endH * 60 + endM;

  const dubaiDate = new Date(utcMs + DUBAI_OFFSET_MS);
  const localDay = dubaiDate.getUTCDay(); // 0 = Sunday, 1 = Mon .. 6 = Sat
  const localMin = dubaiDate.getUTCHours() * 60 + dubaiDate.getUTCMinutes();

  return localDay !== 0 && localMin >= startTotalMin && localMin < endTotalMin;
}

/**
 * Computes the UTC send timestamp for a nurture step, shifting any timestamp
 * that falls outside the configured Asia/Dubai (UTC+4) working-day send window
 * (Monday–Saturday, skipping Sunday) forward to the next working morning's
 * window start so follow-ups never send at night or on closed Sundays.
 */
export function computeScheduledFor(opts: {
  baseUtcMs: number;
  delayMinutes: number;
  respectQuietHours: boolean;
  windowStartHour?: number;
  windowStartMinute?: number;
  windowEndHour?: number;
  windowEndMinute?: number;
  minUtcMs?: number;
}): Date {
  let targetUtcMs = opts.baseUtcMs + Math.max(0, opts.delayMinutes) * 60_000;
  if (opts.minUtcMs && targetUtcMs < opts.minUtcMs) {
    targetUtcMs = opts.minUtcMs;
  }

  if (!opts.respectQuietHours) {
    return new Date(targetUtcMs);
  }

  const startH = opts.windowStartHour ?? 8;
  const startM = opts.windowStartMinute ?? 0;
  const endH = opts.windowEndHour ?? 18;
  const endM = opts.windowEndMinute ?? 0;

  const startTotalMin = startH * 60 + startM;
  const endTotalMin = endH * 60 + endM;

  // Convert targetUtcMs to Asia/Dubai wall-clock time (0 = Sun, 1 = Mon .. 6 = Sat)
  const dubaiMs = targetUtcMs + DUBAI_OFFSET_MS;
  const dubaiDate = new Date(dubaiMs);
  const localDay = dubaiDate.getUTCDay();
  const localMin = dubaiDate.getUTCHours() * 60 + dubaiDate.getUTCMinutes();

  // Inside the allowed Mon–Sat send window (e.g. 08:00 <= local < 18:00)
  if (localDay !== 0 && localMin >= startTotalMin && localMin < endTotalMin) {
    return new Date(targetUtcMs);
  }

  // Outside window or Sunday: build Dubai midnight for the target date
  const dubaiMidnightMs = Date.UTC(
    dubaiDate.getUTCFullYear(),
    dubaiDate.getUTCMonth(),
    dubaiDate.getUTCDate(),
    0,
    0,
    0,
    0
  );

  // Sunday -> Monday start (+1d); Saturday after close -> Monday start (+2d);
  // Mon–Fri after close -> next day start (+1d); Mon–Sat before open -> today start (0d).
  let daysToAdd = 0;
  if (localDay === 0) {
    daysToAdd = 1;
  } else if (localMin >= endTotalMin) {
    daysToAdd = localDay === 6 ? 2 : 1;
  }

  const nextAllowedDubaiMs =
    dubaiMidnightMs + daysToAdd * 24 * 60 * 60 * 1000 + startTotalMin * 60_000;
  return new Date(nextAllowedDubaiMs - DUBAI_OFFSET_MS);
}

function resolveDocumentFilename(mediaUrl: string): string {
  const lower = mediaUrl.toLowerCase();
  if (lower.includes("facility") || lower.includes("location-guide")) {
    return "SilberArrows Facility & Location Guide.pdf";
  }
  const base = decodeURIComponent(
    mediaUrl.split("/").pop()?.split("?")[0] ||
      "SilberArrows Facility & Location Guide.pdf"
  ).replace(/-/g, " ");
  // Guard against raw UUID filenames from DoubleTick cloud storage
  if (/^[0-9a-f]{8}\s[0-9a-f]{4}\s[0-9a-f]{4}/i.test(base)) {
    return "SilberArrows Facility & Location Guide.pdf";
  }
  return base;
}

export async function sendDoubleTickTemplate(opts: {
  to: string;
  templateName: string;
  language?: string;
  placeholders?: string[];
  headerType?: string | null;
  headerMediaUrl?: string | null;
}): Promise<DoubleTickStepResult> {
  const { apiKey, wabaE164 } = getDoubleTickConfig();
  if (!apiKey) {
    return { ok: false, skipped: true, reason: "DOUBLETICK_API_KEY not configured" };
  }

  const templateData: Record<string, unknown> = {};
  if (opts.placeholders && opts.placeholders.length > 0) {
    templateData.body = {
      placeholders: opts.placeholders.map((p) => sanitizePlaceholder(p)),
    };
  }

  const headerType = (opts.headerType || "").toUpperCase();
  if (
    opts.headerMediaUrl &&
    (headerType === "VIDEO" || headerType === "IMAGE" || headerType === "DOCUMENT")
  ) {
    const filename =
      headerType === "DOCUMENT"
        ? resolveDocumentFilename(opts.headerMediaUrl)
        : undefined;
    templateData.header = {
      type: headerType,
      mediaUrl: opts.headerMediaUrl,
      ...(filename ? { filename } : {}),
    };
  }

  try {
    const res = await fetch(`${DOUBLETICK_BASE_URL}/whatsapp/message/template`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: apiKey,
      },
      body: JSON.stringify({
        messages: [
          {
            from: wabaE164,
            to: opts.to,
            content: {
              language: opts.language || "en",
              templateName: opts.templateName,
              ...(Object.keys(templateData).length > 0 && { templateData }),
            },
          },
        ],
      }),
      signal: AbortSignal.timeout(15000),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error:
          data?.message ||
          data?.reason ||
          data?.error ||
          `DoubleTick HTTP ${res.status}`,
      };
    }

    const first = Array.isArray(data?.messages) ? data.messages[0] : data;
    const msgStatus = String(first?.status || "").toUpperCase();
    if (msgStatus === "FAILED") {
      return {
        ok: false,
        status: res.status,
        error: first?.errorMessage || "DoubleTick returned FAILED status",
      };
    }

    return {
      ok: true,
      status: res.status,
      messageId: first?.messageId,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "DoubleTick request error",
    };
  }
}

export async function assignDoubleTickAgent(opts: {
  customerPhoneDigits: string;
  assignedUserPhoneDigits: string;
}): Promise<DoubleTickStepResult> {
  const { apiKey, wabaDigits } = getDoubleTickConfig();
  if (!apiKey || !opts.assignedUserPhoneDigits) {
    return { ok: true, skipped: true };
  }

  try {
    const res = await fetch(`${DOUBLETICK_BASE_URL}/team-member/assign`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: apiKey,
      },
      body: JSON.stringify({
        customerPhoneNumber: opts.customerPhoneDigits,
        assignedUserPhoneNumber: opts.assignedUserPhoneDigits.replace(/\D/g, ""),
        wabaNumber: wabaDigits,
        reassign: true,
      }),
      signal: AbortSignal.timeout(10000),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: data?.message || `DoubleTick assign HTTP ${res.status}`,
      };
    }
    return { ok: true, status: res.status };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "DoubleTick assign error",
    };
  }
}

export async function assignDoubleTickTags(opts: {
  customerPhoneDigits: string;
  tags: string[];
  name?: string;
}): Promise<DoubleTickStepResult> {
  const { apiKey, wabaDigits } = getDoubleTickConfig();
  const cleanTags = opts.tags.map((t) => t.trim()).filter(Boolean);
  if (!apiKey || cleanTags.length === 0) {
    return { ok: true, skipped: true };
  }

  try {
    const body: Record<string, unknown> = {
      phone: opts.customerPhoneDigits,
      wabaNumber: wabaDigits,
      tags: cleanTags,
    };
    if (opts.name) body.name = opts.name;

    const res = await fetch(
      `${DOUBLETICK_BASE_URL}/customer/assign-tags-custom-fields`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: apiKey,
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(10000),
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: data?.message || `DoubleTick tags HTTP ${res.status}`,
      };
    }
    return { ok: true, status: res.status };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "DoubleTick tags error",
    };
  }
}
