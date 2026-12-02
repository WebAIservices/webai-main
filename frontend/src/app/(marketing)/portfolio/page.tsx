import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/page-hero";
import { CtaLink } from "@/components/marketing/primitives";
import { FinalCta } from "@/components/sections/final-cta";
import { PortfolioListing } from "@/components/sections/portfolio-index";
import { getProjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Portfolio & Case Studies",
  description:
    "Explore founder-built software projects with public source code, alongside reviews of live business websites and online stores.",
  alternates: { canonical: "/portfolio" },
};

export default async function PortfolioPage() {
  const projects = await getProjects();
  return (
    <>
      <PageHero
        crumbs={[{ label: "Portfolio", href: "/portfolio" }]}
        eyebrow="Portfolio"
        title={
          <>
            Work you can inspect, <span className="text-muted-foreground">not just admire.</span>
          </>
        }
        lead="Explore founder-built software with public source code and reviews of live websites. Each entry is labelled by project type."
        actions={<CtaLink href="/get-quote">Start a project</CtaLink>}
      />
      <PortfolioListing projects={projects} active="all" />
      <FinalCta />
    </>
  );
}
