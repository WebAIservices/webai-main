import type { Metadata } from "next";
import { PortfolioCollection } from "@/components/sections/portfolio-index";
import { getProjects } from "@/lib/content";

export const metadata: Metadata = {
  title: "Portfolio & Case Studies",
  description:
    "Explore founder-built software projects with public source code, alongside reviews of live business websites and online stores.",
  alternates: { canonical: "/portfolio" },
};

export default async function PortfolioPage() {
  const projects = await getProjects();
  return <PortfolioCollection projects={projects} />;
}
