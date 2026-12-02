import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/marketing/page-skeleton";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/marketing/page-hero";
import { CheckList, Container, CtaLink, Eyebrow, RuledPoints, Section, SectionHeader } from "@/components/marketing/primitives";
import { LinkGrid, RelatedProjects, TechChips } from "@/components/marketing/related";
import { FaqSection } from "@/components/sections/faq-section";
import { FinalCta } from "@/components/sections/final-cta";
import { JsonLd } from "@/components/seo/json-ld";
import { industryName, serviceGroups, serviceIndex, serviceTitle } from "@agency/shared/content/taxonomy";
import { getProjectsFor, getService, getServices } from "@/lib/content";
import { serviceJsonLd } from "@/lib/seo/structured-data";

export async function generateStaticParams() {
  return serviceIndex.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const service = await getService(slug);
  if (!service) return {};
  return {
    title: service.seo.title,
    description: service.seo.description,
    alternates: { canonical: `/services/${slug}` },
    openGraph: { title: service.seo.title, description: service.seo.description, url: `/services/${slug}` },
  };
}

export default function ServicePage(props: PageProps<"/services/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ServicePageContent params={props.params} />
    </Suspense>
  );
}

async function ServicePageContent({ params }: { params: PageProps<"/services/[slug]">["params"] }) {
  const { slug } = await params;
  const [service, services] = await Promise.all([getService(slug), getServices()]);
  if (!service) notFound();
  const projects = await getProjectsFor({ service: service.slug, limit: 3 });
  const group = serviceGroups.find((g) => g.id === service.group);
  const related = service.related
    .map((s) => services.find((x) => x.slug === s))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  return (
    <>
      <PageHero
        crumbs={[
          { label: "Services", href: "/services" },
          { label: service.title, href: `/services/${service.slug}` },
        ]}
        eyebrow={group?.title ?? "Service"}
        title={service.hero.headline}
        lead={service.hero.intro}
        actions={
          <>
            <CtaLink href={`/get-quote?service=${service.slug}`}>Get a quote</CtaLink>
            <CtaLink href="/contact" variant="outline">
              Talk to an engineer
            </CtaLink>
          </>
        }
        aside={
          <div className="rounded-2xl border border-border bg-background p-7">
            <p className="type-eyebrow text-muted-foreground">What you receive</p>
            <CheckList items={service.deliverables} className="mt-5 text-[0.95rem]" />
          </div>
        }
      />

      <Section>
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Overview</Eyebrow>
            <h2 className="type-h3 mt-5">{service.title}</h2>
            <p className="mt-3 text-muted-foreground">{service.summary}</p>
          </div>
          <div className="space-y-5 text-[1.075rem] leading-[1.75] text-foreground/85 lg:col-span-8">
            {service.introduction.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="soft">
        <Container>
          <SectionHeader eyebrow="Business benefits" title="Why it matters to the business" align="stack" />
          <RuledPoints points={service.benefits} columns={2} />
        </Container>
      </Section>

      <Section>
        <Container>
          <SectionHeader
            eyebrow="Capabilities"
            title="What we build and deliver"
            lead="The specific features and capabilities this engagement typically includes. Scope is always tailored to your project."
          />
          <RuledPoints points={service.features} columns={3} />
        </Container>
      </Section>

      <Section tone="ink">
        <Container>
          <SectionHeader eyebrow="Process" title="How the work runs" align="stack" />
          <ol className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-5">
            {service.process.map((step, i) => (
              <li key={step.title} className="bg-ink p-7">
                <span className="type-meta text-[#93b4ff]">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="type-h4 mt-4 text-white">{step.title}</h3>
                <p className="mt-3 text-[0.925rem] leading-relaxed text-white/60">{step.description}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      <Section>
        <Container className="grid gap-16 lg:grid-cols-2">
          <div>
            <Eyebrow>Technologies</Eyebrow>
            <h2 className="type-h3 mt-5 mb-8">The tools we typically use</h2>
            <TechChips slugs={service.technologies} />
          </div>
          <div>
            <Eyebrow>Industries</Eyebrow>
            <h2 className="type-h3 mt-5 mb-8">Where this service is applied</h2>
            <LinkGrid
              columns={2}
              links={service.industries.map((slug) => ({ label: industryName(slug) ?? slug, href: `/industries/${slug}` }))}
            />
          </div>
        </Container>
      </Section>

      <RelatedProjects projects={projects} title="Related projects" tone="soft" />

      <FaqSection faqs={service.faqs} title="Questions buyers ask" />

      {related.length > 0 && (
        <Section tone="soft" size="sm">
          <Container>
            <SectionHeader eyebrow="Related services" title="Often combined with" align="stack" className="mb-10" />
            <LinkGrid links={related.map((r) => ({ label: serviceTitle(r.slug) ?? r.title, href: `/services/${r.slug}`, description: r.summary }))} />
          </Container>
        </Section>
      )}

      <FinalCta
        title={
          <>
            Ready to talk {service.title}? <span className="text-white/55">Let&apos;s scope it together.</span>
          </>
        }
      />
      <JsonLd data={serviceJsonLd(service)} />
    </>
  );
}
