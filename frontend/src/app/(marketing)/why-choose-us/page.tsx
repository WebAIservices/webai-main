import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/page-hero";
import { Container, CtaLink, RuledPoints, Section, SectionHeader } from "@/components/marketing/primitives";
import { FinalCta } from "@/components/sections/final-cta";
import { differentiators } from "@/content/company";
import { withSocial } from "@/lib/seo/metadata";

export const metadata: Metadata = withSocial({
  title: "Why Choose Us",
  description:
    "Tailored solutions, scalable architecture, clean code, transparent process, security, performance, flexible engagement and long-term support.",
  alternates: { canonical: "/why-choose-us" },
});

const notPromises = [
  "Inflated statistics, borrowed logos or invented testimonials",
  "A fixed price before we understand the problem",
  "Technology chosen because it is fashionable",
  "Disappearing after launch",
];

export default function WhyChooseUsPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Why choose us", href: "/why-choose-us" }]}
        eyebrow="Why choose us"
        title={
          <>
            Standards, <span className="text-muted-foreground">not slogans.</span>
          </>
        }
        lead="We are a young studio, so we will not dazzle you with numbers. Instead, here is exactly what you can expect from us — and hold us to."
        actions={<CtaLink href="/portfolio">See our work</CtaLink>}
      />
      <Section>
        <Container>
          <SectionHeader eyebrow="Our commitments" title="What every project gets" align="stack" />
          <RuledPoints points={differentiators} columns={2} />
        </Container>
      </Section>
      <Section tone="ink">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeader eyebrow="And what you will not get" title="Things we refuse to do" align="stack" className="mb-0" />
          </div>
          <ul className="space-y-4 lg:col-span-7">
            {notPromises.map((n) => (
              <li key={n} className="flex items-start gap-4 border-b border-white/10 pb-4 text-[1.05rem] text-white/80">
                <span aria-hidden="true" className="mt-2 h-px w-5 shrink-0 bg-white/40" />
                {n}
              </li>
            ))}
          </ul>
        </Container>
      </Section>
      <FinalCta />
    </>
  );
}
