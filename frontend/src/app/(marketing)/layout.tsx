import { ConsentAnalytics } from "@/components/analytics/consent-analytics";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { MotionProvider } from "@/components/providers/motion-provider";
import { JsonLd } from "@/components/seo/json-ld";
import { getProjects } from "@/lib/content";
import { projectHref } from "@/lib/project-url";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/structured-data";

export default async function MarketingLayout({ children }: LayoutProps<"/">) {
  const projects = await getProjects();
  const featured = projects.find((project) => project.slug === "zafiroindio" && project.images.length > 0)
    ?? projects.find((project) => project.slug !== "codeinterview" && project.images.length > 0);
  const teaser = featured
    ? {
        title: featured.title,
        tagline: featured.tagline,
        href: projectHref(featured),
        label: featured.kind === "website-review" ? "Website review" : "Featured project",
        image: featured.images[0] ? { src: featured.images[0].src, alt: featured.images[0].alt } : undefined,
      }
    : undefined;

  return (
    <>
      <SiteHeader featuredProject={teaser} />
      <main id="main" tabIndex={-1} className="outline-none">
        <MotionProvider>{children}</MotionProvider>
      </main>
      <SiteFooter />
      <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
      <ConsentAnalytics gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />
    </>
  );
}
