import Image from "next/image";
import {
  Sparkles,
  Star,
  Wrench,
  ShieldCheck,
  ClipboardCheck,
  Truck,
} from "lucide-react";
import { whyChooseUsAr } from "@/lib/content-ar";
import { SectionHeaderAr } from "@/components/ar/SectionHeaderAr";
import { cn } from "@/lib/utils";

const icons = [Sparkles, Star, Wrench, ClipboardCheck, ShieldCheck, Truck];

export function WhyChooseUsAr({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const light = tone === "light";

  return (
    <section
      className={cn(
        "relative overflow-clip py-20 md:py-28",
        light ? "band-light" : "border-t border-white/[0.06]"
      )}
    >
      {!light && (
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
          <SectionHeaderAr
            tone={tone}
            eyebrow={whyChooseUsAr.eyebrow}
            title={whyChooseUsAr.title}
            intro={whyChooseUsAr.intro}
          />
        </div>

        {/* Hairline grid — logical borders so the frame mirrors in RTL */}
        <div
          className={cn(
            "mt-12 grid border-s border-t sm:grid-cols-2 md:mt-16 lg:grid-cols-3",
            light
              ? "border-black/10 bg-white shadow-[0_12px_36px_rgba(0,0,0,0.04)]"
              : "border-white/10"
          )}
        >
          {whyChooseUsAr.items.map((item, i) => {
            const Icon = icons[i % icons.length];
            return (
              <div
                key={item.title}
                className={cn(
                  "reveal group relative border-b border-e p-6 transition-colors duration-300 md:p-8",
                  light
                    ? "border-black/10 hover:bg-[#f6f6f4]"
                    : "border-white/10 hover:bg-white/[0.03]"
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <div
                    className={cn(
                      "relative flex h-11 w-11 items-center justify-center rounded-xl",
                      light
                        ? "bg-[#111113] text-white"
                        : "ring-chrome bg-gradient-to-b from-white/[0.1] to-white/[0.02]"
                    )}
                  >
                    <Icon
                      size={20}
                      strokeWidth={1.6}
                      className={
                        light ? "text-white" : "text-[color:var(--color-platinum)]"
                      }
                    />
                  </div>
                  <span
                    aria-hidden
                    dir="ltr"
                    className={cn(
                      "text-4xl md:text-5xl",
                      light ? "index-num-light" : "index-num"
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3
                  className={cn(
                    "mt-8 text-lg font-semibold md:mt-10 md:text-xl",
                    light ? "text-[#111113]" : "text-white"
                  )}
                >
                  {item.title}
                </h3>
                <p
                  className={cn(
                    "mt-2.5 text-sm leading-relaxed md:text-[15px]",
                    light ? "text-[#4a4a52]" : "text-[color:var(--color-silver-400)]"
                  )}
                >
                  {item.body}
                </p>
                <span
                  className={cn(
                    "pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-70",
                    light ? "via-[#111113]" : "via-[color:var(--color-platinum)]"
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
