import type { Metadata } from "next";
import { BlogListing } from "@/components/blog/blog-listing";
import { PageHero } from "@/components/marketing/page-hero";
import { FinalCta } from "@/components/sections/final-cta";
import { getPosts } from "@/lib/content";
import { withSocial } from "@/lib/seo/metadata";

export const metadata: Metadata = withSocial({
  title: "Blog — Engineering & Product Notes",
  description: "Practical articles on software costs, AI and RAG, engagement models, MVP scoping and building software that lasts.",
  alternates: { canonical: "/blog" },
});

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <PageHero
        crumbs={[{ label: "Blog", href: "/blog" }]}
        eyebrow="Insights"
        title={
          <>
            Notes on building software <span className="text-muted-foreground">that lasts.</span>
          </>
        }
        lead="Plain-language writing for founders and business leaders on planning, budgeting and building digital products — and on using AI where it genuinely helps."
      />
      <BlogListing posts={posts} />
      <FinalCta />
    </>
  );
}
