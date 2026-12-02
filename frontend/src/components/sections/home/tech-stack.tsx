import Link from "next/link";
import { ArrowLink, Container, Section, SectionHeader } from "@/components/marketing/primitives";
import { TechIcon } from "@/components/marketing/tech-icon";
import { technologyCategories, technologyIndex } from "@agency/shared/content/taxonomy";

export function TechStackSection() {
  return (
    <Section tone="ink">
      <Container>
        <SectionHeader
          eyebrow="Technology"
          index="05"
          title={
            <>
              A focused stack, chosen for the long run.
            </>
          }
          lead="Mature tools with large communities and deep hiring pools — so your product is easy to maintain, extend and staff long after launch."
          action={<ArrowLink href="/technologies" className="text-white hover:text-white">Explore the stack</ArrowLink>}
        />
        <div className="border-t border-white/10">
          {technologyCategories.map((category) => (
            <div key={category.id} className="grid gap-4 border-b border-white/10 py-6 md:grid-cols-12 md:items-center">
              <p className="type-eyebrow text-white/45 md:col-span-3">{category.title}</p>
              <ul className="flex flex-wrap gap-2 md:col-span-9">
                {technologyIndex
                  .filter((t) => t.category === category.id)
                  .map((tech) => (
                    <li key={tech.slug}>
                      <Link
                        href={`/technologies/${tech.slug}`}
                        className="inline-flex h-10 items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.02] px-3.5 text-[0.9rem] text-white/80 transition-colors hover:border-white/25 hover:bg-white/[0.06] hover:text-white"
                      >
                        <TechIcon slug={tech.slug} className="size-4 opacity-80" />
                        {tech.name}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </Section>
  );
}
