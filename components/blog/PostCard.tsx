import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";
import type { BlogPostListItem } from "@/lib/blog/types";
import { formatPublishedDate } from "@/lib/blog/queries";
import { cn } from "@/lib/utils";

type PostCardProps = {
  post: BlogPostListItem;
  tone?: "dark" | "light";
};

export function PostCard({ post, tone = "dark" }: PostCardProps) {
  const href = `/blog/${post.slug}`;
  const isLight = tone === "light";

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl transition duration-300",
        isLight
          ? "surface-light"
          : "ring-silver glass-card hover:-translate-y-0.5 silver-glow"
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
          "relative aspect-[16/9] w-full overflow-hidden",
          isLight ? "bg-black/[0.04]" : "bg-white/[0.04]"
        )}
      >
        {post.hero_image ? (
          <Image
            src={post.hero_image}
            alt={post.hero_image_alt ?? post.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-white/[0.02]" />
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div
          className={cn(
            "flex items-center gap-2 text-[0.625rem] uppercase tracking-[0.18em]",
            isLight
              ? "text-[#52525b]"
              : "text-[color:var(--color-silver-400)]"
          )}
        >
          {post.category?.name ? (
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-[0.5625rem] font-semibold",
                isLight ? "chip-light" : "silver-chip text-silver-shine"
              )}
            >
              {post.category.name}
            </span>
          ) : null}
          {post.reading_time_minutes ? (
            <span
              className={cn(
                "ml-auto inline-flex items-center gap-1 text-[0.625rem]",
                isLight
                  ? "text-[#63636b]"
                  : "text-[color:var(--color-silver-500)]"
              )}
            >
              <Clock size={11} />
              {post.reading_time_minutes} min read
            </span>
          ) : null}
        </div>

        <h3
          className={cn(
            "mt-3 text-lg font-semibold leading-snug line-clamp-2",
            isLight ? "text-[#111113]" : "text-white"
          )}
        >
          {post.title}
        </h3>

        {post.excerpt ? (
          <p
            className={cn(
              "mt-2.5 text-sm leading-relaxed line-clamp-3",
              isLight
                ? "text-[#4a4a52]"
                : "text-[color:var(--color-silver-300)]"
            )}
          >
            {post.excerpt}
          </p>
        ) : null}

        <div
          className={cn(
            "mt-auto flex items-center gap-2 pt-5 text-xs",
            isLight
              ? "text-[#52525b]"
              : "text-[color:var(--color-silver-400)]"
          )}
        >
          {post.author?.avatar_url ? (
            <span
              className={cn(
                "relative h-6 w-6 overflow-hidden rounded-full ring-1",
                isLight ? "ring-black/15" : "ring-white/15"
              )}
            >
              <Image
                src={post.author.avatar_url}
                alt={post.author.name ?? "Author"}
                fill
                sizes="24px"
                className="object-cover"
              />
            </span>
          ) : null}
          {post.author?.name ? (
            <span
              className={cn(
                isLight
                  ? "font-medium text-[#111113]"
                  : "text-[color:var(--color-silver-300)]"
              )}
            >
              {post.author.name}
            </span>
          ) : null}
          {post.author?.name && post.published_at ? (
            <span
              className={cn(
                isLight ? "text-black/25" : "text-[color:var(--color-silver-700)]"
              )}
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
      </div>
    </article>
  );
}
