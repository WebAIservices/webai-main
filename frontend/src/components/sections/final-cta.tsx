import { CtaLink } from "@/components/marketing/primitives";
import { cn } from "@/lib/utils";

export function FinalCta({
  title,
  lead = "Tell us what you are trying to achieve. A founder will reply within one business day with next steps — or an honest note if we are not the right fit.",
  tone = "ink",
}: {
  title?: React.ReactNode;
  lead?: string;
  tone?: "ink" | "soft";
}) {
  const soft = tone === "soft";

  return (
    <section className={cn("relative overflow-hidden", soft ? "border-t border-border bg-brand-soft" : "surface-ink border-b border-white/10")}>
      <div
        aria-hidden="true"
        className={cn(
          "bg-grid pointer-events-none absolute inset-0 opacity-60",
          soft ? "[mask-image:radial-gradient(ellipse_60%_80%_at_75%_100%,black,transparent)]"
            : "[mask-image:radial-gradient(ellipse_60%_80%_at_50%_100%,black,transparent)]",
        )}
      />
      <div className={cn("container-page relative", soft ? "flex flex-col items-start gap-5 py-9 md:flex-row md:items-center md:justify-between lg:py-12" : "section-y")}>
        <div className="max-w-4xl">
          <h2 className={soft ? "type-h2" : "type-h1 text-white"}>
            {title ?? (
              <>
                Have an idea?{" "}
                <span className={soft ? "text-muted-foreground" : "text-white/55"}>Let&apos;s build something extraordinary.</span>
              </>
            )}
          </h2>
          <p className={cn("type-lead max-w-2xl", soft ? "mt-2 text-muted-foreground" : "mt-6 text-white/60")}>{lead}</p>
        </div>
        <div className={soft ? "shrink-0" : "mt-10 flex flex-col sm:flex-row"}>
          <CtaLink href="/get-quote">Get a free quote</CtaLink>
        </div>
      </div>
    </section>
  );
}
