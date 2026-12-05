import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/marketing/page-skeleton";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { PageHero } from "@/components/marketing/page-hero";
import { CheckList, Container, CtaLink, Eyebrow, RuledPoints, Section, SectionHeader } from "@/components/marketing/primitives";
import { LinkGrid, RelatedProjects, TechChips } from "@/components/marketing/related";
import { FinalCta } from "@/components/sections/final-cta";
import { industryIndex, serviceTitle } from "@agency/shared/content/taxonomy";
import { getIndustry, getProjectsFor } from "@/lib/content";

export async function generateStaticParams() {
  return industryIndex.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: PageProps<"/industries/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const industry = await getIndustry(slug);
  if (!industry) return {};
  return {
    title: industry.seo.title,
    description: industry.seo.description,
    alternates: { canonical: `/industries/${slug}` },
    openGraph: { title: industry.seo.title, description: industry.seo.description, url: `/industries/${slug}` },
  };
}

export default function IndustryPage(props: PageProps<"/industries/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <IndustryPageContent params={props.params} />
    </Suspense>
  );
}

async function IndustryPageContent({ params }: { params: PageProps<"/industries/[slug]">["params"] }) {
  const { slug } = await params;
  const industry = await getIndustry(slug);
  if (!industry) notFound();
  const projects = await getProjectsFor({ industry: industry.slug, limit: 3 });
  const icon = industryIndex.find((i) => i.slug === industry.slug)?.icon;

  return (
    <>
      <PageHero
        crumbs={[
          { label: "Industries", href: "/industries" },
          { label: industry.name, href: `/industries/${industry.slug}` },
        ]}
        eyebrow={industry.name}
        title={industry.hero.headline}
        lead={industry.hero.intro}
        actions={
          <>
            <CtaLink href="/get-quote">Request a consultation</CtaLink>
            <CtaLink href="/get-quote" variant="outline">
              Get a quote
            </CtaLink>
          </>
        }
        aside={
          <div className="rounded-2xl border border-border bg-background p-7">
            <span className="grid size-12 place-items-center rounded-xl border border-border">
              <Icon name={icon} className="size-5" />
            </span>
            <p className="type-eyebrow mt-6 text-muted-foreground">Typical features</p>
            <CheckList items={industry.features.slice(0, 5)} className="mt-4 text-[0.95rem]" />
          </div>
        }
      />

      <Section>
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Context</Eyebrow>
            <h2 className="type-h3 mt-5">Software for {industry.name.toLowerCase()}</h2>
          </div>
          <div className="space-y-5 text-[1.075rem] leading-[1.75] text-foreground/85 lg:col-span-8">
            {industry.introduction.map((p) => (
              <p key={p.slice(0, 40)}>{p}</p>
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="soft">
        <Container>
          <SectionHeader eyebrow="Challenges" title="Problems we hear most often" align="stack" />
          <RuledPoints points={industry.challenges} columns={2} />
        </Container>
      </Section>

      <Section>
        <Container>
          <SectionHeader eyebrow="Solutions" title="What we build in response" align="stack" />
          <RuledPoints points={industry.solutions} columns={2} />
        </Container>
      </Section>

      <Section tone="ink">
        <Container className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeader eyebrow="Features" title="Capabilities that matter here" align="stack" className="mb-8" />
            <ul className="space-y-3">
              {industry.features.map((f) => (
                <li key={f} className="flex gap-3 text-white/80">
                  <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-[1px] bg-[#60a5fa]" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-7">
            <p className="type-eyebrow text-white/50">Example use cases</p>
            <dl className="mt-6 space-y-6">
              {industry.useCases.map((u) => (
                <div key={u.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                  <dt className="type-h4 text-white">{u.title}</dt>
                  <dd className="mt-2 leading-relaxed text-white/60">{u.description}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[0.8rem] text-white/60">Examples of what can be built — not descriptions of past client work.</p>
          </div>
        </Container>
      </Section>

      <Section size="sm">
        <Container className="grid gap-16 lg:grid-cols-2">
          <div>
            <Eyebrow>Recommended technologies</Eyebrow>
            <TechChips slugs={industry.technologies} className="mt-8" />
          </div>
          <div>
            <Eyebrow>Relevant services</Eyebrow>
            <div className="mt-8">
              <LinkGrid columns={2} links={industry.services.map((s) => ({ label: serviceTitle(s) ?? s, href: `/services/${s}` }))} />
            </div>
          </div>
        </Container>
      </Section>

      <RelatedProjects projects={projects} title="Relevant projects" tone="soft" />
      <FinalCta
        title={
          <>
            Building for {industry.name.toLowerCase()}? <span className="text-white/55">Let&apos;s talk about your workflow.</span>
          </>
        }
      />
    </>
  );
}
