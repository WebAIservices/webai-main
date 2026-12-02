import Image from "next/image";
import type { Project } from "@/types/content";
import { cn } from "@/lib/utils";

const accents: Record<Project["accent"], { line: string; glow: string; dot: string }> = {
  blue: { line: "#3b82f6", glow: "rgb(59 130 246 / 0.22)", dot: "#60a5fa" },
  violet: { line: "#8b5cf6", glow: "rgb(139 92 246 / 0.22)", dot: "#a78bfa" },
  teal: { line: "#14b8a6", glow: "rgb(20 184 166 / 0.2)", dot: "#2dd4bf" },
  amber: { line: "#f59e0b", glow: "rgb(245 158 11 / 0.18)", dot: "#fbbf24" },
};

type CoverProject = Pick<Project, "title" | "tagline" | "images" | "accent" | "architecture" | "stack">;

/**
 * A project's visual. Real screenshots are framed at their natural aspect
 * ratio (never cropped); projects without a public UI get a typographic
 * cover built from their actual architecture — never a mock screenshot.
 *
 * `variant="banner"` is a compact, wide version for case-study pages, where
 * the title already appears in the page heading.
 */
export function ProjectCover({
  project,
  priority = false,
  sizes = "(min-width: 1024px) 58vw, 100vw",
  variant = "card",
  className,
}: {
  project: CoverProject;
  priority?: boolean;
  sizes?: string;
  variant?: "card" | "banner";
  className?: string;
}) {
  const image = project.images[0];
  if (image) {
    return (
      <div className={cn("overflow-hidden rounded-2xl border border-border bg-paper-soft", className)}>
        <div className="flex items-center gap-1.5 border-b border-border bg-background px-4 py-2.5" aria-hidden="true">
          <span className="size-2 rounded-full bg-border" />
          <span className="size-2 rounded-full bg-border" />
          <span className="size-2 rounded-full bg-border" />
        </div>
        <div className="relative overflow-hidden" style={{ aspectRatio: `${image.width} / ${image.height}` }}>
          <Image
            src={image.src}
            alt={image.alt}
            fill
            priority={priority}
            sizes={sizes}
            className="object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.015]"
          />
        </div>
      </div>
    );
  }

  const accent = accents[project.accent];
  const flow = project.architecture?.flow ?? [];
  const nodes = Array.from(new Set(flow.flatMap((f) => [f.from, f.to]))).slice(0, variant === "banner" ? 6 : 4);
  const banner = variant === "banner";

  return (
    <div
      className={cn("surface-ink relative overflow-hidden rounded-2xl border border-white/10", className)}
      style={{ backgroundImage: `radial-gradient(70% 90% at 90% 0%, ${accent.glow}, transparent 70%)` }}
    >
      <div
        aria-hidden="true"
        className="bg-grid absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />
      <div className={cn("relative flex flex-col justify-between gap-8 p-6 sm:p-8", banner ? "min-h-[15rem] sm:min-h-[17rem]" : "aspect-[16/10]")}>
        <div>
          <p className="type-eyebrow text-white/55">{banner ? "System architecture" : "Architecture"}</p>
          {!banner && (
            <p className="mt-3 max-w-[18ch] font-heading text-[clamp(1.4rem,1rem+1.6vw,2.1rem)] leading-tight font-medium text-white">
              {project.title}
            </p>
          )}
        </div>
        {nodes.length > 0 && (
          <ol aria-hidden="true" className={cn("flex flex-wrap items-center gap-2 font-mono text-white/80", banner ? "gap-y-3 text-[0.78rem] sm:text-[0.85rem]" : "text-[0.68rem] sm:text-[0.72rem]")}>
            {nodes.map((node, i) => (
              <li key={node} className="flex items-center gap-2">
                <span className={cn("rounded-md border border-white/12 bg-white/[0.04]", banner ? "px-3 py-2" : "px-2.5 py-1.5")}>
                  <span className="mr-1.5 inline-block size-1.5 rounded-[1px] align-middle" style={{ background: accent.dot }} />
                  {node}
                </span>
                {i < nodes.length - 1 && <span className="h-px w-4 sm:w-6" style={{ background: accent.line }} />}
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
