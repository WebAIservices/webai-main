import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/page-hero";
import { Container, CtaLink, Section } from "@/components/marketing/primitives";
import { FinalCta } from "@/components/sections/final-cta";
import { processSteps } from "@/content/company";
import { withSocial } from "@/lib/seo/metadata";

export const metadata: Metadata = withSocial({
  title: "Our Development Methodology",
  description:
    "Our seven-phase software delivery methodology: discovery, architecture, UI/UX design, development, QA, deployment and continuous improvement.",
  alternates: { canonical: "/methodology" },
});

export default function MethodologyPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: "Methodology", href: "/methodology" }]}
        eyebrow="Methodology"
        title={
          <>
            A delivery process <span className="text-muted-foreground">you can see into at every step.</span>
          </>
        }
        lead="Seven phases, each with a defined output you review and approve. Iterative where it should be, documented where it matters."
        actions={<CtaLink href="/get-quote">Start with discovery</CtaLink>}
      />
      <Section>
        <Container>
          <ol className="border-t border-border">
            {processSteps.map((step) => (
              <li key={step.number} className="grid gap-6 border-b border-border py-12 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <span className="type-meta text-brand">Phase {step.number}</span>
                  <h2 className="type-h3 mt-3">{step.title}</h2>
                  <p className="mt-3 text-muted-foreground">{step.summary}</p>
                </div>
                <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:col-span-5">
                  {step.activities.map((a) => (
                    <li key={a} className="flex gap-3 text-[0.95rem]">
                      <span aria-hidden="true" className="mt-[0.55em] size-1.5 shrink-0 rounded-[1px] bg-brand" />
                      {a}
                    </li>
                  ))}
                </ul>
                <div className="lg:col-span-3">
                  <p className="type-eyebrow text-muted-foreground">You receive</p>
                  <p className="mt-2 font-medium">{step.output}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </Section>
      <FinalCta />
    </>
  );
}
