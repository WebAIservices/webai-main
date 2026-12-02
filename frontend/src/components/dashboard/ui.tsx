import Link from "next/link";
import type { ReactNode } from "react";
import type { BadgeTone } from "@agency/shared/lib/badge-tone";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-heading text-[1.65rem] leading-tight font-medium tracking-[-0.02em]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[0.9rem] text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border border-border bg-background", className)}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3.5">
          {title && <h2 className="text-[0.95rem] font-medium">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({ label, value, hint, href, tone }: { label: string; value: ReactNode; hint?: string; href?: string; tone?: "warning" | "success" }) {
  const body = (
    <>
      <p className="text-[0.8rem] text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-2 font-heading text-[1.75rem] leading-none font-medium tracking-[-0.02em]",
          tone === "warning" && "text-warning",
          tone === "success" && "text-success",
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-2 text-[0.75rem] text-muted-foreground">{hint}</p>}
    </>
  );
  const cls = "block rounded-xl border border-border bg-background p-5 transition-colors";
  return href ? (
    <Link href={href} className={cn(cls, "hover:border-foreground/20")}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

const badgeTones = {
  neutral: "border-border bg-muted text-muted-foreground",
  blue: "border-blue-200 bg-blue-50 text-blue-700",
  violet: "border-violet-200 bg-violet-50 text-violet-700",
  amber: "border-amber-200 bg-amber-50 text-amber-800",
  green: "border-emerald-200 bg-emerald-50 text-emerald-700",
  red: "border-red-200 bg-red-50 text-red-700",
} as const;

export type { BadgeTone };
// Compile-time check that every shared tone has a style.
badgeTones satisfies Record<BadgeTone, string>;

export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center whitespace-nowrap rounded-md border px-2 py-0.5 text-[0.72rem] font-medium", badgeTones[tone])}>
      {children}
    </span>
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="px-6 py-14 text-center">
      <p className="font-medium">{title}</p>
      {description && <p className="mx-auto mt-1.5 max-w-sm text-[0.875rem] text-muted-foreground">{description}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

/** Horizontally scrollable table wrapper with consistent cell styles. */
export function DataTable({ head, children, label }: { head: ReactNode[]; children: ReactNode; label: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-left text-[0.875rem]" aria-label={label}>
        <thead>
          <tr className="border-b border-border">
            {head.map((h, i) => (
              <th key={i} scope="col" className="px-5 py-3 text-[0.75rem] font-medium tracking-wide text-muted-foreground uppercase">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, className }: { children?: ReactNode; className?: string }) {
  return <td className={cn("px-5 py-3.5 align-middle", className)}>{children}</td>;
}

export function DemoNotice({ children }: { children: ReactNode }) {
  return <p className="mb-6 rounded-lg border border-border bg-background px-4 py-3 text-[0.825rem] text-muted-foreground">{children}</p>;
}
