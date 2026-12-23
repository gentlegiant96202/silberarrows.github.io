import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type PaginationProps = {
  page: number;
  totalPages: number;
  /**
   * Canonical base path for page 1 — e.g. "/blog" or
   * "/blog/category/eq-electric". Pages 2..N append "/page/N".
   */
  basePath: string;
  tone?: "dark" | "light";
};

function buildHref(basePath: string, page: number): string {
  const clean = basePath.replace(/\/$/, "");
  if (page <= 1) return clean || "/";
  return `${clean}/page/${page}`;
}

export function Pagination({
  page,
  totalPages,
  basePath,
  tone = "dark",
}: PaginationProps) {
  if (totalPages <= 1) return null;
  const light = tone === "light";
  const prev = page > 1 ? page - 1 : null;
  const next = page < totalPages ? page + 1 : null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const visible = pages.filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1
  );

  const linkClass = light
    ? "border-black/15 bg-white text-[#3f3f46] hover:border-black/35 hover:text-[#111113]"
    : "border-white/10 bg-white/[0.03] text-[color:var(--color-silver-300)] hover:bg-white/[0.06] hover:text-white";
  const disabledClass = light
    ? "border-black/10 bg-black/[0.02] text-[#a1a1aa]"
    : "border-white/5 bg-white/[0.01] text-[color:var(--color-silver-600)]";

  return (
    <nav
      aria-label="Blog pagination"
      className="mt-12 flex items-center justify-center gap-1.5"
    >
      {prev ? (
        <Link
          href={buildHref(basePath, prev)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-normal uppercase tracking-[0.16em] transition",
            linkClass
          )}
          rel="prev"
        >
          <ChevronLeft size={13} />
          Prev
        </Link>
      ) : (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-normal uppercase tracking-[0.16em]",
            disabledClass
          )}
        >
          <ChevronLeft size={13} />
          Prev
        </span>
      )}

      {visible.map((p, i) => {
        const showGap = i > 0 && p - visible[i - 1] > 1;
        const isActive = p === page;
        return (
          <span key={p} className="inline-flex items-center gap-1.5">
            {showGap ? (
              <span className={light ? "px-1 text-[#a1a1aa]" : "px-1 text-[color:var(--color-silver-600)]"}>
                …
              </span>
            ) : null}
            {isActive ? (
              <span
                aria-current="page"
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-lg text-xs font-semibold",
                  light ? "bg-[#111113] text-white" : "silver-chip text-silver-shine"
                )}
              >
                {p}
              </span>
            ) : (
              <Link
                href={buildHref(basePath, p)}
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-normal transition",
                  linkClass
                )}
              >
                {p}
              </Link>
            )}
          </span>
        );
      })}

      {next ? (
        <Link
          href={buildHref(basePath, next)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-normal uppercase tracking-[0.16em] transition",
            linkClass
          )}
          rel="next"
        >
          Next
          <ChevronRight size={13} />
        </Link>
      ) : (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-normal uppercase tracking-[0.16em]",
            disabledClass
          )}
        >
          Next
          <ChevronRight size={13} />
        </span>
      )}
    </nav>
  );
}
