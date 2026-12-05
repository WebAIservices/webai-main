import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container, Section } from "@/components/marketing/primitives";
import { ProjectCover } from "@/components/marketing/project-cover";
import { ProjectKindBadge } from "@/components/marketing/project-labels";
import { conceptProjects } from "@/content/projects";
import { projectCategories } from "@agency/shared/content/taxonomy";
import type { Project } from "@/types/content";
import { cn } from "@/lib/utils";

type Filter = "all" | "case-studies" | Project["categories"][number];

export function PortfolioFilters({ active }: { active: Filter }) {
  const items: { key: Filter; label: string; href: string }[] = [
    { key: "all", label: "All projects", href: "/portfolio" },
    ...projectCategories.map((c) => ({ key: c.slug as Filter, label: c.title, href: `/portfolio/category/${c.slug}` })),
    { key: "case-studies", label: "Case studies", href: "/portfolio/case-studies" },
  ];
  return (
    <nav aria-label="Portfolio categories" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          aria-current={active === item.key ? "page" : undefined}
          className={cn(
            "inline-flex h-9 shrink-0 items-center rounded-full border px-4 text-[0.85rem] font-medium transition-colors",
            active === item.key
              ? "border-foreground bg-foreground text-background"
              : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground",
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function ProjectGrid({ projects }: { projects: Project[] }) {
  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-12 text-center">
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
    <ul className="grid gap-x-10 gap-y-16 md:grid-cols-2">
      {projects.map((project, i) => (
        <li key={project.slug} className="group relative">
          <ProjectCover project={project} priority={i < 2} sizes="(min-width: 768px) 50vw, 100vw" />
          <ProjectKindBadge project={project} className="mt-6" />
          <h2 className="type-h3 mt-3">
            <Link href={`/portfolio/${project.slug}`} className="after:absolute after:inset-0 group-hover:text-brand">
              {project.title}
            </Link>
          </h2>
          <p className="mt-2 text-muted-foreground">{project.tagline}</p>
          <p className="mt-4 font-mono text-[0.72rem] tracking-wide text-muted-foreground uppercase">
            {project.categories.map((c) => projectCategories.find((x) => x.slug === c)?.title).join(" · ")}
          </p>
        </li>
      ))}
    </ul>
  );
}

export function PortfolioListing({ projects, active }: { projects: Project[]; active: Filter }) {
  return (
    <>
      <Section size="sm">
        <Container>
          <PortfolioFilters active={active} />
          <div className="mt-12">
            <ProjectGrid projects={projects} />
          </div>
        </Container>
      </Section>
      <Section tone="soft" size="sm">
        <Container className="grid gap-10 lg:grid-cols-12">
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
              <li key={c.title} className="flex items-start justify-between gap-4 border-b border-border py-5 sm:odd:pr-8 sm:even:pl-8">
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
    </>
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
