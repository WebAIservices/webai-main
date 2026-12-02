import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Inbox } from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { Container, RuledPoints, Section, SectionHeader } from "@/components/marketing/primitives";
import { NewsletterInline } from "@/components/forms/newsletter-inline";
import { siteConfig } from "@agency/shared/config/site";
import { getJobOpenings } from "@/lib/content";

export const metadata: Metadata = {
  title: "Careers",
  description: `Open roles at ${siteConfig.name}. We hire engineers and designers who care about craft, clear communication and long-term ownership.`,
  alternates: { canonical: "/careers" },
};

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
      <PageHero
        crumbs={[{ label: "Careers", href: "/careers" }]}
        eyebrow="Careers"
        title={
          <>
            Build software that lasts, <span className="text-muted-foreground">with people who care how it is built.</span>
          </>
        }
        lead="We are a small, founder-led studio. When we hire, we look for engineers and designers who write clearly, own outcomes and enjoy working directly with clients."
      />
      <Section size="sm">
        <Container>
          <SectionHeader eyebrow="Open roles" title={jobs.length ? `${jobs.length} open ${jobs.length === 1 ? "role" : "roles"}` : "No open roles right now"} align="stack" className="mb-10" />
          {jobs.length > 0 ? (
            <ul className="border-t border-border">
              {jobs.map((job) => (
                <li key={job.slug} className="border-b border-border">
                  <Link href={`/careers/${job.slug}`} className="group flex flex-col gap-2 py-6 sm:flex-row sm:items-center sm:justify-between">
                    <span>
                      <span className="block font-heading text-[1.2rem] font-medium group-hover:text-brand">{job.title}</span>
                      <span className="mt-1 block text-[0.9rem] text-muted-foreground">
                        {job.department} · {job.location}
                        {job.remote ? " · Remote" : ""}
                      </span>
                    </span>
                    <ArrowUpRight aria-hidden="true" className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="grid gap-8 rounded-2xl border border-dashed border-border p-8 sm:p-12 lg:grid-cols-2 lg:items-center">
              <div>
                <Inbox className="size-7 text-muted-foreground" aria-hidden="true" />
                <p className="type-h4 mt-5">We are not hiring at the moment</p>
                <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">
                  New roles are published here first. Leave your email and we will let you know when we open one — nothing else.
                </p>
              </div>
              <NewsletterInline source="careers" buttonLabel="Notify me" />
            </div>
          )}
        </Container>
      </Section>
      <Section tone="soft">
        <Container>
          <SectionHeader eyebrow="How we work" title="What working here is like" align="stack" />
          <RuledPoints points={howWeWork} columns={2} />
        </Container>
      </Section>
    </>
  );
}
