import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/page-hero";
import { ArrowLink, Container, CtaLink, Eyebrow, RuledPoints, Section, SectionHeader } from "@/components/marketing/primitives";
import { LinkGrid } from "@/components/marketing/related";
import { TeamCard } from "@/components/marketing/team-card";
import { FinalCta } from "@/components/sections/final-cta";
import { siteConfig } from "@agency/shared/config/site";
import { mission, principles, vision } from "@/content/company";
import { withSocial } from "@/lib/seo/metadata";

export const metadata: Metadata = withSocial({
  title: "About Us",
  description: `${siteConfig.name} is a founder-led software studio building websites, applications and AI systems for businesses worldwide. Meet the team and how we work.`,
  alternates: { canonical: "/about" },
});

export default function AboutPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "About", href: "/about" }]}
        eyebrow="About us"
        title={
          <>
            A small studio, <span className="text-muted-foreground">built to be a long-term technology partner.</span>
          </>
        }
        lead={`${siteConfig.name} is a founder-led studio. We bring together engineering, client partnerships and operations so you can work directly with the people responsible for your project.`}
        actions={<CtaLink href="/get-quote">Talk to the founders</CtaLink>}
      />

      <Section>
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Who we are</Eyebrow>
          </div>
          <div className="space-y-6 text-[1.1rem] leading-[1.75] text-foreground/85 lg:col-span-8">
            <p>
              We design, build and maintain software for businesses that need more than a one-off website: web applications,
              SaaS products, mobile apps, and AI systems that work with real company data. We are deliberately small, and we
              are honest about it. You will not be handed from a sales team to a project manager to an unknown developer.
            </p>
            <p>
              We work remotely with clients across the United States, the United Kingdom, Canada, Australia, the UAE,
              Singapore and Europe, overlapping with your business hours for calls and writing everything important down.
            </p>
            <p>
              We publish our own projects with their source code, because the best way to judge an engineering partner is to
              read their work.
            </p>
          </div>
        </Container>
      </Section>

      <Section tone="ink">
        <Container className="grid gap-12 md:grid-cols-2">
          <div>
            <Eyebrow className="text-white/50">Mission</Eyebrow>
            <p className="mt-6 font-heading text-[clamp(1.4rem,1.1rem+1vw,2rem)] leading-snug text-white">{mission}</p>
          </div>
          <div>
            <Eyebrow className="text-white/50">Vision</Eyebrow>
            <p className="mt-6 font-heading text-[clamp(1.4rem,1.1rem+1vw,2rem)] leading-snug text-white/75">{vision}</p>
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <SectionHeader eyebrow="Principles" title="How we make decisions" action={<ArrowLink href="/mission-and-vision">Mission & vision</ArrowLink>} />
          <RuledPoints points={principles} columns={2} />
        </Container>
      </Section>

      <Section tone="soft">
        <Container>
          <SectionHeader eyebrow="Founding team" title="The people you will work with" action={<ArrowLink href="/team">Meet the team</ArrowLink>} />
          <div className="grid gap-10 md:grid-cols-3">
            {siteConfig.team.map((m) => (
              <TeamCard key={m.slug} member={m} />
            ))}
          </div>
        </Container>
      </Section>

      <Section size="sm">
        <Container>
          <SectionHeader eyebrow="Keep exploring" title="More about how we work" align="stack" className="mb-10" />
          <LinkGrid
            links={[
              { label: "Our methodology", href: "/methodology", description: "Seven phases from discovery to support." },
              { label: "Why choose us", href: "/why-choose-us", description: "The standards we commit to in writing." },
              { label: "Engagement models", href: "/engagement-models", description: "Fixed price, time & material or a dedicated team." },
            ]}
          />
        </Container>
      </Section>
      <FinalCta />
    </>
  );
}
