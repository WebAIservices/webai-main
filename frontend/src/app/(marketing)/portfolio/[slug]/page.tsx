import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/marketing/page-skeleton";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/marketing/page-hero";
import { CheckList, Container, CtaLink, Eyebrow, RuledPoints, Section, SectionHeader } from "@/components/marketing/primitives";
import { ProjectCover } from "@/components/marketing/project-cover";
import { kindLabel, projectStatusLabel } from "@/components/marketing/project-labels";
import { RelatedProjects, TechChips } from "@/components/marketing/related";
import { FinalCta } from "@/components/sections/final-cta";
import { JsonLd } from "@/components/seo/json-ld";
import { absoluteUrl, siteConfig } from "@agency/shared/config/site";
import { projects as localProjects } from "@/content/projects";
import { projectCategoryTitle } from "@agency/shared/content/taxonomy";
import { getProject, getProjects } from "@/lib/content";

export async function generateStaticParams() {
  return localProjects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/portfolio/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return {};
  const image = project.images[0];
  return {
    title: project.seo.title,
    description: project.seo.description,
    alternates: { canonical: `/portfolio/${slug}` },
    openGraph: {
      title: project.seo.title,
      description: project.seo.description,
      url: `/portfolio/${slug}`,
      ...(image ? { images: [{ url: image.src, width: image.width, height: image.height, alt: image.alt }] } : {}),
    },
  };
}

export default function ProjectPage(props: PageProps<"/portfolio/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProjectPageContent params={props.params} />
    </Suspense>
  );
}

