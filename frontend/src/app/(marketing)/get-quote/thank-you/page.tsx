import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckCircle2 } from "lucide-react";
import { ArrowLink, Container, CtaLink, Section } from "@/components/marketing/primitives";
import { siteConfig } from "@agency/shared/config/site";

export const metadata: Metadata = {
  title: "Thank you",
  description: "Your project enquiry has been received.",
  robots: { index: false, follow: false },
};

const nextSteps = [
  { title: "We read your brief", text: "A founder reviews every enquiry personally." },
  { title: "We reply within one business day", text: "Usually with clarifying questions or a link to book a call." },
  { title: "Discovery call", text: "A free 30-minute conversation about goals, scope and constraints." },
  { title: "Written estimate", text: "Scope, assumptions, timeline and options at different budgets." },
];

async function Reference({ searchParams }: { searchParams: PageProps<"/get-quote/thank-you">["searchParams"] }) {
  const params = await searchParams;
  const ref = typeof params.ref === "string" ? params.ref.replace(/[^A-Z0-9]/gi, "").slice(0, 12) : "";
  const devMode = params.mode === "development";
  return (
    <>
      {ref && (
        <p className="mt-6 font-mono text-[0.85rem] text-muted-foreground">
          Reference <span className="text-foreground">{ref}</span>
        </p>
      )}
      {devMode && (
        <p className="mt-4 rounded-lg border border-warning/30 bg-warning/5 px-4 py-3 text-[0.85rem] text-warning">
          Development mode: saved to the local development store (.data/enquiries.json). No email was sent.
        </p>
      )}
    </>
  );
}

export default function ThankYouPage(props: PageProps<"/get-quote/thank-you">) {
  return (
    <Section>
      <Container className="max-w-3xl">
        <CheckCircle2 className="size-10 text-brand" aria-hidden="true" />
        <h1 className="type-h1 mt-8">Thank you — your enquiry is with us.</h1>
        <p className="type-lead mt-6 text-muted-foreground">
          We will be in touch at the email address you gave us. {siteConfig.contact.responseTime}
        </p>
        <Suspense fallback={null}>
          <Reference searchParams={props.searchParams} />
        </Suspense>
        <ol className="mt-14 border-t border-border">
          {nextSteps.map((s, i) => (
            <li key={s.title} className="flex gap-5 border-b border-border py-6">
              <span className="type-meta pt-1 text-brand">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className="block font-heading text-[1.1rem] font-medium">{s.title}</span>
                <span className="mt-1 block text-muted-foreground">{s.text}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
          <CtaLink href="/portfolio" variant="outline">
            Browse our work
          </CtaLink>
          <ArrowLink href="/blog">Read how we plan projects</ArrowLink>
        </div>
      </Container>
    </Section>
  );
}
