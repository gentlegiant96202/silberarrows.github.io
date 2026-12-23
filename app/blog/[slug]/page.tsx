import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { Markdown } from "@/lib/blog/markdown";
import { BreadcrumbSchema } from "@/components/BreadcrumbSchema";
import { PostCard } from "@/components/blog/PostCard";
import {
  formatPublishedDate,
  getAllPublishedSlugs,
  getPostBySlug,
  getRelatedPosts,
} from "@/lib/blog/queries";
import { postEnhancements } from "@/lib/blog/post-enhancements";
import { buildPostOgImage, blogOgImage } from "@/lib/seo";
import { site } from "@/lib/site";

export const revalidate = 300;

const PLAN_LINKS = [
  {
    href: "/service-pricing",
    label: "Service Pricing",
    sub: "Minor and Major service prices by model",
  },
  {
    href: "/service-contracts",
    label: "Service Contracts",
    sub: "Prepaid ServiceCare plans at today's rates",
  },
  {
    href: "/extended-warranty",
    label: "Extended Warranty",
    sub: "Cover after the manufacturer warranty ends",
  },
] as const;

export async function generateStaticParams() {
  const slugs = await getAllPublishedSlugs();
  return slugs.map(({ slug }) => ({ slug }));
}

type RouteParams = { slug: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) {
    return {
      title: "Post Not Found | SilberArrows Blog",
      description: "The requested blog post was not found.",
      robots: { index: false, follow: true },
    };
  }
  const canonical = `${site.url}/blog/${slug}`;
  const enhancement = postEnhancements[slug];
  const title =
    enhancement?.seoTitle ??
    post.seo_title ??
    `${post.title} | SilberArrows Blog`;
  const description =
    enhancement?.seoDescription ??
    post.seo_description ??
    post.excerpt ??
    "Mercedes-Benz service guide from SilberArrows Dubai.";
  const og = buildPostOgImage({
    url: post.og_image ?? post.hero_image,
    alt: post.hero_image_alt ?? post.title,
  });

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
      images: [og],
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at,
      authors: post.author?.name ? [post.author.name] : undefined,
      tags: post.category?.name ? [post.category.name] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [og.url],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<RouteParams>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return notFound();

  const related = await getRelatedPosts(
    post.id,
    post.category?.id ?? null,
    3
  );
  const canonical = `${site.url}/blog/${slug}`;
  const ogImage = post.og_image ?? post.hero_image ?? blogOgImage.url;
  const callout = postEnhancements[slug]?.callout;

  // Surface a visible "Updated" date only when the post was revised at least
  // a day after publishing, so the label always reflects a real change.
  const publishedMs = post.published_at ? Date.parse(post.published_at) : NaN;
  const updatedMs = Date.parse(post.updated_at);
  const showUpdated =
    Number.isFinite(publishedMs) &&
    Number.isFinite(updatedMs) &&
    updatedMs - publishedMs > 24 * 60 * 60 * 1000;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${canonical}#article`,
    headline: post.title,
    description:
      postEnhancements[slug]?.seoDescription ??
      post.seo_description ??
      post.excerpt ??
      undefined,
    url: canonical,
    image: ogImage,
    datePublished: post.published_at ?? post.created_at,
    dateModified: post.updated_at,
    inLanguage: "en-AE",
    isAccessibleForFree: true,
    articleSection: post.category?.name ?? undefined,
    author: post.author
      ? {
          "@type": "Person",
          name: post.author.name,
          jobTitle: post.author.role ?? undefined,
          description: post.author.bio ?? undefined,
          image: post.author.avatar_url ?? undefined,
          worksFor: { "@id": `${site.url}/#business` },
        }
      : { "@type": "Organization", "@id": `${site.url}/#organization` },
    publisher: {
      "@type": "Organization",
      "@id": `${site.url}/#organization`,
      name: "SilberArrows",
      logo: {
        "@type": "ImageObject",
        url: `${site.url}/icon.svg`,
        width: 512,
        height: 512,
      },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    about: { "@id": `${site.url}/#business` },
  };

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", href: "/" },
          { name: "Blog", href: "/blog" },
          ...(post.category
            ? [
                {
                  name: post.category.name,
                  href: `/blog/category/${post.category.slug}`,
                },
              ]
            : []),
          { name: post.title, href: `/blog/${post.slug}` },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      <article>
        {/* ── Dark atmospheric article header ───────────────────────────── */}
        <div className="relative overflow-clip border-b border-white/[0.06] pt-24 pb-12 md:pt-32 md:pb-16">
          {post.hero_image ? (
            <div className="absolute inset-0 -z-10 overflow-hidden">
              <Image
                src={post.hero_image}
                alt={post.hero_image_alt ?? post.title}
                fill
                priority
                sizes="100vw"
                className="object-cover opacity-[0.45]"
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,5,5,0.55)_0%,rgba(5,5,5,0.85)_55%,rgba(5,5,5,0.98)_100%)]" />
            </div>
          ) : null}

          <div className="container-page">
            <nav
              aria-label="Breadcrumb"
              className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-[color:var(--color-silver-500)]"
            >
              <Link
                href="/"
                className="uppercase tracking-[0.16em] hover:text-white"
              >
                Home
              </Link>
              <span>/</span>
              <Link
                href="/blog"
                className="uppercase tracking-[0.16em] hover:text-white"
              >
                Blog
              </Link>
              {post.category ? (
                <>
                  <span>/</span>
                  <Link
                    href={`/blog/category/${post.category.slug}`}
                    className="uppercase tracking-[0.16em] hover:text-white"
                  >
                    {post.category.name}
                  </Link>
                </>
              ) : null}
            </nav>

            <header className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[color:var(--color-silver-400)]">
                {post.category?.name ? (
                  <span className="silver-chip rounded-full px-2.5 py-1 font-semibold text-silver-shine">
                    {post.category.name}
                  </span>
                ) : null}
                {post.published_at ? (
                  <time dateTime={post.published_at}>
                    {formatPublishedDate(post.published_at)}
                  </time>
                ) : null}
                {showUpdated ? (
                  <span className="text-[color:var(--color-silver-500)]">
                    Updated{" "}
                    <time dateTime={post.updated_at}>
                      {formatPublishedDate(post.updated_at)}
                    </time>
                  </span>
                ) : null}
                {post.reading_time_minutes ? (
                  <span className="inline-flex items-center gap-1 text-[color:var(--color-silver-500)]">
                    <Clock size={11} />
                    {post.reading_time_minutes} min read
                  </span>
                ) : null}
              </div>

              <h1 className="text-display mt-4 text-4xl font-normal leading-[1.08] text-cream md:text-5xl">
                {post.title}
              </h1>

              {post.excerpt ? (
                <p className="mt-5 text-lg leading-relaxed text-[color:var(--color-silver-300)]">
                  {post.excerpt}
                </p>
              ) : null}

              {post.author ? (
                <div className="mt-7 flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                  {post.author.avatar_url ? (
                    <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full ring-1 ring-white/15">
                      <Image
                        src={post.author.avatar_url}
                        alt={post.author.name}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </span>
                  ) : null}
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[color:var(--color-silver-500)]">
                      Written by
                    </p>
                    <p className="text-sm font-normal text-white">
                      {post.author.name}
                      {post.author.role ? (
                        <span className="ml-1.5 font-normal text-[color:var(--color-silver-400)]">
                          &middot; {post.author.role}
                        </span>
                      ) : null}
                    </p>
                    {post.author.bio ? (
                      <p className="mt-1.5 text-xs leading-relaxed text-[color:var(--color-silver-400)]">
                        {post.author.bio}
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </header>
          </div>
        </div>

        {/* ── Light editorial reading canvas ────────────────────────────── */}
        <div className="band-light py-14 md:py-20">
          <div className="container-page">
            <div className="grid gap-10 lg:grid-cols-[1fr_280px]">
              <div className="surface-light rounded-2xl p-7 md:p-10">
                <Markdown source={post.body} tone="light" />

                {callout ? (
                  <aside
                    aria-labelledby="post-service-callout"
                    className="mt-10 rounded-xl border border-black/10 bg-[#f6f6f4] p-6 md:p-7"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#52525b]">
                      SilberArrows Al Quoz
                    </p>
                    <h2
                      id="post-service-callout"
                      className="text-display mt-2 text-2xl font-normal text-[#111113] md:text-3xl"
                    >
                      {callout.heading}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-[#4a4a52]">
                      {callout.body}
                    </p>
                    <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                      {callout.links.map((l) => (
                        <li key={l.href}>
                          <Link
                            href={l.href}
                            className="group flex h-full items-center justify-between gap-3 rounded-lg border border-black/10 bg-white px-4 py-3 transition hover:border-black/25 hover:bg-black/[0.02]"
                          >
                            <span>
                              <span className="block text-sm font-semibold text-[#111113]">
                                {l.label}
                              </span>
                              <span className="block text-xs text-[#52525b]">
                                {l.sub}
                              </span>
                            </span>
                            <ArrowRight
                              size={14}
                              className="shrink-0 text-[#71717a] transition-transform group-hover:translate-x-1 group-hover:text-[#111113]"
                            />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </aside>
                ) : null}
              </div>

              <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
                <div className="surface-light rounded-2xl p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#52525b]">
                    Need help with your Mercedes-Benz?
                  </p>
                  <h3 className="mt-3 text-lg font-semibold text-[#111113]">
                    Speak with a specialist
                  </h3>
                  <p className="mt-2 text-sm text-[#4a4a52]">
                    Free quote, 12-month warranty on parts and labour, free
                    collection and delivery across Dubai.
                  </p>
                  <Link
                    href="/contact"
                    className="btn-obsidian mt-5 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em]"
                  >
                    Contact Us
                    <ArrowRight size={13} />
                  </Link>
                </div>

                {/* Contextual links into the commercial pages: every post feeds
                    the service / contracts / warranty cluster. */}
                <nav
                  aria-label="Plan your Mercedes-Benz ownership"
                  className="surface-light rounded-2xl p-6"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#52525b]">
                    Plan ahead
                  </p>
                  <ul className="mt-4 divide-y divide-black/[0.08]">
                    {PLAN_LINKS.map((l) => (
                      <li key={l.href}>
                        <Link
                          href={l.href}
                          className="group flex items-center justify-between gap-3 py-3 text-sm text-[#3f3f46] transition hover:text-[#111113]"
                        >
                          <span>
                            <span className="block font-semibold text-[#111113]">
                              {l.label}
                            </span>
                            <span className="block text-xs text-[#52525b]">
                              {l.sub}
                            </span>
                          </span>
                          <ArrowRight
                            size={14}
                            className="shrink-0 text-[#71717a] transition-transform group-hover:translate-x-1 group-hover:text-[#111113]"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              </aside>
            </div>

            <div className="mt-14 flex items-center justify-between">
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#3f3f46] transition hover:text-[#111113]"
              >
                <ArrowLeft size={13} /> Back to Blog
              </Link>
            </div>
          </div>
        </div>

        {related.length ? (
          <section className="section-band py-16 md:py-24">
            <div className="container-page">
              <p className="text-[11px] uppercase tracking-[0.28em] text-[color:var(--color-silver-400)]">
                Related Reading
              </p>
              <h2 className="text-display text-title mt-3 font-normal text-cream">
                More from the journal
              </h2>
              <div className="mt-8 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                {related.map((p) => (
                  <PostCard key={p.id} post={p} tone="dark" />
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </article>
    </>
  );
}
