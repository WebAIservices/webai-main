import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/seo/breadcrumbs";
import { Eyebrow } from "@/components/marketing/primitives";
import { cn } from "@/lib/utils";

export function PageHero({
  crumbs,
  eyebrow,
  title,
  lead,
  actions,
  aside,
  tone = "paper",
  className,
}: {
  crumbs: Crumb[];
  eyebrow?: string;
  title: ReactNode;
  lead?: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  tone?: "paper" | "ink";
  className?: string;
}) {
  return (
    <section className={cn("relative overflow-hidden border-b border-border", tone === "ink" && "surface-ink border-white/10", className)}>
      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_60%_70%_at_85%_0%,black,transparent)]"
      />
      <div className="container-page relative pt-10 pb-16 sm:pt-12 lg:pb-24">
        <Breadcrumbs items={crumbs} />
        <div className={cn("mt-12 grid gap-12 lg:mt-16", aside && "lg:grid-cols-12 lg:items-end")}>
          <div className={cn(aside ? "lg:col-span-7" : "max-w-4xl")}>
            {eyebrow && <Eyebrow className="mb-6">{eyebrow}</Eyebrow>}
            <h1 className="type-h1">{title}</h1>
            {lead && <p className="type-lead mt-6 max-w-2xl text-muted-foreground">{lead}</p>}
            {actions && <div className="mt-10 flex flex-col gap-3 sm:flex-row">{actions}</div>}
          </div>
          {aside && <div className="lg:col-span-5">{aside}</div>}
        </div>
      </div>
    </section>
  );
}
