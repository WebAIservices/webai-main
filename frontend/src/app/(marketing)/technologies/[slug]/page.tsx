import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/marketing/page-skeleton";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { CheckList, Container, CtaLink, Eyebrow, RuledPoints, Section, SectionHeader } from "@/components/marketing/primitives";
import { LinkGrid, RelatedProjects, TechChips } from "@/components/marketing/related";
import { TechIcon } from "@/components/marketing/tech-icon";
import { FinalCta } from "@/components/sections/final-cta";
import { serviceTitle, technologyCategories, technologyIndex } from "@agency/shared/content/taxonomy";
import { getProjectsFor, getTechnology } from "@/lib/content";

export async function generateStaticParams() {
  return technologyIndex.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/technologies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const tech = await getTechnology(slug);
  if (!tech) return {};
  return {
    title: tech.seo.title,
    description: tech.seo.description,
    alternates: { canonical: `/technologies/${slug}` },
    openGraph: { title: tech.seo.title, description: tech.seo.description, url: `/technologies/${slug}` },
  };
}

export default function TechnologyPage(props: PageProps<"/technologies/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TechnologyPageContent params={props.params} />
    </Suspense>
  );
}

async function TechnologyPageContent({ params }: { params: PageProps<"/technologies/[slug]">["params"] }) {
  const { slug } = await params;
  const tech = await getTechnology(slug);
  if (!tech) notFound();
  const projects = await getProjectsFor({ technology: tech.slug, limit: 3 });
  const category = technologyCategories.find((c) => c.id === tech.category);

  return (
    <>
      <PageHero
        crumbs={[
          { label: "Technologies", href: "/technologies" },
          { label: tech.name, href: `/technologies/${tech.slug}` },
        ]}
        eyebrow={category?.title ?? "Technology"}
        title={tech.hero.headline}
        lead={tech.hero.intro}
        actions={
          <>
            <CtaLink href="/get-quote">Request a consultation</CtaLink>
            <CtaLink href="/get-quote" variant="outline">
              Get a quote
            </CtaLink>
          </>
        }
        aside={
          <div className="flex items-center gap-5 rounded-2xl border border-border bg-background p-7">
            <span className="grid size-16 shrink-0 place-items-center rounded-2xl border border-border">
              <TechIcon slug={tech.slug} className="size-8" />
            </span>
            <div>
              <p className="font-heading text-[1.3rem] font-medium">{tech.name}</p>
              <a
                href={tech.website}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-[0.875rem] text-muted-foreground hover:text-foreground"
              >
                Official documentation <ArrowUpRight className="size-3.5" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </div>
        }
      />

      <Section>
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Overview</Eyebrow>
            <h2 className="type-h3 mt-5">What {tech.name} is, in plain language</h2>
          </div>
          <div className="space-y-5 text-[1.075rem] leading-[1.75] text-foreground/85 lg:col-span-8">
            {tech.overview.map((p) => (
              <p key={p.slice(0, 40)}>{p}</p>
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="soft">
        <Container>
          <SectionHeader eyebrow="Why businesses use it" title={`Why teams choose ${tech.name}`} align="stack" />
          <RuledPoints points={tech.whyBusinesses} columns={2} />
        </Container>
      </Section>

      <Section>
        <Container className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Eyebrow>Our capabilities</Eyebrow>
            <h2 className="type-h2 mt-5">What we build with {tech.name}</h2>
            <CheckList items={tech.capabilities} className="mt-10" />
          </div>
          <div className="lg:col-span-7">
            <Eyebrow>Use cases</Eyebrow>
            <div className="mt-5">
              <RuledPoints points={tech.useCases} columns={2} numbered={false} />
            </div>
          </div>
        </Container>
      </Section>

      <Section tone="ink">
        <Container className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeader eyebrow="Advantages" title="Where it shines" align="stack" className="mb-10" />
            <dl className="space-y-8">
              {tech.advantages.map((a) => (
                <div key={a.title} className="border-t border-white/10 pt-6">
                  <dt className="type-h4 text-white">{a.title}</dt>
                  <dd className="mt-2 leading-relaxed text-white/60">{a.description}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-7 lg:mt-28">
              <p className="type-eyebrow text-white/50">An honest note</p>
              <h3 className="type-h4 mt-4 text-white">When something else may fit better</h3>
              <ul className="mt-5 space-y-4">
                {tech.considerations.map((c) => (
                  <li key={c} className="text-[0.95rem] leading-relaxed text-white/70">
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </Section>

      <Section size="sm">
        <Container className="grid gap-16 lg:grid-cols-2">
          <div>
            <Eyebrow>Related technologies</Eyebrow>
            <TechChips slugs={tech.related} className="mt-8" />
          </div>
          <div>
            <Eyebrow>Services using {tech.name}</Eyebrow>
            <div className="mt-8">
              <LinkGrid columns={2} links={tech.services.map((s) => ({ label: serviceTitle(s) ?? s, href: `/services/${s}` }))} />
            </div>
          </div>
        </Container>
      </Section>

      <RelatedProjects projects={projects} title={`Projects built with ${tech.name}`} tone="soft" />
      <FinalCta
        title={
          <>
            Considering {tech.name}? <span className="text-white/55">Get a straight answer on whether it fits.</span>
          </>
        }
      />
    </>
  );
}
