import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import {
  AD_VISIT_COOKIE,
  AD_VISIT_COOKIE_MAX_AGE,
  buildAdVisitRow,
  isAttributedVisit,
  isBotUserAgent,
  postAdVisitRow,
} from "@/lib/adVisitLog";

/*
 * Two jobs, split by path:
 *
 *   /ads/**   — password gate for the reporting dashboard (unchanged).
 *   everything else — paid-click visit log. A page request carrying a Google
 *               click id is written to Supabase `ad_visits` from the edge
 *               (IP, UA, geo, ValueTrack keyword) before any JavaScript runs,
 *               and a `_sa_visit` cookie lets the browser attach engagement
 *               data later. The insert runs in `waitUntil`, so it adds no
 *               latency to the page. Requests without a click id pass through
 *               untouched.
 */

/* ── /ads password gate ─────────────────────────────────────────────── */

const ADS_COOKIE = "sa_ads";

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function adsGate(req: NextRequest): Promise<NextResponse> {
  const { pathname } = req.nextUrl;

  // The login screen itself must stay reachable.
  if (pathname === "/ads/login" || pathname.startsWith("/ads/login/")) {
    return NextResponse.next();
  }

  const password = process.env.ADS_DASHBOARD_PASSWORD;
  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = "/ads/login";

  if (!password) {
    loginUrl.searchParams.set("setup", "1");
    return NextResponse.redirect(loginUrl);
  }

  const token = req.cookies.get(ADS_COOKIE)?.value;
  const expected = await sha256Hex(password);
  if (token && token === expected) {
    return NextResponse.next();
  }

  if (pathname !== "/ads") loginUrl.searchParams.set("next", pathname);
  return NextResponse.redirect(loginUrl);
}

/* ── sitewide landing session log ──────────────────────────────────── */

// WhatsApp hand-off & showroom utility redirect routes — these are already
// engaged/booked customers (or showroom sales visitors), never service
// acquisition landings or retargeting candidates.
const UTILITY_REDIRECT_PATHS = new Set(["/googlemaps", "/wazemaps", "/review"]);

function isUtilityRedirectPath(pathname: string): boolean {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, "").toLowerCase() : pathname;
  return (
    UTILITY_REDIRECT_PATHS.has(clean) ||
    clean === "/showroom" ||
    clean.startsWith("/showroom/") ||
    clean.startsWith("/.well-known/")
  );
}

function logSiteVisit(req: NextRequest, event: NextFetchEvent): NextResponse {
  const res = NextResponse.next();

  if (req.method !== "GET") return res;
  if (isUtilityRedirectPath(req.nextUrl.pathname)) return res;

  // Skip React Server Component fetches and link prefetches — only real
  // document navigations count as a landing visit.
  if (
    req.headers.get("rsc") ||
    req.headers.get("next-router-prefetch") ||
    req.headers.get("purpose") === "prefetch" ||
    req.headers.get("sec-purpose")?.includes("prefetch")
  ) {
    return res;
  }

  const attributed = isAttributedVisit(req.nextUrl.searchParams, req.nextUrl.pathname);

  if (!attributed) {
    // For untagged organic/direct traffic:
    //  1) Skip known crawlers/bots so we don't bloat ad_visits with scrapers.
    //  2) Only create a new row when starting a fresh session (no _sa_visit cookie);
    //     subsequent pageviews inside the 12h session are tracked via AdVisitTracker.
    if (isBotUserAgent(req.headers.get("user-agent"))) return res;
    if (req.cookies.get(AD_VISIT_COOKIE)?.value) return res;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) return res;

  const visitId = crypto.randomUUID();
  res.cookies.set(AD_VISIT_COOKIE, visitId, {
    path: "/",
    maxAge: AD_VISIT_COOKIE_MAX_AGE,
    sameSite: "lax",
    httpOnly: false, // the tracker component reads it
    secure: req.nextUrl.protocol === "https:",
  });

  const row = buildAdVisitRow({ visitId, url: req.nextUrl, headers: req.headers });
  event.waitUntil(postAdVisitRow(row, { supabaseUrl, serviceRoleKey }));

  return res;
}

/* ── entry ──────────────────────────────────────────────────────────── */

export async function middleware(req: NextRequest, event: NextFetchEvent) {
  const { pathname } = req.nextUrl;
  if (pathname === "/ads" || pathname.startsWith("/ads/")) {
    return adsGate(req);
  }
  return logSiteVisit(req, event);
}

export const config = {
  // Every page route; skip API routes, Next internals and static files
  // (anything with a file extension).
  matcher: ["/((?!api/|_next/|.*\\.[a-zA-Z0-9]+$).*)"],
};
