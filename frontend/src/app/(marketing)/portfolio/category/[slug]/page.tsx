import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/marketing/page-skeleton";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/marketing/page-hero";
import { FinalCta } from "@/components/sections/final-cta";
import { PortfolioListing } from "@/components/sections/portfolio-index";
import { projectCategories, type ProjectCategorySlug } from "@agency/shared/content/taxonomy";
import { getProjectsByCategory } from "@/lib/content";

export async function generateStaticParams() {
  return projectCategories.map((c) => ({ slug: c.slug }));
}

function categoryOf(slug: string) {
  return projectCategories.find((c) => c.slug === slug);
}

export async function generateMetadata({ params }: PageProps<"/portfolio/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = categoryOf(slug);
  if (!category) return {};
  const projects = await getProjectsByCategory(category.slug);
  return {
    title: `${category.title} Portfolio`,
    description: `Explore ${category.title} projects, with feature overviews and links to live websites or source code where available.`,
    alternates: { canonical: `/portfolio/category/${slug}` },
    // Thin category pages stay out of the index until they have projects.
    robots: projects.length === 0 ? { index: false, follow: true } : undefined,
  };
}

export default function PortfolioCategoryPage(props: PageProps<"/portfolio/category/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PortfolioCategoryPageContent params={props.params} />
    </Suspense>
  );
}

async function PortfolioCategoryPageContent({ params }: { params: PageProps<"/portfolio/category/[slug]">["params"] }) {
  const { slug } = await params;
  const category = categoryOf(slug);
  if (!category) notFound();
  const projects = await getProjectsByCategory(category.slug as ProjectCategorySlug);
  return (
    <>
      <PageHero
        crumbs={[
          { label: "Portfolio", href: "/portfolio" },
          { label: category.title, href: `/portfolio/category/${category.slug}` },
        ]}
        eyebrow="Portfolio"
        title={category.title}
        lead={`${projects.length} published ${projects.length === 1 ? "project" : "projects"} in this category.`}
      />
      <PortfolioListing projects={projects} active={category.slug} />
      <FinalCta />
    </>
  );
}
