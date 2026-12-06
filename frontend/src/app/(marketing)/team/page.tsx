import type { Metadata } from "next";
import { Container, CtaLink, Section } from "@/components/marketing/primitives";
import { TeamCard } from "@/components/marketing/team-card";
import { FinalCta } from "@/components/sections/final-cta";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { siteConfig } from "@agency/shared/config/site";
import { withSocial } from "@/lib/seo/metadata";

export const metadata: Metadata = withSocial({
  title: "Our Team",
  description: `Meet the founding team of ${siteConfig.name}: engineering, client partnerships and operations — the people who will work on your project.`,
  alternates: { canonical: "/team" },
});

export default function TeamPage() {
  return (
    <>
      <Section size="none" tone="soft" className="bg-[radial-gradient(ellipse_at_top_right,var(--brand-soft),transparent_65%)] pt-5 pb-10 sm:pt-7 sm:pb-14">
        <Container>
          <Breadcrumbs items={[{ label: "Team", href: "/team" }]} />
          <div className="mt-4 mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 sm:mb-8">
            <div className="max-w-3xl">
              <h1 className="type-h2 text-pretty">
                Meet the people behind <span className="text-brand">{siteConfig.name}.</span>
              </h1>
              <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
                Engineering, client partnerships and operations each have an owner. You always know who is accountable for what.
              </p>
            </div>
            <CtaLink href="/careers" size="md" variant="outline" className="h-11">Join the team</CtaLink>
          </div>
          <ul aria-label="Team members" className="flex flex-wrap gap-4">
            {siteConfig.team.map((member) => (
              <li key={member.slug} className="w-full min-w-0 sm:flex-[1_1_45%] lg:basis-[30%]">
                <TeamCard member={member} detailed />
              </li>
            ))}
          </ul>
        </Container>
      </Section>
      <FinalCta tone="soft" title="Have a project in mind?" lead="Tell us what you’re building. A founder will reply within one business day." />
    </>
  );
}
