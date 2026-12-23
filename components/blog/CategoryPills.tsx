import Link from "next/link";
import type { BlogCategory } from "@/lib/blog/types";
import { cn } from "@/lib/utils";

type CategoryPillsProps = {
  categories: BlogCategory[];
  activeSlug?: string | null;
  tone?: "dark" | "light";
};

export function CategoryPills({
  categories,
  activeSlug,
  tone = "dark",
}: CategoryPillsProps) {
  if (!categories.length) return null;
  const light = tone === "light";

  return (
    <nav
      aria-label="Blog categories"
      className="mt-2 flex flex-wrap items-center gap-2"
    >
      <Link
        href="/blog"
        className={cn(
          "rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] transition",
          activeSlug == null
            ? light
              ? "border-[#111113] bg-[#111113] text-white"
              : "silver-chip border-white/15 text-silver-shine"
            : light
              ? "border-black/15 bg-white text-[#3f3f46] hover:border-black/35 hover:text-[#111113]"
              : "border-white/10 bg-white/[0.03] text-[color:var(--color-silver-300)] hover:bg-white/[0.06] hover:text-white"
        )}
      >
        All
      </Link>
      {categories.map((c) => {
        const active = activeSlug === c.slug;
        return (
          <Link
            key={c.id}
            href={`/blog/category/${c.slug}`}
            className={cn(
              "rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] transition",
              active
                ? light
                  ? "border-[#111113] bg-[#111113] text-white"
                  : "silver-chip border-white/15 text-silver-shine"
                : light
                  ? "border-black/15 bg-white text-[#3f3f46] hover:border-black/35 hover:text-[#111113]"
                  : "border-white/10 bg-white/[0.03] text-[color:var(--color-silver-300)] hover:bg-white/[0.06] hover:text-white"
            )}
          >
            {c.name}
          </Link>
        );
      })}
    </nav>
  );
}
