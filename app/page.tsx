import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Hero } from "@/components/sections/Hero";
import { Reviews } from "@/components/sections/Reviews";
import { WhyChooseUs } from "@/components/sections/WhyChooseUs";
import { Services } from "@/components/sections/Services";
import { Team } from "@/components/sections/Team";
import { Contracts } from "@/components/sections/Contracts";
import { Warranty } from "@/components/sections/Warranty";
import { LatestPosts } from "@/components/sections/LatestPosts";
import { Contact } from "@/components/sections/Contact";
import { LocalBusinessSchema } from "@/components/LocalBusinessSchema";
import { OrganizationSchema } from "@/components/OrganizationSchema";
import { FAQSchema } from "@/components/FAQSchema";
import { PersonSchema } from "@/components/PersonSchema";
import { services, homeFaqs } from "@/lib/services";
import { getPosts } from "@/lib/blog/queries";
import { team } from "@/lib/content";
import { landingAr } from "@/lib/content-ar";
import { defaultOgImage } from "@/lib/seo";
import { site } from "@/lib/site";
import { preserveBrandWrap } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Mercedes Service Center Dubai | From AED 778 | SilberArrows",
  description:
    "Independent Mercedes-Benz service center in Al Quoz. Published AED 395/hr labour, 12-month warranty on parts & labour, free collection & delivery across Dubai.",
  keywords:
    "SilberArrows, Mercedes-Benz service Dubai, independent Mercedes specialist, Mercedes repair Al Quoz, Mercedes maintenance Dubai, Mercedes diagnostics, genuine parts Dubai",
  alternates: {
    canonical: site.url,
    languages: {
      en: site.url,
      ar: `${site.url}${landingAr.path}`,
      "x-default": site.url,
    },
  },
  openGraph: {
    title: "Mercedes Service Center Dubai | From AED 778 | SilberArrows",
    description:
      "Independent Mercedes-Benz service center in Al Quoz. Published AED 395/hr labour, 12-month warranty on parts & labour, free collection & delivery across Dubai.",
    url: site.url,
    images: [defaultOgImage],
  },
};

export default async function HomePage() {
  const { posts: latestPosts } = await getPosts(1, 3);
  const hasLatestPosts = latestPosts.length > 0;
  // Keep strict Black / White alternation whether or not The Journal has posts:
  // with posts:    Warranty(B) → Journal(W) → FAQs(B) → Contact(W)
  // without posts: Warranty(B) → FAQs(W)    → Contact(B)
  const faqLight = !hasLatestPosts;
  const contactTone = hasLatestPosts ? "light" : "dark";

  return (
    <>
      <LocalBusinessSchema />
      <OrganizationSchema />
      <FAQSchema items={homeFaqs} />
      <PersonSchema people={team} />
      <Hero />
      <Reviews tone="light" />
      <WhyChooseUs tone="dark" />
      <Services tone="light" />
      <Team tone="dark" />
      <Contracts tone="light" />
      <Warranty />
      <LatestPosts tone="light" />

      <section
        className={`section-band py-20 md:py-28 ${faqLight ? "band-light" : "band-dark"}`}
        aria-labelledby="home-faqs"
      >
        <div className="container-page grid gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Sticky editorial header */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <div className="flex items-center gap-3">
                <p
                  className={`text-[0.6875rem] font-semibold uppercase tracking-[0.32em] ${
                    faqLight ? "text-[#52525b]" : "text-silver-shine"
                  }`}
                >
                  Frequently Asked Questions
                </p>
              </div>
              <h2
                id="home-faqs"
                className={`text-display text-title mt-5 font-normal ${
                  faqLight ? "!text-[#111113]" : "text-cream"
                }`}
              >
                {preserveBrandWrap("Mercedes-Benz Service Dubai FAQs")}
              </h2>
            </div>
          </div>

          {/* Accordion — hairline rows */}
          <div
            className={`reveal divide-y border-y lg:col-span-8 ${
              faqLight
                ? "divide-black/10 border-black/10"
                : "divide-white/10 border-white/10"
            }`}
          >
            {homeFaqs.map((faq, i) => (
              <details key={i} className="faq-item group py-5 md:py-6">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-5 text-left marker:hidden [&::-webkit-details-marker]:hidden">
                  <span className="flex items-start gap-4">
                    <span
                      aria-hidden
                      className={`${
                        faqLight ? "index-num-light" : "index-num"
                      } mt-0.5 hidden text-lg sm:block`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={`text-base font-normal leading-snug transition-colors md:text-lg ${
                        faqLight
                          ? "font-medium text-[#111113] group-hover:text-black"
                          : "text-white group-hover:text-[color:var(--color-platinum)]"
                      }`}
                    >
                      {faq.question}
                    </span>
                  </span>
                  <span
                    className={`${
                      faqLight ? "tick-dark" : "silver-tick"
                    } mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition duration-300 group-open:rotate-45`}
                  >
                    <Plus size={14} strokeWidth={2.5} />
                  </span>
                </summary>
                <p
                  className={`mt-4 max-w-2xl whitespace-pre-line text-sm leading-relaxed sm:pl-12 md:text-[0.9375rem] ${
                    faqLight
                      ? "text-[#4a4a52]"
                      : "text-[color:var(--color-silver-300)]"
                  }`}
                >
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Contact tone={contactTone} />
      <nav
        aria-label="All Mercedes-Benz Services"
        className="sr-only"
      >
        {services.map((s) => (
          <Link key={s.slug} href={`/services/${s.slug}`}>
            {s.title}
          </Link>
        ))}
      </nav>
    </>
  );
}
