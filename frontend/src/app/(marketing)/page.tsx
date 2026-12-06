import type { Metadata } from "next";
import { HomeHero } from "@/components/sections/home/hero";
import { HomeIntro } from "@/components/sections/home/intro";
import { PortfolioShowcase } from "@/components/sections/home/portfolio-showcase";
import { FinalCta } from "@/components/sections/final-cta";
import { siteConfig } from "@agency/shared/config/site";
import { getProjects } from "@/lib/content";
import { projectHref } from "@/lib/project-url";
import { withSocial } from "@/lib/seo/metadata";

export const metadata: Metadata = withSocial({
  title: { absolute: siteConfig.seo.defaultTitle },
  description:
    `${siteConfig.name} builds websites, web and mobile applications, SaaS products and practical AI systems for growing businesses in the US, UK, Europe, the Gulf and APAC.`,
  alternates: { canonical: "/" },
});

export default async function HomePage() {
  const projects = await getProjects();
  const showcase = projects
    // Home shows the live-website entries (kind "website-review"); founder projects such as CodeInterview stay on /portfolio.
    .filter((p) => p.images.length > 0 && p.kind !== "founder-project")
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      tagline: p.tagline,
      category: p.categories[0],
      stack: p.stack.flatMap((g) => g.items).slice(0, 3),
      accent: p.accent,
      href: projectHref(p),
      image: { src: p.images[0].src, alt: p.images[0].alt },
    }));

  return (
    <>
      <HomeHero />
      <HomeIntro />
      <PortfolioShowcase projects={showcase} />
      <FinalCta />
    </>
  );
}