async function ProjectPageContent({ params }: { params: PageProps<"/portfolio/[slug]">["params"] }) {
  const { slug } = await params;
  const [project, all] = await Promise.all([getProject(slug), getProjects()]);
  if (!project) notFound();
  const isWebsiteReview = project.kind === "website-review";
  const related = all
    .filter((p) => p.slug !== project.slug && p.categories.some((c) => project.categories.includes(c)))
    .concat(all.filter((p) => p.slug !== project.slug))
    .filter((p, i, arr) => arr.findIndex((x) => x.slug === p.slug) === i)
    .slice(0, 3);

  const facts = [
    { label: "Type", value: kindLabel[project.kind] },
    { label: "Status", value: projectStatusLabel(project) },
    { label: "Category", value: project.categories.map((c) => projectCategoryTitle(c)).join(", ") },
    ...(project.year ? [{ label: "Year", value: project.year }] : []),
  ];

  return (
    <>
      <PageHero
        crumbs={[
          { label: "Portfolio", href: "/portfolio" },
          { label: project.title, href: `/portfolio/${project.slug}` },
        ]}
        eyebrow={isWebsiteReview ? "Portfolio" : "Case study"}
        title={project.title}
        lead={project.tagline}
        actions={
          <>
            {project.links.live && <CtaLink href={project.links.live}>{isWebsiteReview ? "Visit live website" : "View live demo"}</CtaLink>}
            {project.links.github && (
              <CtaLink href={project.links.github} variant={project.links.live ? "outline" : "default"}>
                View source on GitHub
              </CtaLink>
            )}
          </>
        }
        aside={
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border">
            {facts.map((f) => (
              <div key={f.label} className="bg-background p-5">
                <dt className="type-eyebrow text-muted-foreground">{f.label}</dt>
                <dd className="mt-2 text-[0.95rem] font-medium">{f.value}</dd>
              </div>
            ))}
          </dl>
        }
      />

      <Section size="sm">
        <Container>
          <ProjectCover project={project} variant="banner" priority sizes="(min-width: 1280px) 1240px, 100vw" />
          {project.images[0]?.caption && <p className="mt-3 text-[0.85rem] text-muted-foreground">{project.images[0].caption}</p>}
          {!isWebsiteReview && project.kind !== "client-project" && (
            <p className="mt-6 rounded-xl border border-border bg-paper-soft px-5 py-4 text-[0.9rem] text-muted-foreground">
              This is a {kindLabel[project.kind].toLowerCase()} built by {siteConfig.team[0]?.name ?? "our founding team"},
              not paid client work. It is published to show how we approach real engineering problems.
            </p>
          )}
        </Container>
      </Section>

      <Section size="sm">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow>Overview</Eyebrow>
          </div>
          <p className="text-[1.15rem] leading-[1.75] text-foreground/85 lg:col-span-8">{project.overview}</p>
        </Container>
      </Section>

      <Section tone="soft">
        <Container className="grid gap-12 md:grid-cols-2">
          <div>
            <Eyebrow>{isWebsiteReview ? "Website purpose" : "The problem"}</Eyebrow>
            <p className="mt-6 text-[1.05rem] leading-[1.75] text-foreground/85">{project.problem}</p>
          </div>
          <div>
            <Eyebrow>{isWebsiteReview ? "Website experience" : "The solution"}</Eyebrow>
            <p className="mt-6 text-[1.05rem] leading-[1.75] text-foreground/85">{project.solution}</p>
          </div>
        </Container>
      </Section>

      <Section>
        <Container className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeader eyebrow="Features" title="What it does" align="stack" className="mb-8" />
            <CheckList items={project.features} />
          </div>
          {!isWebsiteReview && (
            <div className="lg:col-span-7">
              <SectionHeader eyebrow="Technology" title="Stack" align="stack" className="mb-8" />
              <dl className="border-t border-border">
                {project.stack.map((group) => (
                  <div key={group.label} className="grid gap-3 border-b border-border py-5 sm:grid-cols-[9rem_1fr]">
                    <dt className="type-eyebrow pt-1 text-muted-foreground">{group.label}</dt>
                    <dd className="flex flex-wrap gap-1.5">
                      {group.items.map((item) => (
                        <span key={item} className="rounded-md border border-border px-2 py-1 font-mono text-[0.75rem]">
                          {item}
                        </span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
              <TechChips slugs={project.technologies} className="mt-8" />
            </div>
          )}
        </Container>
      </Section>

      {project.architecture && (
        <Section tone="ink">
          <Container className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionHeader eyebrow="Architecture" title="How the pieces connect" align="stack" className="mb-6" />
              <p className="leading-relaxed text-white/60">{project.architecture.description}</p>
            </div>
            <ol className="space-y-3 lg:col-span-8" aria-label="Data flow">
              {project.architecture.flow.map((edge, i) => (
                <li
                  key={`${edge.from}-${edge.to}-${i}`}
                  className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 font-mono text-[0.8rem] sm:gap-5 sm:px-5"
                >
                  <span className="truncate text-white">{edge.from}</span>
                  <span className="flex items-center gap-2 text-[0.7rem] text-[#93b4ff]">
                    <span aria-hidden="true" className="hidden h-px w-6 bg-[#93b4ff]/60 sm:block" />
                    <span className="max-w-[10rem] truncate text-center sm:max-w-none">{edge.label}</span>
                    <span aria-hidden="true">→</span>
                  </span>
                  <span className="truncate text-right text-white">{edge.to}</span>
                </li>
              ))}
            </ol>
          </Container>
        </Section>
      )}

      {!isWebsiteReview && (
        <Section>
          <Container>
            <SectionHeader eyebrow="Engineering challenges" title="Problems worth writing about" align="stack" />
            <RuledPoints points={project.challenges} columns={project.challenges.length > 2 ? 3 : 2} />
            {project.outcomes.length > 0 && (
              <div className="mt-16">
                <Eyebrow>Verified outcomes</Eyebrow>
                <CheckList items={project.outcomes} className="mt-6" />
              </div>
            )}
          </Container>
        </Section>
      )}

      {project.images.length > 1 && (
        <Section tone="soft" size="sm">
          <Container>
            <SectionHeader eyebrow="Screenshots" title="From the live deployment" align="stack" className="mb-10" />
            <div className="grid items-start gap-6 md:grid-cols-3">
              {project.images.slice(1).map((image) => (
                <figure key={image.src} className={image.height > image.width ? "md:col-span-1" : "md:col-span-2"}>
                  <div className="overflow-hidden rounded-2xl border border-border bg-background">
                    <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 768px) 66vw, 100vw" className="h-auto w-full" />
                  </div>
                  {image.caption && <figcaption className="mt-3 text-[0.85rem] text-muted-foreground">{image.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </Container>
        </Section>
      )}

      <RelatedProjects projects={related} title="More projects" />
      <FinalCta
        title={
          <>
            Have a project like this? <span className="text-white/55">Tell us about it.</span>
          </>
        }
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.title,
          description: project.summary,
          url: absoluteUrl(`/portfolio/${project.slug}`),
          ...(isWebsiteReview
            ? { about: { "@type": "WebSite", url: project.links.live } }
            : { creator: { "@id": `${siteConfig.url}/#organization` } }),
          ...(project.links.github ? { codeRepository: project.links.github } : {}),
          ...(project.year ? { dateCreated: project.year } : {}),
        }}
      />
    </>
  );
}
