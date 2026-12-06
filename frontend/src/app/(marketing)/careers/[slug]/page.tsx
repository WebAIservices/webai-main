import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ApplicationForm } from "@/components/forms/application-form";
import { PageHero } from "@/components/marketing/page-hero";
import { CheckList, Container, Section } from "@/components/marketing/primitives";
import { JsonLd } from "@/components/seo/json-ld";
import { getJobOpening } from "@/lib/content";
import { jobPostingJsonLd } from "@/lib/seo/structured-data";
import { withSocial } from "@/lib/seo/metadata";

/**
 * Job pages come and go through the CMS and are often empty at build time,
 * so this route renders on request instead of from a prerendered shell.
 */
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/careers/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJobOpening(slug);
  if (!job) return { robots: { index: false } };
  return withSocial({ title: `${job.title} — Careers`, description: job.summary, alternates: { canonical: `/careers/${slug}` } });
}

/** Job pages render on request: openings come and go through the CMS. */
async function JobDetail({ params }: { params: PageProps<"/careers/[slug]">["params"] }) {
  const { slug } = await params;
  const job = await getJobOpening(slug);
  if (!job) notFound();
  return (
    <>
      <PageHero
        crumbs={[
          { label: "Careers", href: "/careers" },
          { label: job.title, href: `/careers/${job.slug}` },
        ]}
        eyebrow={job.department}
        title={job.title}
        lead={job.summary}
      />
      <Section size="sm">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="space-y-12 lg:col-span-7">
            <div>
              <h2 className="type-h3">Responsibilities</h2>
              <CheckList items={job.responsibilities} className="mt-6" />
            </div>
            <div>
              <h2 className="type-h3">Requirements</h2>
              <CheckList items={job.requirements} className="mt-6" />
            </div>
            {job.niceToHave.length > 0 && (
              <div>
                <h2 className="type-h3">Nice to have</h2>
                <CheckList items={job.niceToHave} className="mt-6" />
              </div>
            )}
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-border p-6 sm:p-8 lg:sticky lg:top-28">
              <h2 className="type-h4 mb-6">Apply for this role</h2>
              <ApplicationForm jobSlug={job.slug} />
            </div>
          </div>
        </Container>
      </Section>
      <JsonLd data={jobPostingJsonLd(job)} />
    </>
  );
}

export default function JobPage(props: PageProps<"/careers/[slug]">) {
  return (
    <Suspense fallback={<div className="container-page min-h-[60vh] py-24" />}>
      <JobDetail params={props.params} />
    </Suspense>
  );
}
