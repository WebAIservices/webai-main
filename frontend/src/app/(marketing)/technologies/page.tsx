import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/marketing/page-hero";
import { Container, CtaLink, Section } from "@/components/marketing/primitives";
import { TechIcon } from "@/components/marketing/tech-icon";
import { FinalCta } from "@/components/sections/final-cta";
import { technologyCategories } from "@agency/shared/content/taxonomy";
import { getTechnologies } from "@/lib/content";
import { withSocial } from "@/lib/seo/metadata";

export const metadata: Metadata = withSocial({
  title: "Technology Stack",
  description:
    "The frontend, backend, mobile, database, cloud, platform and AI technologies we build with — chosen for maturity, maintainability and long-term support.",
  alternates: { canonical: "/technologies" },
});

export default async function TechnologiesPage() {
  const technologies = await getTechnologies();
  return (
    <>
      <PageHero
        crumbs={[{ label: "Technologies", href: "/technologies" }]}
        eyebrow="Technologies"
        title={
          <>
            Proven tools, <span className="text-muted-foreground">chosen for the long run.</span>
          </>
        }
        lead="We favour mature technologies with large communities and deep hiring pools, so your product stays easy to maintain, extend and staff. Each page explains where a tool fits — and where it does not."
        actions={<CtaLink href="/get-quote">Ask about your stack</CtaLink>}
      />
      <Section size="sm">
        <Container className="space-y-16">
          {technologyCategories.map((category) => (
            <div key={category.id} className="grid gap-8 lg:grid-cols-12">
              <h2 className="type-eyebrow pt-2 text-muted-foreground lg:col-span-3">{category.title}</h2>
              <ul className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:col-span-9 lg:grid-cols-3">
                {technologies
                  .filter((t) => t.category === category.id)
                  .map((tech) => (
                    <li key={tech.slug} className="bg-background">
                      <Link href={`/technologies/${tech.slug}`} className="group flex h-full flex-col p-6 transition-colors hover:bg-paper-soft">
                        <span className="flex items-center gap-3">
                          <TechIcon slug={tech.slug} className="size-5 text-muted-foreground transition-colors group-hover:text-foreground" />
                          <span className="font-heading text-[1.05rem] font-medium group-hover:text-brand">{tech.name}</span>
                        </span>
                        <span className="mt-3 line-clamp-3 text-[0.875rem] leading-relaxed text-muted-foreground">{tech.summary}</span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </Container>
      </Section>
      <FinalCta />
    </>
  );
}
