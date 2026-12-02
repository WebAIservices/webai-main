import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/page-hero";
import { Container, CtaLink, Section } from "@/components/marketing/primitives";
import { TeamCard } from "@/components/marketing/team-card";
import { FinalCta } from "@/components/sections/final-cta";
import { siteConfig } from "@agency/shared/config/site";

export const metadata: Metadata = {
  title: "Our Team",
  description: `Meet the founding team of ${siteConfig.name}: engineering, client partnerships and operations — the people who will work on your project.`,
  alternates: { canonical: "/team" },
};

export default function TeamPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Team", href: "/team" }]}
        eyebrow="Our team"
        title={
          <>
            Three founders, <span className="text-muted-foreground">three clear responsibilities.</span>
          </>
        }
        lead="Engineering, client partnerships and operations each have an owner. You always know who is accountable for what."
        actions={<CtaLink href="/careers" variant="outline">Join the team</CtaLink>}
      />
      <Section>
        <Container className="grid gap-12 md:grid-cols-3">
          {siteConfig.team.map((m) => (
            <TeamCard key={m.slug} member={m} detailed />
          ))}
        </Container>
      </Section>
      <FinalCta />
    </>
  );
}
