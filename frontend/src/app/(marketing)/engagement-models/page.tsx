import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/page-hero";
import { CheckList, Container, CtaLink, Eyebrow, Section } from "@/components/marketing/primitives";
import { FinalCta } from "@/components/sections/final-cta";
import { getEngagementModels } from "@/lib/content";
import { withSocial } from "@/lib/seo/metadata";

export const metadata: Metadata = withSocial({
  title: "Engagement Models",
  description:
    "Fixed price, time & material, or a dedicated development team: how each engagement model works, how billing works, and when each is the right choice.",
  alternates: { canonical: "/engagement-models" },
});

export default async function EngagementModelsPage() {
  const models = await getEngagementModels();
  return (
    <>
      <PageHero
        crumbs={[{ label: "Engagement models", href: "/engagement-models" }]}
        eyebrow="Engagement models"
        title={
          <>
            Choose how we work together. <span className="text-muted-foreground">We will tell you which fits.</span>
          </>
        }
        lead="The right commercial model depends on how well-defined your scope is and how long the work will run. Here is how each one works, including when it is the wrong choice."
        actions={<CtaLink href="/get-quote">Get a recommendation</CtaLink>}
      />
      {models.map((model, i) => (
        <Section key={model.slug} id={model.slug} tone={i % 2 === 1 ? "soft" : "paper"} className="scroll-mt-20">
          <Container className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="type-meta text-brand">{String(i + 1).padStart(2, "0")}</p>
              <h2 className="type-h2 mt-4">{model.title}</h2>
              <p className="type-lead mt-4 text-muted-foreground">{model.summary}</p>
              <p className="mt-6 leading-relaxed text-foreground/85">{model.description}</p>
            </div>
            <div className="grid gap-10 sm:grid-cols-2 lg:col-span-7">
              <div>
                <Eyebrow>Best for</Eyebrow>
                <CheckList items={model.bestFor} className="mt-5 text-[0.95rem]" />
              </div>
              <div>
                <Eyebrow>Not ideal for</Eyebrow>
                <ul className="mt-5 space-y-3">
                  {model.notIdealFor.map((n) => (
                    <li key={n} className="flex gap-3 text-[0.95rem] text-muted-foreground">
                      <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-current" />
                      {n}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-border bg-background p-6 sm:col-span-2">
                <p className="type-eyebrow text-muted-foreground">How billing works</p>
                <p className="mt-3 leading-relaxed">{model.howBillingWorks}</p>
                <p className="mt-4 font-mono text-[0.75rem] tracking-wide text-muted-foreground uppercase">
                  Typical: {model.typicalProjects.join(" · ")}
                </p>
              </div>
            </div>
          </Container>
        </Section>
      ))}
      <FinalCta />
    </>
  );
}
