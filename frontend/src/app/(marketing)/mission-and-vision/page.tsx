import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/page-hero";
import { Container, Eyebrow, RuledPoints, Section, SectionHeader } from "@/components/marketing/primitives";
import { FinalCta } from "@/components/sections/final-cta";
import { siteConfig } from "@agency/shared/config/site";
import { mission, principles, vision } from "@/content/company";
import { withSocial } from "@/lib/seo/metadata";

export const metadata: Metadata = withSocial({
  title: "Mission & Vision",
  description: `The mission, vision and working principles behind ${siteConfig.name}: honest estimates, ownership of outcomes, documentation and simplicity.`,
  alternates: { canonical: "/mission-and-vision" },
});

export default function MissionVisionPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Mission & vision", href: "/mission-and-vision" }]}
        eyebrow="Mission & vision"
        title={
          <>
            Why we exist, <span className="text-muted-foreground">and what we are building towards.</span>
          </>
        }
      />
      <Section>
        <Container className="grid gap-16">
          <div className="grid gap-8 lg:grid-cols-12">
            <Eyebrow className="lg:col-span-3">Our mission</Eyebrow>
            <p className="font-heading text-[clamp(1.6rem,1.2rem+1.6vw,2.6rem)] leading-[1.2] tracking-[-0.02em] lg:col-span-9">{mission}</p>
          </div>
          <div className="grid gap-8 border-t border-border pt-16 lg:grid-cols-12">
            <Eyebrow className="lg:col-span-3">Our vision</Eyebrow>
            <p className="font-heading text-[clamp(1.6rem,1.2rem+1.6vw,2.6rem)] leading-[1.2] tracking-[-0.02em] text-muted-foreground lg:col-span-9">
              {vision}
            </p>
          </div>
        </Container>
      </Section>
      <Section tone="soft">
        <Container>
          <SectionHeader eyebrow="Principles" title="Four principles we will not trade away" align="stack" />
          <RuledPoints points={principles} columns={2} />
        </Container>
      </Section>
      <FinalCta />
    </>
  );
}
