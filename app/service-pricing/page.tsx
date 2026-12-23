import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { CTAButton } from "@/components/CTAButton";
import { BreadcrumbSchema } from "@/components/BreadcrumbSchema";
import { PricingTable } from "@/components/PricingTable";
import { pricing } from "@/lib/content";
import { defaultOgImage } from "@/lib/seo";
import { site } from "@/lib/site";

const canonical = `${site.url}/service-pricing`;

export const metadata: Metadata = {
  title: "Mercedes-Benz Service Pricing Dubai | SilberArrows",
  description:
    "Transparent Mercedes-Benz service pricing in Dubai. Minor and Major service packages for all models. AED 395/hour labour rate.",
  keywords:
    "Mercedes service pricing Dubai, Mercedes service cost, Mercedes minor service price, Mercedes major service cost, Mercedes maintenance pricing Dubai",
  alternates: { canonical },
  openGraph: {
    title: "Mercedes-Benz Service Pricing Dubai | SilberArrows",
    description:
      "Transparent Mercedes-Benz service pricing in Dubai. Competitive rates for all models.",
    url: canonical,
    images: [defaultOgImage],
  },
};

export default function ServicePricingPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", href: "/" },
          { name: "Service Pricing", href: "/service-pricing" },
        ]}
      />
      <PageHero
        title="Service Pricing"
        intro={pricing.intro}
        backgroundImage="/assets/images/hero-bg-silver-optimized.avif"
        crumbs={[{ label: "Home", href: "/" }, { label: "Service Pricing" }]}
      />

      <section className="band-light py-16 md:py-24">
        <div className="container-page">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#52525b]">
              Book Your Service
            </p>
            <h2 className="text-display text-title mt-3 font-normal !text-[#111113]">
              Transparent, all-inclusive pricing
            </h2>
            <p className="mt-4 text-base text-[#4a4a52]">
              Our service pricing is packaged to include parts and labour.
            </p>
          </div>

          <PricingTable className="mt-12" rows={pricing.rows} striped tone="light" />

          <div className="mt-10">
            <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#3f3f46]">
              Mercedes EQ
            </h3>
            <PricingTable className="mt-4" rows={pricing.eq} tone="light" />
          </div>

          <ul className="mt-10 space-y-2 text-xs text-[#52525b]">
            {pricing.notes.map((n, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-[#a1a1aa]">&middot;</span>
                <span>{n}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section-band py-16 md:py-24">
        <div className="container-page">
          <div className="rounded-2xl glass-card ring-silver p-8 text-center md:p-12">
            <h3 className="text-display text-2xl font-normal text-cream md:text-4xl">
              Ready to Book?
            </h3>
            <p className="mx-auto mt-3 max-w-xl text-sm text-[color:var(--color-silver-300)] md:text-base">
              Speak directly with a service advisor for an exact quote tailored
              to your model.
            </p>
            <div className="mt-7 flex justify-center">
              <CTAButton label="Call or WhatsApp Us" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
