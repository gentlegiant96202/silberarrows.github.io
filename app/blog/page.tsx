import type { Metadata } from "next";
import { PageHero } from "@/components/sections/PageHero";
import { PostCard } from "@/components/blog/PostCard";
import { FeaturePostCard } from "@/components/blog/FeaturePostCard";
import { Pagination } from "@/components/blog/Pagination";
import { CategoryPills } from "@/components/blog/CategoryPills";
import { EmptyState } from "@/components/blog/EmptyState";
import { BreadcrumbSchema } from "@/components/BreadcrumbSchema";
import { getCategories, getPosts, POSTS_PER_PAGE } from "@/lib/blog/queries";
import { blogOgImage } from "@/lib/seo";
import { site } from "@/lib/site";

export const revalidate = 300;

const canonical = `${site.url}/blog`;

// Only promote a lead-story when there are enough follow-up posts to fill the
// grid below it. Under this threshold the page renders as a uniform grid so a
// sparse blog never balloons into a single page-sized hero.
const FEATURE_THRESHOLD = 5;

export const metadata: Metadata = {
  title: "Mercedes-Benz Blog Dubai | SilberArrows Service Guides",
  description:
    "Mercedes-Benz service guides, technical deep-dives and ownership tips from SilberArrows, Dubai's independent Mercedes specialists in Al Quoz.",
  keywords:
    "Mercedes-Benz blog Dubai, Mercedes service tips, Mercedes maintenance guides, SilberArrows blog, Mercedes-Benz ownership Dubai",
  alternates: { canonical },
  openGraph: {
    title: "Mercedes-Benz Blog Dubai | SilberArrows Service Guides",
    description:
      "Mercedes-Benz service guides, deep-dives and ownership tips from SilberArrows in Al Quoz, Dubai.",
    url: canonical,
    images: [blogOgImage],
  },
};

export default async function BlogIndexPage() {
  const [{ posts, pagination }, categories] = await Promise.all([
    getPosts(1, POSTS_PER_PAGE),
    getCategories(),
  ]);

  const showFeature = posts.length >= FEATURE_THRESHOLD;
  const featured = showFeature ? posts[0] : null;
  const gridPosts = showFeature ? posts.slice(1) : posts;

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${canonical}#collection`,
    name: "Mercedes-Benz Blog Dubai | SilberArrows",
    url: canonical,
    description:
      "Mercedes-Benz service guides, technical deep-dives and ownership tips from SilberArrows in Al Quoz, Dubai.",
    isPartOf: { "@id": `${site.url}/#organization` },
    inLanguage: "en-AE",
    hasPart: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: `${site.url}/blog/${p.slug}`,
      datePublished: p.published_at ?? p.created_at,
      dateModified: p.updated_at,
      author: p.author?.name
        ? { "@type": "Person", name: p.author.name }
        : undefined,
      image: p.hero_image ?? undefined,
    })),
  };

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", href: "/" },
          { name: "Blog", href: "/blog" },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />

      <PageHero
        title="The Journal"
        intro="Service guides, technical deep-dives, ownership advice and stories from Dubai's independent Mercedes-Benz specialists."
        backgroundImage="/assets/images/hero-bg-silver-optimized.avif"
        crumbs={[{ label: "Home", href: "/" }, { label: "Blog" }]}
      />

      <section className="band-light py-14 md:py-20">
        <div className="container-page">
          <CategoryPills categories={categories} tone="light" />

          {posts.length === 0 ? (
            <EmptyState tone="light" />
          ) : (
            <>
              {featured ? (
                <div className="mt-10">
                  <FeaturePostCard post={featured} tone="light" />
                </div>
              ) : null}

              {gridPosts.length ? (
                <div
                  className={
                    (featured ? "mt-8" : "mt-10") +
                    " grid gap-7 md:grid-cols-2 lg:grid-cols-3"
                  }
                >
                  {gridPosts.map((p) => (
                    <PostCard key={p.id} post={p} tone="light" />
                  ))}
                </div>
              ) : null}

              <Pagination
                page={1}
                totalPages={pagination.totalPages}
                basePath="/blog"
                tone="light"
              />
            </>
          )}
        </div>
      </section>
    </>
  );
}
