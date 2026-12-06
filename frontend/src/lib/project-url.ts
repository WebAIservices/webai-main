import type { Project } from "@/types/content";

/** Where a project click goes: the live site, else its source code, else the portfolio. */
export function projectHref(project: Pick<Project, "links">): string {
  return project.links.live ?? project.links.github ?? "/portfolio";
}

export function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href);
}

/** Props that open external links in a new tab safely. */
export function externalLinkProps(href: string) {
  return isExternal(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}
