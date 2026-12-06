import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/page-hero";
import { CtaLink } from "@/components/marketing/primitives";
import { IndustriesSection } from "@/components/sections/home/industries";
import { FinalCta } from "@/components/sections/final-cta";
import { getIndustries } from "@/lib/content";
import { withSocial } from "@/lib/seo/metadata";

export const metadata: Metadata = withSocial({
  title: "Industries We Serve",
  description:
    "Software for real estate, construction, healthcare, education, fintech, restaurants, retail, travel, logistics, manufacturing, SaaS and more.",
  alternates: { canonical: "/industries" },
});

export default async function IndustriesPage() {
  const industries = await getIndustries();
  return (
    <>
      <PageHero
        crumbs={[{ label: "Industries", href: "/industries" }]}
        eyebrow="Industries"
        title={
          <>
            Fourteen industries. <span className="text-muted-foreground">One question first: how does the work actually get done?</span>
          </>
        }
        lead="We learn your operations, data and regulations before proposing technology. Choose your industry to see the challenges we focus on and what we build."
        actions={<CtaLink href="/get-quote">Discuss your industry</CtaLink>}
      />
      <IndustriesSection showHeader={false} industries={industries.map(({ slug, name, summary }) => ({ slug, name, summary }))} />
      <FinalCta />
    </>
  );
}
