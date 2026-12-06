import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/marketing/page-skeleton";
import { notFound } from "next/navigation";
import { PortableBody } from "@/components/blog/portable-body";
import { formatDate } from "@/components/marketing/post-card";
import { Container, Section } from "@/components/marketing/primitives";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { getLegalPage, legalPages } from "@/content/legal";
import { markdownToPortableText, tableOfContents } from "@/lib/content/markdown";
import { withSocial } from "@/lib/seo/metadata";

export async function generateStaticParams() {
  return legalPages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/legal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = getLegalPage(slug);
  if (!page) return {};
  return withSocial({ title: page.title, description: page.summary, alternates: { canonical: `/legal/${slug}` } });
}

export default function LegalPage(props: PageProps<"/legal/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LegalPageContent params={props.params} />
    </Suspense>
  );
}

async function LegalPageContent({ params }: { params: PageProps<"/legal/[slug]">["params"] }) {
  const { slug } = await params;
  const page = getLegalPage(slug);
  if (!page) notFound();
  const body = markdownToPortableText(page.body, `${slug}-`);
  const toc = tableOfContents(body);
  const headings = body.filter((b) => b._type === "block" && (b.style === "h2" || b.style === "h3"));
  const headingIds = Object.fromEntries(headings.map((b, i) => [b._key, toc[i]?.id ?? b._key]));

  return (
    <Section size="sm">
      <Container>
        <Breadcrumbs items={[{ label: page.title, href: `/legal/${page.slug}` }]} />
        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <nav aria-label="Sections" className="lg:sticky lg:top-28">
              <p className="type-eyebrow text-muted-foreground">Contents</p>
              <ol className="mt-4 space-y-2 border-l border-border">
                {toc
                  .filter((t) => t.level === 2)
                  .map((t) => (
                    <li key={t.id} className="pl-4">
                      <a href={`#${t.id}`} className="text-[0.85rem] text-muted-foreground hover:text-foreground">
                        {t.text}
                      </a>
                    </li>
                  ))}
              </ol>
            </nav>
          </aside>
          <article className="lg:col-span-8 lg:col-start-5">
            <h1 className="type-h1">{page.title}</h1>
            <p className="mt-4 text-[0.9rem] text-muted-foreground">
              Last updated <time dateTime={page.updatedAt}>{formatDate(page.updatedAt)}</time>
            </p>
            <p className="type-lead mt-6 text-muted-foreground">{page.summary}</p>
            <div className="prose-custom mt-12 max-w-[44rem]">
              <PortableBody value={body} headingIds={headingIds} />
            </div>
          </article>
        </div>
      </Container>
    </Section>
  );
}
