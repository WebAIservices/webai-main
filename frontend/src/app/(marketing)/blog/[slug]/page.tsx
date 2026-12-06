import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/marketing/page-skeleton";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PortableBody } from "@/components/blog/portable-body";
import { formatDate, PostCard } from "@/components/marketing/post-card";
import { Container, Section, SectionHeader } from "@/components/marketing/primitives";
import { FinalCta } from "@/components/sections/final-cta";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { absoluteUrl } from "@agency/shared/config/site";
import { posts as localPosts } from "@/content/blog";
import { blogCategories } from "@agency/shared/content/taxonomy";
import { getPost, getPosts } from "@/lib/content";
import { blogPostingJsonLd } from "@/lib/seo/structured-data";
import { withSocial } from "@/lib/seo/metadata";

export async function generateStaticParams() {
  return localPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return withSocial({
    title: post.seo.title,
    description: post.seo.description,
    alternates: { canonical: `/blog/${slug}` },
    authors: [{ name: post.authorName }],
    openGraph: {
      type: "article",
      title: post.seo.title,
      description: post.seo.description,
      url: `/blog/${slug}`,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt ?? post.publishedAt,
      tags: post.tags,
    },
  });
}

export default function BlogPostPage(props: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <BlogPostPageContent params={props.params} />
    </Suspense>
  );
}

async function BlogPostPageContent({ params }: { params: PageProps<"/blog/[slug]">["params"] }) {
  const { slug } = await params;
  const [post, all] = await Promise.all([getPost(slug), getPosts()]);
  if (!post) notFound();

  const category = blogCategories.find((c) => c.slug === post.category);
  const headingBlocks = post.body.filter((b) => b._type === "block" && (b.style === "h2" || b.style === "h3"));
  const headingIds = Object.fromEntries(headingBlocks.map((b, i) => [b._key, post.toc[i]?.id ?? b._key]));
  const related = all
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category))
    .slice(0, 3);
  const url = absoluteUrl(`/blog/${post.slug}`);
  const share = [
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
    { label: "X", href: `https://x.com/intent/post?url=${encodeURIComponent(url)}&text=${encodeURIComponent(post.title)}` },
    { label: "Email", href: `mailto:?subject=${encodeURIComponent(post.title)}&body=${encodeURIComponent(url)}` },
  ];

  return (
    <>
      <article>
        <header className="border-b border-border">
          <div className="container-page pt-10 pb-14 sm:pt-12 lg:pb-20">
            <Breadcrumbs
              items={[
                { label: "Blog", href: "/blog" },
                ...(category ? [{ label: category.title, href: `/blog/category/${category.slug}` }] : []),
                { label: post.title, href: `/blog/${post.slug}` },
              ]}
            />
            <div className="mt-12 max-w-4xl lg:mt-16">
              <p className="type-eyebrow text-brand">{category?.title}</p>
              <h1 className="type-h1 mt-5">{post.title}</h1>
              <p className="type-lead mt-6 text-muted-foreground">{post.excerpt}</p>
              <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.9rem] text-muted-foreground">
                <span className="font-medium text-foreground">{post.authorName}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                <span aria-hidden="true">·</span>
                <span>{post.readingMinutes} min read</span>
                {post.updatedAt && post.updatedAt !== post.publishedAt && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      Updated <time dateTime={post.updatedAt}>{formatDate(post.updatedAt)}</time>
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>
        </header>

        <div className="container-page grid gap-12 py-14 lg:grid-cols-12 lg:py-20">
          <aside className="lg:col-span-3">
            <div className="lg:sticky lg:top-28">
              {post.toc.length > 0 && (
                <nav aria-label="Table of contents">
                  <p className="type-eyebrow text-muted-foreground">On this page</p>
                  <ol className="mt-4 space-y-2.5 border-l border-border">
                    {post.toc.map((entry) => (
                      <li key={entry.id} className={entry.level === 3 ? "pl-7" : "pl-4"}>
                        <a href={`#${entry.id}`} className="block text-[0.875rem] leading-snug text-muted-foreground hover:text-foreground">
                          {entry.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}
              <div className="mt-10">
                <p className="type-eyebrow text-muted-foreground">Share</p>
                <ul className="mt-4 flex gap-4 text-[0.875rem]">
                  {share.map((s) => (
                    <li key={s.label}>
                      <a href={s.href} target="_blank" rel="noopener noreferrer" className="link-underline text-muted-foreground hover:text-foreground">
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>
          <div className="lg:col-span-8 lg:col-start-5">
            <div className="prose-custom max-w-[44rem]">
              <PortableBody value={post.body} headingIds={headingIds} />
            </div>
            {post.tags.length > 0 && (
              <ul className="mt-14 flex flex-wrap gap-2 border-t border-border pt-8" aria-label="Tags">
                {post.tags.map((tag) => (
                  <li key={tag} className="rounded-md border border-border px-2.5 py-1 font-mono text-[0.72rem] text-muted-foreground">
                    #{tag}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-10 rounded-2xl border border-border bg-paper-soft p-7">
              <p className="font-heading text-[1.15rem] font-medium">Planning something similar?</p>
              <p className="mt-2 text-muted-foreground">
                We are happy to give a second opinion on scope, architecture or budget — no obligation.{" "}
                <Link href="/get-quote" className="link-underline text-foreground">
                  Get in touch
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <Section tone="soft">
          <Container>
            <SectionHeader eyebrow="Keep reading" title="Related articles" align="stack" />
            <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <PostCard key={p.slug} post={p} />
              ))}
            </div>
          </Container>
        </Section>
      )}
      <FinalCta />
      <JsonLd data={blogPostingJsonLd(post, post.authorName)} />
    </>
  );
}
