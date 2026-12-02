import type { ReactNode } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Container, Eyebrow, Section } from "@/components/marketing/primitives";
import { JsonLd } from "@/components/seo/json-ld";
import { faqJsonLd } from "@/lib/seo/structured-data";

export function FaqList({ faqs }: { faqs: { question: string; answer: string }[] }) {
  return (
    <Accordion type="single" collapsible className="border-t border-border">
      {faqs.map((faq, i) => (
        <AccordionItem key={faq.question} value={`faq-${i}`} className="border-b border-border">
          <AccordionTrigger className="py-6 text-left font-heading text-[1.08rem] font-medium hover:no-underline">
            {faq.question}
          </AccordionTrigger>
          <AccordionContent className="pb-6 text-[0.975rem] leading-relaxed text-muted-foreground">{faq.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function FaqSection({
  faqs,
  index,
  title = "Questions we hear most.",
  aside,
  tone = "paper",
}: {
  faqs: { question: string; answer: string }[];
  index?: string;
  title?: ReactNode;
  aside?: ReactNode;
  tone?: "paper" | "soft";
}) {
  if (faqs.length === 0) return null;
  return (
    <Section tone={tone} className={tone === "paper" ? "border-t border-border" : undefined}>
      <Container className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Eyebrow index={index}>FAQ</Eyebrow>
          <h2 className={typeof title === "string" && title.length > 28 ? "type-h3 mt-5" : "type-h2 mt-5"}>{title}</h2>
          {aside && <div className="mt-6 text-muted-foreground">{aside}</div>}
        </div>
        <div className="lg:col-span-8">
          <FaqList faqs={faqs} />
        </div>
      </Container>
      <JsonLd data={faqJsonLd(faqs)} />
    </Section>
  );
}
