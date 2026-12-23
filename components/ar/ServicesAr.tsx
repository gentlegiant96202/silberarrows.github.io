import Image from "next/image";
import { servicesAr } from "@/lib/content-ar";
import { SectionHeaderAr } from "@/components/ar/SectionHeaderAr";
import { cn } from "@/lib/utils";

/**
 * Arabic services grid. Cards are intentionally not links: the English
 * service pages would break the Arabic experience, and a paid landing page
 * should keep the visitor moving toward the contact CTA.
 */
export function ServicesAr({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const light = tone === "light";

  return (
    <section
      className={cn(
        "relative py-20 md:py-28",
        light ? "band-light" : "border-t border-white/[0.06]"
      )}
    >
      <div className="container-page">
        <div className="reveal">
          <SectionHeaderAr
            tone={tone}
            eyebrow={servicesAr.eyebrow}
            title={servicesAr.title}
            intro={servicesAr.intro}
          />
        </div>

        {/* 8 services → 2 columns on phones, 4 on desktop: no orphans */}
        <div className="reveal mt-12 grid grid-cols-2 gap-3 sm:gap-4 md:mt-16 lg:grid-cols-4">
          {servicesAr.items.map((service) => (
            <div
              key={service.title}
              className={cn(
                "group relative block overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1",
                light ? "shadow-[0_12px_28px_rgba(0,0,0,0.12)]" : "surface"
              )}
            >
              <div className="relative aspect-[4/5] w-full md:aspect-[5/4] lg:aspect-[4/5]">
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  quality={90}
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="service-card-scrim pointer-events-none absolute inset-0" />

                <div className="absolute inset-x-0 bottom-0 z-10 px-3 pb-3 pt-2 sm:px-3.5 sm:pb-3.5">
                  <h3 className="text-[0.8125rem] font-semibold leading-tight text-white sm:text-sm">
                    {service.title}
                  </h3>
                  <p className="mt-0.5 line-clamp-2 text-[0.6875rem] leading-snug text-[color:var(--color-silver-300)]">
                    {service.blurb}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
