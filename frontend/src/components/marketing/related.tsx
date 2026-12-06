import Link from "next/link";
import { externalLinkProps, projectHref } from "@/lib/project-url";
import { ArrowUpRight } from "lucide-react";
import { Container, Section, SectionHeader } from "@/components/marketing/primitives";
import { ProjectCover } from "@/components/marketing/project-cover";
import { ProjectKindBadge } from "@/components/marketing/project-labels";
import { TechIcon } from "@/components/marketing/tech-icon";
import { technologyName, type TechnologySlug } from "@agency/shared/content/taxonomy";
import type { Project } from "@/types/content";
import { cn } from "@/lib/utils";

export function TechChips({ slugs, className }: { slugs: TechnologySlug[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {slugs.map((slug) => (
        <li key={slug}>
          <Link
            href={`/technologies/${slug}`}
            className="inline-flex h-10 items-center gap-2.5 rounded-lg border border-border bg-background px-3.5 text-[0.9rem] transition-colors hover:border-foreground/25 hover:text-brand"
          >
            <TechIcon slug={slug} className="size-4 text-muted-foreground" />
            {technologyName(slug) ?? slug}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function LinkGrid({ links, columns = 3 }: { links: { label: string; href: string; description?: string }[]; columns?: 2 | 3 | 4 }) {
  return (
    <ul
      className={cn(
        "grid border-t border-border",
        columns === 2 && "sm:grid-cols-2",
        columns === 3 && "sm:grid-cols-2 lg:grid-cols-3",
        columns === 4 && "sm:grid-cols-2 lg:grid-cols-4",
      )}
    >
      {links.map((link) => (
        <li key={link.href} className="border-b border-border">
          <Link href={link.href} className="group flex h-full items-start justify-between gap-4 py-5 pr-4">
            <span>
              <span className="block font-heading text-[1.02rem] font-medium transition-colors group-hover:text-brand">{link.label}</span>
              {link.description && <span className="mt-1 block text-[0.875rem] leading-relaxed text-muted-foreground">{link.description}</span>}
            </span>
            <ArrowUpRight aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ProjectTeaser({ project }: { project: Project }) {
  return (
    <article className="group relative">
      <ProjectCover project={project} sizes="(min-width: 1024px) 33vw, 100vw" />
      <ProjectKindBadge project={project} className="mt-5" />
      <h3 className="type-h4 mt-2 text-[1.2rem]">
        <Link href={projectHref(project)} {...externalLinkProps(projectHref(project))} className="after:absolute after:inset-0 group-hover:text-brand">
          {project.title}
        </Link>
      </h3>
      <p className="mt-1.5 text-[0.95rem] text-muted-foreground">{project.tagline}</p>
    </article>
  );
}

export function RelatedProjects({ projects, title = "Related work", tone = "paper" }: { projects: Project[]; title?: string; tone?: "paper" | "soft" }) {
  if (projects.length === 0) return null;
  return (
    <Section tone={tone}>
      <Container>
        <SectionHeader eyebrow="Portfolio" title={title} align="stack" />
        <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <ProjectTeaser key={p.slug} project={p} />
          ))}
        </div>
      </Container>
    </Section>
  );
}
