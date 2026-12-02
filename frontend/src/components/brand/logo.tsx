import { cn } from "@/lib/utils";
import { siteConfig } from "@agency/shared/config/site";

/**
 * Brand mark: a "T" assembled from mosaic tiles, with the accent tile being
 * set into place. Replace this component (and public/brand assets) when the
 * final brand is chosen.
 */
export function LogoMark({ className, accent = "var(--brand)" }: { className?: string; accent?: string }) {
  return (
    <svg viewBox="0 0 30 30" aria-hidden="true" className={cn("size-7 shrink-0", className)}>
      <rect x="1" y="1" width="8" height="8" rx="1.6" fill="currentColor" />
      <rect x="11" y="1" width="8" height="8" rx="1.6" fill="currentColor" />
      <rect x="21" y="1" width="8" height="8" rx="1.6" fill={accent} />
      <rect x="11" y="11" width="8" height="8" rx="1.6" fill="currentColor" />
      <rect x="11" y="21" width="8" height="8" rx="1.6" fill="currentColor" opacity="0.55" />
    </svg>
  );
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  const [first, ...rest] = siteConfig.name.split(" ");
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      {!compact && (
        <span className="font-heading text-[1.15rem] leading-none font-semibold tracking-[-0.02em]">
          {first}
          {rest.length > 0 && <span className="font-normal text-muted-foreground"> {rest.join(" ")}</span>}
        </span>
      )}
    </span>
  );
}
