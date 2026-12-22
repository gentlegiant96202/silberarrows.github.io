import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import {
  buildLeadUserData,
  buildLeadPayload,
  buildOfferCustomData,
  getClientIp,
  isMetaCapiConfigured,
  sendMetaEvent,
} from "@/lib/meta-capi";
import {
  buildOpenAIUser,
  isOpenAICapiConfigured,
  sendOpenAILead,
} from "@/lib/openai-capi";
import { uploadClickConversion } from "@/lib/google-ads-capi";
import { enrollLeadInNurture } from "@/lib/nurture";

/** Trim + cap a free-text attribution value; returns null when empty. */
function cleanAttr(value: unknown, max = 256): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim();
  if (!v) return null;
  return v.length > max ? v.slice(0, max) : v;
}

export async function POST(request: NextRequest) {
  const eventTimeMs = Date.now();
  const eventTime = Math.floor(eventTimeMs / 1000);

  try {
    const body = await request.json();
    const {
      name,
      countryCode,
      phone,
      eventId,
      fbp,
      fbc,
      eventSourceUrl,
      gclid,
      gbraid,
      wbraid,
      source,
      offer,
      offerName,
      intent,
      oppref,
      obref,
    } = body;

    if (!name || !phone) {
      return NextResponse.json(
        { success: false, error: "Name and phone are required" },
        { status: 400 }
      );
    }

    const fullPhone = `${countryCode || "+971"}${phone}`;

    // Attribution persisted with the lead so WhatsApp/Call/form conversions
    // can be reconciled against real conversations, and so a future
    // value-based (Data Manager API) upload has the click id it needs.
    // Offer leads are stored exactly like any other lead — `source` (the page
    // path, e.g. /offers/<slug>) is all that identifies them.
    const attribution = {
      source: cleanAttr(source),
      gclid: cleanAttr(gclid),
      gbraid: cleanAttr(gbraid),
      wbraid: cleanAttr(wbraid),
      event_id: cleanAttr(eventId, 128),
      landing_url: cleanAttr(eventSourceUrl, 2048),
    };

    const promises: Promise<unknown>[] = [
      // Replaces Bothook: sends Step 1 immediately via DoubleTick Public API
      // and queues delayed follow-up steps with Dubai quiet-hours scheduling.
      enrollLeadInNurture({
        name,
        fullPhone,
        eventId: cleanAttr(eventId, 128),
        source: cleanAttr(source),
        landingUrl: cleanAttr(eventSourceUrl, 2048),
        offerName: cleanAttr(offerName, 256),
      }).catch((err) => {
        console.error("[nurture] enroll error:", err);
      }),
    ];

    const supabase = getSupabase();
    if (supabase) {
      promises.push(
        (async () => {
          const { error } = await supabase
            .from("leads")
            .insert({ name, phone: fullPhone, ...attribution });
          if (!error) return;

          // If the attribution columns don't exist yet (migration
          // 0002_leads_attribution.sql not run), never lose the lead — fall
          // back to the original minimal insert.
          const missingColumn =
            error.code === "PGRST204" || /column/i.test(error.message);
          if (missingColumn) {
            console.error(
              "Supabase insert: attribution columns missing, run supabase/migrations/0002_leads_attribution.sql. Falling back.",
              error.message
            );
            const { error: fallbackError } = await supabase
              .from("leads")
              .insert({ name, phone: fullPhone });
            if (fallbackError) {
              console.error("Supabase insert error:", fallbackError.message);
            }
            return;
          }
          console.error("Supabase insert error:", error.message);
        })()
      );
    }

    await Promise.all(promises);

    const leadEventId =
      cleanAttr(eventId, 128) ||
      `lead-${eventTime}-${Math.random().toString(36).slice(2)}`;
    const clientIp = getClientIp(request.headers);
    const clientUserAgent = request.headers.get("user-agent") || null;
    const conversionSends: Promise<unknown>[] = [];

    // Meta Conversions API `Lead`, deduplicated against the browser Pixel
    // `Lead` fired on the thank-you page via the shared eventId. When the
    // form was opened from an offer page the event carries `content_ids` so
    // Meta can attribute the lead to that offer.
    if (isMetaCapiConfigured()) {
      const userData = buildLeadUserData({
        name,
        fullPhone,
        countryCode: countryCode || "+971",
        clientIp,
        clientUserAgent,
        fbp: fbp || null,
        fbc: fbc || null,
      });

      const offerSlug = cleanAttr(offer, 128);
      const offerTitle = cleanAttr(offerName, 256);
      const offerData = buildOfferCustomData({
        offer: offerSlug,
        offerName: offerTitle,
        intent: cleanAttr(intent, 64),
      });

      const payload = buildLeadPayload({
        eventId: leadEventId,
        eventTime,
        eventSourceUrl: eventSourceUrl || null,
        userData,
        ...(offerSlug && {
          customData: {
            content_name: offerTitle ?? offerSlug,
            content_category: "offer",
            ...offerData,
          },
        }),
      });

      conversionSends.push(sendMetaEvent(payload));
    }

    // OpenAI Conversions API `lead_created`, deduplicated against the browser
    // Pixel `lead_created` fired on the thank-you page via the same eventId.
    if (isOpenAICapiConfigured()) {
      conversionSends.push(
        sendOpenAILead({
          eventId: leadEventId,
          timestampMs: eventTimeMs,
          sourceUrl: cleanAttr(eventSourceUrl, 2048),
          oppref: cleanAttr(oppref, 1024),
          user: buildOpenAIUser({
            clientIp,
            clientUserAgent,
            obref: cleanAttr(obref, 256),
            name,
            fullPhone,
            countryCode: countryCode || "+971",
          }),
        })
      );
    }

    await Promise.all(conversionSends);

    // Legacy Google Ads API offline conversion upload. DEPRECATED: Google blocks
    // these uploads on 2026-06-15 (migrating to the Data Manager API), and the
    // web-form lead is now tracked client-side via gtag. Disabled by default;
    // only runs when GOOGLE_ADS_OFFLINE_UPLOAD_ENABLED is explicitly "true".
    if (
      process.env.GOOGLE_ADS_OFFLINE_UPLOAD_ENABLED === "true" &&
      process.env.GOOGLE_ADS_CUSTOMER_ID &&
      process.env.GOOGLE_ADS_DEVELOPER_TOKEN
    ) {
      try {
        await uploadClickConversion({
          gclid: gclid || null,
          phone: fullPhone,
          name,
        });
      } catch (gadsErr) {
        console.error("[Google Ads] Conversion upload failed:", gadsErr);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Lead submission error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process submission" },
      { status: 500 }
    );
  }
}
