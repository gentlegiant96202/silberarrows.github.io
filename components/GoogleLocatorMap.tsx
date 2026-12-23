"use client";

import { useEffect, useRef, useState } from "react";
import { googleBusiness, site } from "@/lib/site";

const GMPX_SCRIPT_SRC =
  "https://ajax.googleapis.com/ajax/libs/@googlemaps/extended-component-library/0.6.15/index.min.js";

type GmpxStoreLocatorElement = HTMLElement & {
  configureFromQuickBuilder?: (config: unknown) => void;
};

let gmpxLoaderPromise: Promise<void> | null = null;

function ensureGmpxLoaded(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (gmpxLoaderPromise) return gmpxLoaderPromise;

  gmpxLoaderPromise = new Promise<void>((resolve, reject) => {
    const ensureApiLoader = () => {
      if (!document.querySelector("gmpx-api-loader")) {
        const loader = document.createElement("gmpx-api-loader");
        loader.setAttribute("key", site.googleMaps.locatorPlusApiKey);
        loader.setAttribute("solution-channel", "GMP_QB_locatorplus_v11_c");
        document.body.appendChild(loader);
      }
    };

    const waitForElement = () => {
      ensureApiLoader();
      const timeout = window.setTimeout(() => {
        reject(new Error("gmpx-store-locator definition timeout"));
      }, 10000);

      customElements
        .whenDefined("gmpx-store-locator")
        .then(() => {
          window.clearTimeout(timeout);
          resolve();
        })
        .catch((err) => {
          window.clearTimeout(timeout);
          reject(err);
        });
    };

    if (customElements.get("gmpx-store-locator")) {
      ensureApiLoader();
      resolve();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-gmpx-ecl="true"]'
    );
    if (existing) {
      waitForElement();
      return;
    }

    const script = document.createElement("script");
    script.type = "module";
    script.src = GMPX_SCRIPT_SRC;
    script.dataset.gmpxEcl = "true";
    script.onload = waitForElement;
    script.onerror = () => reject(new Error("Failed to load Google Maps ECL"));
    document.head.appendChild(script);
  }).catch((err) => {
    gmpxLoaderPromise = null;
    throw err;
  });

  return gmpxLoaderPromise;
}

function injectAlignmentStyles(locator: HTMLElement, lang: "en" | "ar") {
  const sr = locator.shadowRoot;
  if (!sr || sr.querySelector("style[data-sa-align]")) return;
  const align = lang === "ar" ? "right" : "left";
  const style = document.createElement("style");
  style.dataset.saAlign = "true";
  style.textContent = `
    button.select-location,
    .result-item .select-location,
    .result-item .name,
    .result-item .address {
      text-align: ${align} !important;
      justify-content: flex-start !important;
    }
    .result-item .select-location {
      padding-inline: 0 !important;
    }
  `;
  sr.appendChild(style);
}

export function GoogleLocatorMap({
  lang = "en",
  title = "SilberArrows - Mercedes-Benz Service Centre location map",
  className,
}: {
  lang?: "en" | "ar";
  title?: string;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "450px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || fallback) return;
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;

    const config = {
      locations: [
        {
          title: googleBusiness.name,
          address1:
            lang === "ar" ? "شارع المنارة، القوز" : "Al Manara St, Al Quoz",
          address2:
            lang === "ar"
              ? "دبي، الإمارات العربية المتحدة"
              : "Dubai, United Arab Emirates",
          coords: { lat: site.geo.lat, lng: site.geo.lng },
          placeId: googleBusiness.placeId,
        },
      ],
      mapOptions: {
        center: { lat: site.geo.lat, lng: site.geo.lng },
        fullscreenControl: true,
        mapTypeControl: false,
        streetViewControl: false,
        zoom: 16,
        zoomControl: true,
        maxZoom: 17,
        mapId: "",
      },
      mapsApiKey: site.googleMaps.locatorPlusApiKey,
      capabilities: {
        input: false,
        autocomplete: false,
        directions: false,
        distanceMatrix: false,
        details: false,
        actions: false,
      },
    };

    ensureGmpxLoaded()
      .then(() => {
        if (cancelled || !hostRef.current) return;
        const container = hostRef.current;
        container.innerHTML = "";
        const locator = document.createElement(
          "gmpx-store-locator"
        ) as GmpxStoreLocatorElement;
        locator.setAttribute("map-id", "DEMO_MAP_ID");
        locator.setAttribute("aria-label", title);
        container.appendChild(locator);

        if (typeof locator.configureFromQuickBuilder === "function") {
          locator.configureFromQuickBuilder(config);
        }

        // Inject alignment rules into open Shadow DOM once rendered.
        requestAnimationFrame(() => {
          if (!cancelled) injectAlignmentStyles(locator, lang);
        });
        window.setTimeout(() => {
          if (!cancelled) injectAlignmentStyles(locator, lang);
        }, 350);

        setReady(true);
      })
      .catch(() => {
        if (!cancelled) setFallback(true);
      });

    return () => {
      cancelled = true;
    };
  }, [inView, fallback, lang, title]);

  return (
    <div
      className={className}
      role="region"
      aria-label={title}
      style={{ position: "relative" }}
    >
      {fallback ? (
        <iframe
          title={title}
          aria-label={title}
          src={site.googleMaps.locatorPlusIframe}
          className="absolute inset-0 h-full w-full border-0"
          loading="lazy"
          allow="geolocation"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <>
          <div
            ref={hostRef}
            className="gmpx-locator-host absolute inset-0 h-full w-full"
          />
          {!ready && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[color:var(--color-ink-900)]"
            >
              <span className="text-xs uppercase tracking-[0.2em] text-[color:var(--color-silver-500)]">
                {lang === "ar" ? "جاري تحميل الخريطة..." : "Loading Map…"}
              </span>
            </div>
          )}
        </>
      )}
      <noscript>
        <iframe
          title={title}
          src={site.googleMaps.locatorPlusIframe}
          className="absolute inset-0 h-full w-full border-0"
          loading="lazy"
          allow="geolocation"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </noscript>
    </div>
  );
}
