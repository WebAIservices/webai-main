import Link from "next/link";
import { blogCategories } from "@agency/shared/content/taxonomy";
import type { PostSummary } from "@/lib/content";
import { cn } from "@/lib/utils";

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
}

const categoryPattern: Record<string, string> = {
  engineering: "repeating-linear-gradient(90deg, rgb(255 255 255 / 0.07) 0 1px, transparent 1px 28px)",
  ai: "radial-gradient(circle at 1px 1px, rgb(255 255 255 / 0.14) 1px, transparent 0) 0 0 / 18px 18px",
  product: "repeating-linear-gradient(0deg, rgb(255 255 255 / 0.07) 0 1px, transparent 1px 28px)",
};

/** Typographic cover generated from the article itself — no stock imagery. */
export function PostCover({ post, className }: { post: Pick<PostSummary, "title" | "category">; className?: string }) {
  const category = blogCategories.find((c) => c.slug === post.category);
  return (
    <div
      aria-hidden="true"
      className={cn("surface-ink relative flex aspect-[16/10] flex-col justify-between overflow-hidden rounded-xl p-5", className)}
      style={{ background: `${categoryPattern[post.category] ?? ""}, var(--ink)` }}
    >
      <span className="type-eyebrow text-white/50">{category?.title ?? "Article"}</span>
      <span className="line-clamp-3 max-w-[22ch] font-heading text-[1.2rem] leading-snug text-white/90">{post.title}</span>
    </div>
  );
}

export function PostCard({ post, headingLevel = "h3" }: { post: PostSummary; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  const category = blogCategories.find((c) => c.slug === post.category);
  return (
    <article className="group relative flex flex-col">
      <PostCover post={post} className="transition-transform duration-500 group-hover:-translate-y-0.5" />
      <div className="mt-5 flex items-center gap-2 font-mono text-[0.72rem] tracking-wide text-muted-foreground uppercase">
        <span>{category?.title}</span>
        <span aria-hidden="true">·</span>
        <span>{post.readingMinutes} min read</span>
      </div>
      <Heading className="type-h4 mt-3 text-[1.2rem]">
        <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 group-hover:text-brand">
          {post.title}
        </Link>
      </Heading>
      <p className="mt-2 line-clamp-3 text-[0.95rem] leading-relaxed text-muted-foreground">{post.excerpt}</p>
      <p className="mt-4 text-[0.85rem] text-muted-foreground">
        {post.authorName} · <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
      </p>
    </article>
  );
}
