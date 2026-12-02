import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Icon } from "@/components/icons";
import { ArrowLink, Container, Section, SectionHeader } from "@/components/marketing/primitives";
import { industryIndex } from "@agency/shared/content/taxonomy";
import type { Industry } from "@/types/content";

export function IndustriesSection({
  industries,
  showHeader = true,
}: {
  industries: Pick<Industry, "slug" | "name" | "summary">[];
  showHeader?: boolean;
}) {
  return (
    <Section className={showHeader ? "border-t border-border" : undefined} size={showHeader ? "default" : "sm"}>
      <Container>
        {showHeader && <SectionHeader
          eyebrow="Industries"
          index="04"
          title={
            <>
              Software shaped by how your industry actually works.
            </>
          }
          lead="Each industry has its own data, workflows and rules. We start there — then choose the technology."
          action={<ArrowLink href="/industries">All industries</ArrowLink>}
        />}
        <ul className="grid border-t border-l border-border sm:grid-cols-2 lg:grid-cols-4">
          {industryIndex.map((entry) => {
            const industry = industries.find((i) => i.slug === entry.slug);
            return (
              <li key={entry.slug} className="border-r border-b border-border">
                <Link
                  href={`/industries/${entry.slug}`}
                  className="group flex h-full flex-col p-6 transition-colors duration-300 hover:bg-paper-soft focus-visible:bg-paper-soft"
                >
                  <div className="flex items-center justify-between">
                    <Icon name={entry.icon} className="size-5 text-muted-foreground transition-colors group-hover:text-brand" />
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-4 -translate-x-1 translate-y-1 text-muted-foreground opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100"
                    />
                  </div>
                  <span className="mt-8 font-heading text-[1.05rem] font-medium">{entry.name}</span>
                  {industry?.summary && (
                    <span className="mt-2 line-clamp-2 text-[0.85rem] leading-relaxed text-muted-foreground">{industry.summary}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </Section>
  );
}
