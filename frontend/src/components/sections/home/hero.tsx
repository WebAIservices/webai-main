import { Check } from "lucide-react";
import { CtaLink } from "@/components/marketing/primitives";
import { SystemDiagram } from "@/components/sections/home/system-diagram";

/** Proof points we can stand behind today — no invented numbers. */
const proofPoints = ["Founder-led: you work with the builders", "Source code published for our own work", "Replies within one business day"];

export function HomeHero() {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_75%_40%,black,transparent)]"
      />
      <div className="container-page relative grid items-center gap-14 pt-12 pb-16 sm:pt-16 sm:pb-20 lg:grid-cols-12 lg:gap-10 lg:pt-20 lg:pb-24">
        <div className="lg:col-span-6">
          <p className="type-eyebrow flex items-center gap-2.5 text-muted-foreground">
            <span aria-hidden="true" className="size-2 rounded-[2px] bg-brand" />
            Software development studio
          </p>
          <h1 className="type-display mt-7 max-w-[16ch]">
            We build digital experiences{" "}
            <span className="text-muted-foreground">that drive business growth.</span>
          </h1>
          <p className="type-lead mt-7 max-w-xl text-muted-foreground">
            From high-performance websites to scalable software and intelligent AI solutions, we transform your ideas
            into powerful digital products.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <CtaLink href="/get-quote">Start your project</CtaLink>
            <CtaLink href="/portfolio" variant="outline">
              Explore our work
            </CtaLink>
          </div>
          <ul className="mt-10 grid gap-2.5 text-[0.9rem] text-muted-foreground sm:mt-12">
            {proofPoints.map((point) => (
              <li key={point} className="flex items-center gap-2.5">
                <Check aria-hidden="true" className="size-4 shrink-0 text-brand" strokeWidth={2.25} />
                {point}
              </li>
            ))}
          </ul>
        </div>

        {/* The diagram needs ~600px to stay legible, so phones get the copy and proof points only. */}
        <div className="hidden sm:block lg:col-span-6">
          <figure className="relative rounded-2xl border border-border bg-background/80 p-4 shadow-[0_30px_80px_-40px_rgb(11_17_32/0.25)] backdrop-blur-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="type-meta text-muted-foreground">system.architecture</span>
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="size-2 rounded-full bg-border" />
                <span className="size-2 rounded-full bg-border" />
                <span className="size-2 rounded-full bg-border" />
              </span>
            </div>
            <SystemDiagram />
            <figcaption className="mt-4 border-t border-border pt-4 text-[0.8rem] leading-relaxed text-muted-foreground">
              Example architecture: three products sharing one secure API, a relational core and an AI service. Hover a
              component to trace its connections.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
