import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/marketing/page-skeleton";
import { notFound } from "next/navigation";
import { BlogListing } from "@/components/blog/blog-listing";
import { PageHero } from "@/components/marketing/page-hero";
import { FinalCta } from "@/components/sections/final-cta";
import { blogCategories, type BlogCategorySlug } from "@agency/shared/content/taxonomy";
import { getPostsByCategory } from "@/lib/content";
import { withSocial } from "@/lib/seo/metadata";

export async function generateStaticParams() {
  return blogCategories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = blogCategories.find((c) => c.slug === slug);
  if (!category) return {};
  return withSocial({
    title: `${category.title} Articles`,
    description: category.description,
    alternates: { canonical: `/blog/category/${slug}` },
  });
}

export default function BlogCategoryPage(props: PageProps<"/blog/category/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <BlogCategoryPageContent params={props.params} />
    </Suspense>
  );
}

async function BlogCategoryPageContent({ params }: { params: PageProps<"/blog/category/[slug]">["params"] }) {
  const { slug } = await params;
  const category = blogCategories.find((c) => c.slug === slug);
  if (!category) notFound();
  const posts = await getPostsByCategory(category.slug as BlogCategorySlug);
  return (
    <>
      <PageHero
        crumbs={[
          { label: "Blog", href: "/blog" },
          { label: category.title, href: `/blog/category/${category.slug}` },
        ]}
        eyebrow="Category"
        title={category.title}
        lead={category.description}
      />
      <BlogListing posts={posts} activeCategory={category.slug} />
      <FinalCta />
    </>
  );
}
