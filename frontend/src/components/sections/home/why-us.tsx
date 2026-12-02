import { Reveal } from "@/components/animations/reveal";
import { ArrowLink, Container, Eyebrow, Section } from "@/components/marketing/primitives";
import type { Point } from "@/types/content";

export function WhyUsSection({ points }: { points: Point[] }) {
  return (
    <Section>
      <Container className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <Eyebrow index="06">Why choose us</Eyebrow>
            <h2 className="type-h2 mt-5">
              What you can <span className="text-muted-foreground">hold us to.</span>
            </h2>
            <p className="mt-5 max-w-sm leading-relaxed text-muted-foreground">
              No inflated numbers or borrowed logos — just the standards we work to on every project, in writing.
            </p>
            <div className="mt-8">
              <ArrowLink href="/why-choose-us">Read our commitments</ArrowLink>
            </div>
          </div>
        </div>
        <dl className="grid border-t border-border sm:grid-cols-2 lg:col-span-8">
          {points.map((point, i) => (
            <Reveal key={point.title} delay={(i % 2) * 0.05} className="border-b border-border py-8 sm:odd:pr-10 sm:even:pl-10 sm:even:border-l">
              <dt className="flex items-baseline gap-3 font-heading text-[1.15rem] font-medium">
                <span className="type-meta text-brand">{String(i + 1).padStart(2, "0")}</span>
                {point.title}
              </dt>
              <dd className="mt-3 pl-8 text-[0.95rem] leading-relaxed text-muted-foreground">{point.description}</dd>
            </Reveal>
          ))}
        </dl>
      </Container>
    </Section>
  );
}
