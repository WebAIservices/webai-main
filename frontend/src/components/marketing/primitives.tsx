import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Section scaffolding                                                 */
/* ------------------------------------------------------------------ */

type Tone = "paper" | "soft" | "ink";

export function Section({
  tone = "paper",
  size = "default",
  className,
  children,
  ...props
}: ComponentProps<"section"> & { tone?: Tone; size?: "default" | "sm" | "none" }) {
  return (
    <section
      className={cn(
        tone === "soft" && "bg-paper-soft",
        tone === "ink" && "surface-ink",
        size === "default" && "section-y",
        size === "sm" && "section-y-sm",
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}

export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("container-page", className)} {...props} />;
}

export function Eyebrow({ children, className, index }: { children: ReactNode; className?: string; index?: string }) {
  return (
    <p className={cn("type-eyebrow flex items-center gap-3 text-muted-foreground", className)}>
      {index && <span className="text-brand">{index}</span>}
      {index && <span aria-hidden="true" className="h-px w-6 bg-current opacity-40" />}
      <span>{children}</span>
    </p>
  );
}

export function SectionHeader({
  eyebrow,
  index,
  title,
  lead,
  action,
  align = "split",
  as: Heading = "h2",
  className,
}: {
  eyebrow?: string;
  index?: string;
  title: ReactNode;
  lead?: ReactNode;
  action?: ReactNode;
  align?: "split" | "stack" | "center";
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-12 md:mb-16",
        align === "split" && "grid gap-6 md:grid-cols-12 md:items-end",
        align === "center" && "mx-auto max-w-3xl text-center",
        className,
      )}
    >
      <div className={cn(align === "split" && "md:col-span-7")}>
        {eyebrow && <Eyebrow index={index} className={cn("mb-5", align === "center" && "justify-center")}>{eyebrow}</Eyebrow>}
        <Heading className={Heading === "h1" ? "type-h1" : "type-h2"}>{title}</Heading>
        {lead && align !== "split" && <p className="type-lead mt-5 max-w-2xl text-muted-foreground">{lead}</p>}
      </div>
      {(lead || action) && align === "split" && (
        <div className="md:col-span-5 md:pb-1">
          {lead && <p className="text-[1.05rem] leading-relaxed text-muted-foreground">{lead}</p>}
          {action && <div className="mt-6">{action}</div>}
        </div>
      )}
      {action && align !== "split" && <div className={cn("mt-8", align === "center" && "flex justify-center")}>{action}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Links & CTAs                                                        */
/* ------------------------------------------------------------------ */

export function CtaLink({
  href,
  children,
  variant = "default",
  size = "xl",
  arrow = true,
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: "default" | "ink" | "outline" | "inverse" | "ghost";
  size?: "md" | "xl";
  arrow?: boolean;
  className?: string;
}) {
  const external = /^https?:\/\//.test(href);
  const content = (
    <>
      {children}
      {arrow &&
        (external ? (
          <ArrowUpRight className="size-4 transition-transform duration-200 group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5" />
        ) : (
          <ArrowRight className="size-4 transition-transform duration-200 group-hover/button:translate-x-0.5" />
        ))}
    </>
  );
  return (
    <Button asChild variant={variant} size={size} className={className}>
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {content}
        </a>
      ) : (
        <Link href={href}>{content}</Link>
      )}
    </Button>
  );
}

export function ArrowLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const external = /^https?:\/\//.test(href);
  const Arrow = external ? ArrowUpRight : ArrowRight;
  const cls = cn(
    "group/arrow inline-flex items-center gap-1.5 text-[0.95rem] font-medium text-foreground transition-colors hover:text-brand",
    className,
  );
  const inner = (
    <>
      <span className="link-underline">{children}</span>
      <Arrow className="size-4 transition-transform duration-200 group-hover/arrow:translate-x-0.5" aria-hidden="true" />
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Small display pieces                                                */
/* ------------------------------------------------------------------ */

export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border border-border bg-background px-2 py-1 font-mono text-[0.7rem] leading-none tracking-wide text-muted-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function CheckList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("space-y-3", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-[0.975rem] leading-relaxed">
          <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-brand" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Numbered list of titled points laid out on hairline rules (used instead of card grids). */
export function RuledPoints({
  points,
  columns = 2,
  numbered = true,
  className,
}: {
  points: { title: string; description: string }[];
  columns?: 2 | 3 | 4;
  numbered?: boolean;
  className?: string;
}) {
  return (
    <dl
      className={cn(
        "grid gap-x-10 gap-y-0 border-t border-border",
        columns === 2 && "md:grid-cols-2",
        columns === 3 && "md:grid-cols-2 lg:grid-cols-3",
        columns === 4 && "md:grid-cols-2 lg:grid-cols-4",
        className,
      )}
    >
      {points.map((point, i) => (
        <div key={point.title} className="border-b border-border py-7">
          <dt className="flex items-baseline gap-4">
            {numbered && <span className="type-meta text-brand">{String(i + 1).padStart(2, "0")}</span>}
            <span className="type-h4">{point.title}</span>
          </dt>
          <dd className={cn("mt-3 leading-relaxed text-muted-foreground", numbered && "pl-9")}>{point.description}</dd>
        </div>
      ))}
    </dl>
  );
}
