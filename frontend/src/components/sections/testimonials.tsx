import { features } from "@agency/shared/config/features";
import { Container, Section, SectionHeader } from "@/components/marketing/primitives";
import type { Testimonial } from "@/types/content";

/**
 * Reusable testimonial section connected to the CMS. It renders nothing
 * unless the feature flag is on AND at least one approved testimonial exists,
 * so no placeholder or invented quote can ever appear publicly.
 */
export function TestimonialsSection({ testimonials }: { testimonials: Testimonial[] }) {
  const approved = testimonials.filter((t) => t.approved);
  if (!features.testimonials || approved.length === 0) return null;

  return (
    <Section tone="soft">
      <Container>
        <SectionHeader eyebrow="Client words" title="What working with us is like." align="stack" />
        <div className="grid gap-6 md:grid-cols-2">
          {approved.map((t) => (
            <figure key={`${t.name}-${t.company}`} className="rounded-2xl border border-border bg-background p-8">
              <blockquote className="font-heading text-[1.25rem] leading-snug tracking-[-0.01em]">“{t.quote}”</blockquote>
              <figcaption className="mt-8 text-[0.9rem]">
                <span className="font-medium">{t.name}</span>
                <span className="text-muted-foreground">
                  {" "}
                  · {t.role}, {t.company}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </Section>
  );
}
