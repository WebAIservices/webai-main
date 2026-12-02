import Link from "next/link";
import { BlogBrowser } from "@/components/blog/blog-browser";
import { Container, Section } from "@/components/marketing/primitives";
import { blogCategories } from "@agency/shared/content/taxonomy";
import type { PostSummary } from "@/lib/content";
import { cn } from "@/lib/utils";

export function BlogListing({ posts, activeCategory }: { posts: PostSummary[]; activeCategory?: string }) {
  return (
    <Section size="sm">
      <Container>
        <nav aria-label="Article categories" className="-mx-1 mb-10 flex gap-2 overflow-x-auto px-1 pb-1">
          {[{ slug: "", title: "All" }, ...blogCategories].map((c) => {
            const active = (activeCategory ?? "") === c.slug;
            return (
              <Link
                key={c.slug || "all"}
                href={c.slug ? `/blog/category/${c.slug}` : "/blog"}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 shrink-0 items-center rounded-full border px-4 text-[0.85rem] font-medium transition-colors",
                  active ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:text-foreground",
                )}
              >
                {c.title}
              </Link>
            );
          })}
        </nav>
        <BlogBrowser posts={posts} />
      </Container>
    </Section>
  );
}
