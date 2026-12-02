import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/page-hero";
import { FinalCta } from "@/components/sections/final-cta";
import { PortfolioListing } from "@/components/sections/portfolio-index";
import { getProjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Case Studies",
  description: "In-depth case studies covering the problem, solution, architecture, challenges and technology behind each project.",
  alternates: { canonical: "/portfolio/case-studies" },
};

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
      <PortfolioListing projects={projects} active="case-studies" />
      <FinalCta />
    </>
  );
}
