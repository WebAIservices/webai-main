"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ProjectCover } from "@/components/marketing/project-cover";
import { ProjectKindBadge } from "@/components/marketing/project-labels";
import { projectCategories } from "@agency/shared/content/taxonomy";
import type { Project } from "@/types/content";
import { cn } from "@/lib/utils";

type FeaturedProject = Pick<
  Project,
  "slug" | "title" | "tagline" | "summary" | "kind" | "status" | "categories" | "stack" | "links" | "images" | "accent" | "architecture"
>;

export function FeaturedWork({ projects }: { projects: FeaturedProject[] }) {
  const categories = useMemo(
    () => projectCategories.filter((c) => projects.some((p) => p.categories.includes(c.slug))),
    [projects],
  );
  const [filter, setFilter] = useState<string>("all");
  const visible = filter === "all" ? projects : projects.filter((p) => p.categories.includes(filter as Project["categories"][number]));

  return (
    <div>
      <div role="group" aria-label="Filter projects by category" className="-mx-1 mb-12 flex gap-2 overflow-x-auto px-1 pb-1">
        {[{ slug: "all", title: "All work" }, ...categories].map((category) => {
          const active = filter === category.slug;
          return (
            <button
              key={category.slug}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(category.slug)}
              className={cn(
                "h-9 shrink-0 rounded-full border px-4 text-[0.85rem] font-medium transition-colors",
                active
                  ? "border-foreground bg-foreground text-background"
                  : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground",
              )}
            >
              {category.title}
            </button>
          );
        })}
      </div>

      <ul className="space-y-20 lg:space-y-28">
        {visible.map((project, i) => (
          <li key={project.slug} className="group grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <Link
              href={`/portfolio/${project.slug}`}
              className={cn("block lg:col-span-7", i % 2 === 1 && "lg:order-2")}
              aria-label={`${project.title} case study`}
              tabIndex={-1}
            >
              <ProjectCover project={project} priority={i === 0} />
            </Link>
            <div className="lg:col-span-5">
              <ProjectKindBadge project={project} />
              <h3 className="type-h2 mt-4">
                <Link href={`/portfolio/${project.slug}`} className="hover:text-brand">
                  {project.title}
                </Link>
              </h3>
              <p className="mt-2 font-heading text-[1.1rem] text-muted-foreground">{project.tagline}</p>
              <p className="mt-5 leading-relaxed text-muted-foreground">{project.summary}</p>
              <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Technologies">
                {project.stack.flatMap((g) => g.items).slice(0, 6).map((item) => (
                  <li key={item} className="rounded-md border border-border px-2 py-1 font-mono text-[0.7rem] text-muted-foreground">
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-[0.925rem] font-medium">
                <Link href={`/portfolio/${project.slug}`} className="group/cs inline-flex items-center gap-1.5 text-foreground hover:text-brand">
                  Read case study
                  <ArrowRight className="size-4 transition-transform group-hover/cs:translate-x-0.5" aria-hidden="true" />
                </Link>
                {project.links.live && (
                  <a href={project.links.live} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
                    Live demo <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                )}
                {project.links.github && (
                  <a href={project.links.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
                    Source <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
