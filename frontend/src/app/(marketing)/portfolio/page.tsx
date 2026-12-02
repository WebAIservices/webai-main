import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/page-hero";
import { CtaLink } from "@/components/marketing/primitives";
import { FinalCta } from "@/components/sections/final-cta";
import { PortfolioListing } from "@/components/sections/portfolio-index";
import { getProjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Portfolio & Case Studies",
  description:
    "Real software projects with public source code and live demos — web applications, AI tools and backend systems, each with an honest write-up of the problem and architecture.",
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
        lead="Every project here links to its source code, and most to a live demo. They are founder-built projects, labelled as such — we do not present personal work as paid client engagements."
        actions={<CtaLink href="/get-quote">Start a project</CtaLink>}
      />
      <PortfolioListing projects={projects} active="all" />
      <FinalCta />
    </>
  );
}
