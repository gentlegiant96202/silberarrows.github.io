import { Check } from "lucide-react";
import { services } from "@/lib/services";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { cn } from "@/lib/utils";

export function LandingServiceDetails({
  slugs,
  eyebrow = "Repair Capabilities",
  title = "Mercedes-Benz Repairs We Handle",
  intro = "Specialist repair and diagnostics performed with genuine parts and XENTRY Diagnosis.",
  tone = "dark",
  className,
}: {
  slugs: string[];
  eyebrow?: string;
  title?: string;
  intro?: string;
  tone?: "dark" | "light";
  className?: string;
}) {
  const items = slugs
    .map((slug) => services.find((s) => s.slug === slug))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  if (items.length === 0) return null;
  const isLight = tone === "light";

  return (
    <section
      className={cn(
        "section-band relative py-20 md:py-28",
        isLight ? "band-light" : "band-dark",
        className
      )}
    >
      <div className="container-page">
        <SectionHeader
          tone={tone}
          eyebrow={eyebrow}
          title={title}
          intro={intro}
        />

        <div className="mt-14 grid gap-4 md:grid-cols-2">
          {items.map((service) => (
            <div
              key={service.slug}
              className={cn(
                "rounded-2xl p-7",
                isLight ? "surface-light" : "glass-card ring-silver"
              )}
            >
              <h3
                className={cn(
                  "text-xl font-semibold",
                  isLight ? "text-[#111113]" : "text-white"
                )}
              >
                {service.title}
              </h3>
              <p
                className={cn(
                  "mt-3 text-sm leading-relaxed",
                  isLight
                    ? "text-[#4a4a52]"
                    : "text-[color:var(--color-silver-400)]"
                )}
              >
                {service.overview}
              </p>
              <p
                className={cn(
                  "mt-5 text-[11px] uppercase tracking-[0.22em]",
                  isLight
                    ? "text-[#52525b]"
                    : "text-[color:var(--color-silver-400)]"
                )}
              >
                {service.bullets.heading}
              </p>
              <ul className="mt-3 grid gap-2">
                {service.bullets.items.map((item) => (
                  <li
                    key={item}
                    className={cn(
                      "flex items-start gap-3 text-sm",
                      isLight ? "text-[#18181b]" : "text-white/90"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                        isLight ? "tick-dark" : "silver-tick"
                      )}
                    >
                      <Check size={12} strokeWidth={2.5} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
