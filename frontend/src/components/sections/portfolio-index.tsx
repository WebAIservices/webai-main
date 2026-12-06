import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container, Section } from "@/components/marketing/primitives";
import { ProjectCover } from "@/components/marketing/project-cover";
import { ProjectKindBadge } from "@/components/marketing/project-labels";
import { FinalCta } from "@/components/sections/final-cta";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { conceptProjects } from "@/content/projects";
import { cn } from "@/lib/utils";
import { projectCategories } from "@agency/shared/content/taxonomy";
import type { Project } from "@/types/content";

const imageSizes = "(min-width: 1320px) 400px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw";

function ProjectGrid({ projects }: { projects: Project[] }) {
  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-6 text-center sm:p-10">
        <p className="type-h4">Nothing published in this category yet</p>
        <p className="mx-auto mt-2 max-w-md text-muted-foreground">
          We only publish work we can show honestly. Browse all projects, or tell us about yours.
        </p>
        <div className="mt-6 flex justify-center gap-6 text-[0.95rem] font-medium">
          <Link href="/portfolio" className="link-underline">
            All projects
          </Link>
          <Link href="/get-quote" className="link-underline">
            Get a Quote
          </Link>
        </div>
      </div>
    );
  }
  return (
    <ul aria-label="Projects" className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
      {projects.map((project, i) => {
        const image = project.images[0];
        const titleId = `portfolio-project-${project.slug}`;
        const categories = projectCategories.filter(({ slug }) => project.categories.includes(slug));

        return (
          <li key={project.slug} className="min-w-0">
            <Link
              href={`/portfolio/${project.slug}`}
              aria-labelledby={titleId}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-brand/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              {image ? (
                <div className="relative aspect-[16/10] overflow-hidden border-b border-border bg-paper-soft">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    fetchPriority={i === 0 ? "high" : undefined}
                    loading={i === 0 ? "eager" : undefined}
                    sizes={imageSizes}
                    className="object-contain motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.015]"
                  />
                </div>
              ) : (
                <ProjectCover project={project} sizes={imageSizes} className="rounded-none border-x-0 border-t-0" />
              )}
              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <ProjectKindBadge project={project} />
                <div className="mt-2 flex items-start justify-between gap-3">
                  <h2 id={titleId} className="type-h4 font-semibold text-pretty transition-colors group-hover:text-brand">{project.title}</h2>
                  <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-brand" aria-hidden="true" />
                </div>
                <p className="mt-1.5 mb-3 text-sm leading-relaxed text-muted-foreground">{project.tagline}</p>
                {categories.length > 0 && (
                  <p className="type-meta mt-auto text-muted-foreground">{categories.map(({ title }) => title).join(" · ")}</p>
                )}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function PortfolioCollection({
  projects,
  category,
}: {
  projects: Project[];
  category?: (typeof projectCategories)[number];
}) {
  const categories = projectCategories.filter(({ slug }) => slug === category?.slug || projects.some((project) => project.categories.includes(slug)));
  const categoryLinks = [
    { href: "/portfolio", title: "All projects", current: !category },
    ...categories.map(({ slug, title }) => ({ href: `/portfolio/category/${slug}`, title, current: slug === category?.slug })),
  ];
  const crumbs = [{ label: "Portfolio", href: "/portfolio" }];
  if (category) crumbs.push({ label: category.title, href: `/portfolio/category/${category.slug}` });
  const visibleProjects = category ? projects.filter((project) => project.categories.includes(category.slug)) : projects;

  return (
    <>
      <Section size="none" tone="soft" aria-labelledby="portfolio-title" className="border-b border-border pt-5 pb-10 sm:pt-7 sm:pb-14">
        <Container>
          <Breadcrumbs items={crumbs} />
          <div className="mt-3 mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 sm:mb-6">
            <h1 id="portfolio-title" className="type-h2">{category?.title ?? "Portfolio"}</h1>
            {categories.length > 0 && (
              <nav aria-label="Project categories" className="min-w-0 max-w-full">
                <ul className="flex flex-wrap gap-1.5 sm:gap-2">
                  {categoryLinks.map(({ href, title, current }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={current ? "page" : undefined}
                        className={cn(
                          "inline-flex min-h-9 items-center rounded-full border px-2 text-xs font-medium transition-colors sm:px-3 sm:text-[0.8rem]",
                          current
                            ? "border-foreground bg-foreground text-background"
                            : "border-border bg-background text-muted-foreground hover:border-brand/35 hover:text-brand",
                        )}
                      >
                        {title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
          <ProjectGrid projects={visibleProjects} />
        </Container>
      </Section>
      <PortfolioRoadmap tone="paper" />
      <FinalCta
        tone="soft"
        title="Have a project in mind?"
        lead="Tell us what you’re building. A founder will reply within one business day."
      />
    </>
  );
}

export function PortfolioListing({ projects }: { projects: Project[] }) {
  return (
    <>
      <Section size="sm">
        <Container>
          <ProjectGrid projects={projects} />
        </Container>
      </Section>
      <PortfolioRoadmap />
    </>
  );
}

function PortfolioRoadmap({ tone = "soft" }: { tone?: "soft" | "paper" }) {
  return (
    <Section tone={tone} size="sm">
      <Container className="grid gap-6 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <p className="type-eyebrow text-muted-foreground">In the studio</p>
          <h2 className="type-h3 mt-4">Concept builds on our roadmap</h2>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-muted-foreground">
            Demonstration projects we plan to build in public. They are listed here as plans, not as finished or client
            work, and will get full write-ups once they exist.
          </p>
        </div>
        <ul className="grid border-t border-border sm:grid-cols-2 lg:col-span-8">
          {conceptProjects.map((c) => (
            <li key={c.title} className="flex items-start justify-between gap-3 border-b border-border py-4 sm:odd:pr-6 sm:even:pl-6">
              <span>
                <span className="block font-heading text-[1rem] font-medium">{c.title}</span>
                <span className="mt-1 block text-[0.875rem] text-muted-foreground">{c.description}</span>
              </span>
              <span className="shrink-0 rounded-full border border-border px-2.5 py-1 font-mono text-[0.65rem] tracking-wide text-muted-foreground uppercase">
                Planned
              </span>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

export function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-foreground">
      {children}
      <ArrowUpRight className="size-3.5" aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
