import { ArrowLink, CheckList, Container, Section, SectionHeader } from "@/components/marketing/primitives";
import type { EngagementModel } from "@/types/content";

export function EngagementSection({ models }: { models: EngagementModel[] }) {
  return (
    <Section>
      <Container>
        <SectionHeader
          eyebrow="Engagement models"
          index="08"
          title={
            <>
              Three ways to work together. One standard of delivery.
            </>
          }
          lead="We will recommend the model that suits your project — and tell you when a different one would cost you less."
          action={<ArrowLink href="/engagement-models">Compare in detail</ArrowLink>}
        />
        <div className="grid border-t border-border md:grid-cols-3">
          {models.map((model, i) => (
            <article
              key={model.slug}
              className="flex flex-col border-b border-border py-10 md:border-b-0 md:px-8 md:first:pl-0 md:last:pr-0 md:[&:not(:first-child)]:border-l"
            >
              <p className="type-meta text-brand">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="type-h3 mt-4">{model.title}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{model.summary}</p>
              <p className="type-eyebrow mt-8 mb-4 text-muted-foreground">Ideal for</p>
              <CheckList items={model.bestFor.slice(0, 3)} className="text-[0.95rem]" />
              <div className="mt-auto pt-8">
                <ArrowLink href={`/engagement-models#${model.slug}`}>How {model.title.toLowerCase()} works</ArrowLink>
              </div>
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}
