import { notFound, permanentRedirect } from "next/navigation";
import { projects as localProjects } from "@/content/projects";
import { getProject } from "@/lib/content";
import { projectHref } from "@/lib/project-url";

/**
 * Projects no longer have their own detail page: old links go straight to the
 * project's live website (or its source code), keeping existing URLs working.
 */
export async function generateStaticParams() {
  return localProjects.map((p) => ({ slug: p.slug }));
}

export default async function ProjectRedirectPage({ params }: PageProps<"/portfolio/[slug]">) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();
  permanentRedirect(projectHref(project));
}
