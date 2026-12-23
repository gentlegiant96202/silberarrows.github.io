import { site } from "@/lib/site";

export function GoogleLocatorMap({
  title = "SilberArrows - Mercedes-Benz Service Centre location map",
  className,
}: {
  lang?: "en" | "ar";
  title?: string;
  className?: string;
}) {
  return (
    <div
      className={className}
      role="region"
      aria-label={title}
      style={{ position: "relative" }}
    >
      <iframe
        src={site.googleMaps.locatorPlusIframe}
        title={title}
        aria-label={title}
        width="100%"
        height="100%"
        style={{ border: 0 }}
        className="absolute inset-0 h-full w-full"
        loading="lazy"
        allow="geolocation"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
}
