import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

type EmptyStateProps = {
  title?: string;
  description?: string;
  tone?: "dark" | "light";
};

export function EmptyState({
  title = "No posts yet",
  description = "We're working on it. Check back soon for Mercedes-Benz service guides, technical deep-dives and ownership tips from our Dubai workshop.",
  tone = "dark",
}: EmptyStateProps) {
  const light = tone === "light";
  return (
    <div
      className={cn(
        "mx-auto mt-10 max-w-xl rounded-2xl p-10 text-center",
        light ? "surface-light" : "glass-card ring-silver"
      )}
    >
      <div
        className={cn(
          "mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full ring-1",
          light
            ? "bg-black/[0.04] ring-black/10"
            : "bg-white/[0.04] ring-white/10"
        )}
      >
        <BookOpen
          size={20}
          className={
            light ? "text-[#111113]" : "text-[color:var(--color-platinum)]"
          }
        />
      </div>
      <h2
        className={cn(
          "text-display mt-5 text-2xl font-normal leading-[1.08]",
          light ? "text-[#111113]" : "text-cream"
        )}
      >
        {title}
      </h2>
      <p
        className={cn(
          "mt-3 text-sm",
          light ? "text-[#52525b]" : "text-[color:var(--color-silver-400)]"
        )}
      >
        {description}
      </p>
    </div>
  );
}
