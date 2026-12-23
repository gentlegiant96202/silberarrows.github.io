import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import type { BlogPostListItem } from "@/lib/blog/types";
import { formatPublishedDate } from "@/lib/blog/queries";

import { cn } from "@/lib/utils";

type FeaturePostCardProps = {
  post: BlogPostListItem;
  tone?: "dark" | "light";
};

export function FeaturePostCard({
  post,
  tone = "dark",
}: FeaturePostCardProps) {
  const href = `/blog/${post.slug}`;
  const light = tone === "light";

  return (
    <article
      className={cn(
        "group relative grid overflow-hidden rounded-3xl lg:grid-cols-12",
        light ? "surface-light" : "ring-chrome glass-card silver-glow"
      )}
    >
      <Link
        href={href}
        className="absolute inset-0 z-10"
        aria-label={post.title}
      >
        <span className="sr-only">{post.title}</span>
      </Link>

      <div
        className={cn(
          "relative aspect-[16/10] w-full overflow-hidden lg:col-span-7 lg:aspect-auto lg:min-h-[420px]",
          light ? "bg-black/[0.04]" : "bg-white/[0.04]"
        )}
      >
        {post.hero_image ? (
          <Image
            src={post.hero_image}
            alt={post.hero_image_alt ?? post.title}
            fill
            sizes="(min-width: 1024px) 58vw, 100vw"
            priority
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-white/[0.02]" />
        )}
        {!light && (
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-24 bg-gradient-to-r from-transparent to-black/40 lg:block" />
        )}
      </div>

      <div className="relative flex flex-col p-6 sm:p-8 lg:col-span-5 lg:p-10">
        <div
          className={cn(
            "flex items-center gap-2 text-[10px] uppercase tracking-[0.18em]",
            light ? "text-[#52525b]" : "text-[color:var(--color-silver-400)]"
          )}
        >
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-[9px] font-semibold",
              light ? "bg-[#111113] text-white" : "silver-chip text-silver-shine"
            )}
          >
            Featured
          </span>
          {post.category?.name ? <span>{post.category.name}</span> : null}
          {post.reading_time_minutes ? (
            <span
              className={cn(
                "ml-auto inline-flex items-center gap-1 text-[10px]",
                light ? "text-[#71717a]" : "text-[color:var(--color-silver-500)]"
              )}
            >
              <Clock size={11} />
              {post.reading_time_minutes} min read
            </span>
          ) : null}
        </div>

        <h2
          className={cn(
            "text-display mt-4 text-2xl font-normal leading-[1.08] line-clamp-3 md:text-3xl",
            light ? "text-[#111113]" : "text-cream"
          )}
        >
          {post.title}
        </h2>

        {post.excerpt ? (
          <p
            className={cn(
              "mt-4 text-sm leading-relaxed line-clamp-4 md:text-base",
              light ? "text-[#4a4a52]" : "text-[color:var(--color-silver-300)]"
            )}
          >
            {post.excerpt}
          </p>
        ) : null}

        <div
          className={cn(
            "mt-6 flex items-center gap-2 text-xs",
            light ? "text-[#52525b]" : "text-[color:var(--color-silver-400)]"
          )}
        >
          {post.author?.avatar_url ? (
            <span
              className={cn(
                "relative h-7 w-7 overflow-hidden rounded-full ring-1",
                light ? "ring-black/15" : "ring-white/15"
              )}
            >
              <Image
                src={post.author.avatar_url}
                alt={post.author.name ?? "Author"}
                fill
                sizes="28px"
                className="object-cover"
              />
            </span>
          ) : null}
          {post.author?.name ? (
            <span
              className={
                light ? "font-medium text-[#111113]" : "text-[color:var(--color-silver-300)]"
              }
            >
              {post.author.name}
            </span>
          ) : null}
          {post.author?.name && post.published_at ? (
            <span
              className={
                light ? "text-[#a1a1aa]" : "text-[color:var(--color-silver-700)]"
              }
            >
              /
            </span>
          ) : null}
          {post.published_at ? (
            <time dateTime={post.published_at}>
              {formatPublishedDate(post.published_at)}
            </time>
          ) : null}
        </div>

        <div
          className={cn(
            "mt-auto inline-flex items-center gap-2 pt-8 text-xs font-semibold uppercase tracking-[0.16em] transition",
            light
              ? "text-[#111113] group-hover:text-[#3f3f46]"
              : "text-[color:var(--color-silver-200)] group-hover:text-white"
          )}
        >
          Read article
          <ArrowUpRight
            size={14}
            className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </div>
      </div>
    </article>
  );
}
