import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/page-hero";
import { FinalCta } from "@/components/sections/final-cta";
import { PortfolioListing } from "@/components/sections/portfolio-index";
import { getProjects } from "@/lib/content";
import { withSocial } from "@/lib/seo/metadata";

export const metadata: Metadata = withSocial({
  title: "Case Studies",
  description: "In-depth case studies covering the problem, solution, architecture, challenges and technology behind each project.",
  alternates: { canonical: "/portfolio/case-studies" },
  // Hidden from navigation and the sitemap until projects have full write-ups.
  robots: { index: false, follow: true },
});

export default async function CaseStudiesPage() {
  const projects = (await getProjects()).filter((p) => p.caseStudy);
  return (
    <>
      <PageHero
        crumbs={[
          { label: "Portfolio", href: "/portfolio" },
          { label: "Case studies", href: "/portfolio/case-studies" },
        ]}
        eyebrow="Case studies"
        title={
          <>
            The thinking behind the build, <span className="text-muted-foreground">written down.</span>
          </>
        }
        lead="Problem, solution, architecture, challenges and stack — for every project with a full write-up."
      />
      <PortfolioListing projects={projects} />
      <FinalCta />
    </>
  );
}
