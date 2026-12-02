import type { Metadata } from "next";
import { Suspense } from "react";
import { Clock, FileText, ShieldCheck } from "lucide-react";
import { QuoteForm } from "@/components/forms/quote-form";
import { Container, Section } from "@/components/marketing/primitives";
import { FaqList } from "@/components/sections/faq-section";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { siteConfig } from "@agency/shared/config/site";
import { getFaqs } from "@/lib/content";

export const metadata: Metadata = {
  title: "Get a Quote",
  description: "Tell us about your project and receive a written estimate with the assumptions behind it. A founder replies within one business day.",
  alternates: { canonical: "/get-quote" },
};

const promises = [
  { icon: Clock, title: "Reply within one business day", text: "From a founder, not an automated sequence." },
  { icon: FileText, title: "A written estimate", text: "Scope, assumptions and options at different budgets." },
  { icon: ShieldCheck, title: "Confidential by default", text: "We are happy to sign an NDA before details are shared." },
];

export default async function GetQuotePage() {
  const faqs = await getFaqs("quote");
  return (
    <>
      <Section size="none" className="border-b border-border">
        <Container className="pt-10 pb-12 sm:pt-12">
          <Breadcrumbs items={[{ label: "Get a quote", href: "/get-quote" }]} />
          <div className="mt-12 max-w-3xl lg:mt-14">
            <p className="type-eyebrow text-muted-foreground">Project enquiry</p>
            <h1 className="type-h1 mt-5">
              Tell us what you want to build. <span className="text-muted-foreground">We will tell you how.</span>
            </h1>
          </div>
        </Container>
      </Section>
      <Section size="sm">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="rounded-2xl border border-border bg-background p-6 sm:p-10">
              <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
                <QuoteForm />
              </Suspense>
            </div>
          </div>
          <aside className="space-y-10 lg:col-span-4">
            <ul className="space-y-6">
              {promises.map(({ icon: IconC, title, text }) => (
                <li key={title} className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border">
                    <IconC className="size-4.5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-medium">{title}</span>
                    <span className="mt-0.5 block text-[0.9rem] text-muted-foreground">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
            {siteConfig.contact.email && (
              <p className="text-[0.9rem] text-muted-foreground">
                Prefer email? Write to{" "}
                <a href={`mailto:${siteConfig.contact.salesEmail}`} className="link-underline text-foreground">
                  {siteConfig.contact.salesEmail}
                </a>
                .
              </p>
            )}
            <div>
              <p className="type-eyebrow mb-2 text-muted-foreground">Before you start</p>
              <FaqList faqs={faqs} />
            </div>
          </aside>
        </Container>
      </Section>
    </>
  );
}
