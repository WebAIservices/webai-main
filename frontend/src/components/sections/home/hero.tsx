import { Check, Network } from "lucide-react";
import { CtaLink } from "@/components/marketing/primitives";
import { SystemDiagram } from "@/components/sections/home/system-diagram";
import "./hero-architecture.css";

/** Proof points we can stand behind today — no invented numbers. */
const proofPoints = ["Founder-led: you work with the builders", "Source code published for our own work", "Replies within one business day"];

export function HomeHero() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-[radial-gradient(ellipse_at_87%_38%,var(--brand-soft),transparent_64%)]">
      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_62%_75%_at_78%_46%,black,transparent)]"
      />
      <div className="container-page relative grid items-start gap-8 pt-8 pb-9 sm:gap-9 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10 lg:pb-9 xl:gap-12">
        <div className="min-w-0">
          <p className="type-eyebrow flex items-center gap-2.5 leading-normal text-muted-foreground">
            <span aria-hidden="true" className="size-2 rounded-[2px] bg-brand" />
            Software development studio
          </p>
          <h1 className="mt-4 max-w-[22ch] text-balance font-heading text-[clamp(2.1rem,1.4rem+2.45vw,3.85rem)] leading-[1.045] font-medium tracking-[-0.038em]">
            Let&apos;s build digital experiences{" "}
            that drive <span className="text-brand">business growth.</span>
          </h1>
          <div className="mt-6 flex flex-wrap gap-2.5 sm:gap-3">
            <CtaLink href="/get-quote" size="md" className="h-11 px-3 sm:px-4">Start your project</CtaLink>
            <CtaLink href="/portfolio" size="md" variant="outline" className="h-11 px-3 sm:px-4">
              Explore our work
            </CtaLink>
          </div>
          <ul className="mt-5 flex max-w-xl flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground sm:mt-6">
            {proofPoints.map((point) => (
              <li key={point} className="flex items-center gap-2">
                <Check aria-hidden="true" className="size-4 shrink-0 text-brand" strokeWidth={2.25} />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="home-hero-architecture mx-auto w-full min-w-0 max-w-[38rem]">
          <figure className="home-hero-architecture-frame rounded-2xl border border-input bg-card p-3 shadow-[0_24px_48px_-32px_rgb(11_17_32/0.32)] sm:p-4 xl:p-5">
            <div className="mb-2.5 flex items-center gap-2.5 border-b border-border pb-3">
              <span className="grid size-7 place-items-center rounded-md bg-brand-soft text-brand" aria-hidden="true">
                <Network className="size-[0.95rem]" />
              </span>
              <span className="type-meta font-medium text-foreground">System architecture</span>
            </div>
            <SystemDiagram />
            <figcaption className="mt-2.5 border-t border-border pt-3 text-xs leading-relaxed text-muted-foreground">
              <span className="font-medium text-foreground">Three products, one secure API.</span>{" "}
              Select a component to trace its connections.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
