import Image from "next/image";
import {
  Sparkles,
  Star,
  Wrench,
  ShieldCheck,
  ClipboardCheck,
  Truck,
} from "lucide-react";
import { whyChooseUs } from "@/lib/content";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { cn, preserveBrandWrap } from "@/lib/utils";

const icons = [Sparkles, Star, Wrench, ClipboardCheck, ShieldCheck, Truck];

export function WhyChooseUs({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const isLight = tone === "light";

  return (
    <section
      className={cn(
        "section-band overflow-clip py-20 md:py-28",
        isLight ? "band-light" : "band-dark"
      )}
    >
      {!isLight && (
        <div className="absolute inset-0 -z-10">
          <Image
            src="/assets/images/why-choose-us-bg-optimized.webp"
            alt=""
            fill
            sizes="100vw"
            className="hidden object-cover object-center opacity-[0.14] md:block"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,5,5,0.97)_0%,rgba(5,5,5,0.86)_50%,rgba(5,5,5,0.97)_100%)]" />
        </div>
      )}

      <div className="container-page relative">
        <div className="reveal">
          <SectionHeader
            variant="split"
            tone={tone}
            eyebrow="Why Choose Us"
            title="Built For One Marque. Mercedes-Benz Specialists."
            intro="With over a decade of dedicated experience, we provide unparalleled expertise and premium service exclusively for Mercedes-Benz owners in Dubai."
          />
        </div>

        {/* Hairline grid — one cell per reason, indexed 01–06 */}
        <div
          className={cn(
            "mt-12 grid border-l border-t sm:grid-cols-2 md:mt-16 lg:grid-cols-3",
            isLight ? "border-black/10 bg-white/60" : "border-white/10"
          )}
        >
          {whyChooseUs.map((item, i) => {
            const Icon = icons[i % icons.length];
            return (
              <div
                key={item.title}
                className={cn(
                  "reveal group relative border-b border-r p-6 transition-all duration-300 md:p-8",
                  isLight
                    ? "border-black/10 hover:bg-white hover:shadow-[0_12px_32px_-20px_rgba(17,17,19,0.2)]"
                    : "border-white/10 hover:bg-white/[0.035]"
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <div
                    className={cn(
                      "relative flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-300 group-hover:-translate-y-0.5",
                      isLight
                        ? "border border-black/10 bg-[#f4f4f2] shadow-xs group-hover:bg-[#111113]"
                        : "ring-chrome bg-gradient-to-b from-white/[0.1] to-white/[0.02]"
                    )}
                  >
                    <Icon
                      size={20}
                      strokeWidth={1.6}
                      className={cn(
                        "transition-colors duration-300",
                        isLight
                          ? "text-[#111113] group-hover:text-white"
                          : "text-[color:var(--color-platinum)]"
                      )}
                    />
                  </div>
                  <span
                    aria-hidden
                    className={cn(
                      "text-4xl md:text-5xl",
                      isLight ? "index-num-light" : "index-num"
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3
                  className={cn(
                    "mt-8 text-lg font-semibold tracking-tight md:mt-10 md:text-xl",
                    isLight ? "text-[#111113]" : "text-white"
                  )}
                >
                  {preserveBrandWrap(item.title)}
                </h3>
                <p
                  className={cn(
                    "mt-2.5 text-sm leading-relaxed md:text-[0.9375rem]",
                    isLight
                      ? "text-[#4a4a52]"
                      : "text-[color:var(--color-silver-400)]"
                  )}
                >
                  {preserveBrandWrap(item.body)}
                </p>
                <span
                  className={cn(
                    "pointer-events-none absolute inset-x-0 bottom-0 h-[2px] opacity-0 transition-opacity duration-300 group-hover:opacity-80",
                    isLight
                      ? "bg-gradient-to-r from-transparent via-[#111113] to-transparent"
                      : "bg-gradient-to-r from-transparent via-[color:var(--color-platinum)] to-transparent"
                  )}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
