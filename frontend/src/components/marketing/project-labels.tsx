import type { Project } from "@/types/content";
import { cn } from "@/lib/utils";

const kindLabel: Record<Project["kind"], string> = {
  "founder-project": "Founder project",
  "client-project": "Client project",
  concept: "Concept",
};

const statusLabel: Record<Project["status"], string> = {
  live: "Live demo",
  completed: "Completed",
  "in-development": "In development",
  planned: "Planned",
};

/** Always shows what kind of work a project is, so nothing is mistaken for paid client work. */
export function ProjectKindBadge({ project, className }: { project: Pick<Project, "kind" | "status">; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-mono text-[0.7rem] tracking-wide text-muted-foreground uppercase", className)}>
      <span>{kindLabel[project.kind]}</span>
      <span aria-hidden="true" className="size-1 rounded-full bg-current opacity-50" />
      <span className="inline-flex items-center gap-1.5">
        {project.status === "live" && <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-500" />}
        {statusLabel[project.status]}
      </span>
    </span>
  );
}

export { kindLabel, statusLabel };
