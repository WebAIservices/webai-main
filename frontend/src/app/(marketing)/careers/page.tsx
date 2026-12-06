import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container, RuledPoints, Section } from "@/components/marketing/primitives";
import { NewsletterInline } from "@/components/forms/newsletter-inline";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { siteConfig } from "@agency/shared/config/site";
import { getJobOpenings } from "@/lib/content";
import { withSocial } from "@/lib/seo/metadata";

export const metadata: Metadata = withSocial({
  title: "Careers",
  description: `Careers at ${siteConfig.name}: how we hire engineers and designers, how we work, and how to hear when a role opens.`,
  alternates: { canonical: "/careers" },
});

const howWeWork = [
  { title: "Remote-first", description: "Written communication, clear ownership and overlap hours instead of constant meetings." },
  { title: "Real ownership", description: "Small teams mean your work ships, and you see its effect on real businesses." },
  { title: "Craft over speed theatre", description: "Code review, tests and documentation are part of the job, not extras." },
  { title: "Honest hiring", description: "A short, practical process. We reply to every applicant, whatever the outcome." },
];

export default async function CareersPage() {
  const jobs = await getJobOpenings();
  return (
    <>
      <Section size="none" tone="soft" className="bg-[radial-gradient(ellipse_at_top_right,var(--brand-soft),transparent_65%)] pt-5 pb-8 sm:pt-7 sm:pb-10">
        <Container>
          <Breadcrumbs items={[{ label: "Careers", href: "/careers" }]} />
          <h1 className="type-h2 mt-4">Careers at <span className="text-brand">{siteConfig.name}</span></h1>
          <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
            We’re a founder-led studio for engineers and designers who enjoy working directly with clients.
          </p>
          <h2 className="type-h3 mt-6 mb-3">Open roles</h2>
          {jobs.length > 0 ? (
            <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
              {jobs.map((job) => (
                <li key={job.slug}>
                  <Link href={`/careers/${job.slug}`} className="group flex items-center justify-between gap-3 px-4 py-3.5 focus-visible:outline-offset-[-3px] sm:px-5">
                    <span>
                      <span className="block font-heading text-[1.2rem] font-medium group-hover:text-brand">{job.title}</span>
                      <span className="mt-1 block text-[0.9rem] text-muted-foreground">
                        {job.department} · {job.location}
                        {job.remote ? " · Remote" : ""}
                      </span>
                    </span>
                    <ArrowUpRight aria-hidden="true" className="size-5 shrink-0 text-muted-foreground motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="grid gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5 md:grid-cols-2 md:items-center md:gap-8">
              <div>
                <p className="type-h4">No open roles right now</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Leave your email for a note when a role opens.
                </p>
              </div>
              <NewsletterInline source="careers" buttonLabel="Notify me" />
            </div>
          )}
        </Container>
      </Section>
      <Section size="none" className="border-t border-border py-7 sm:py-9">
        <Container>
          <h2 className="type-h3 mb-3">How we work</h2>
          <RuledPoints points={howWeWork} numbered={false} className="[&>div]:py-4" />
        </Container>
      </Section>
    </>
  );
}
