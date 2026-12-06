import { siteConfig } from "@agency/shared/config/site";
import { ArrowLink, Container, Eyebrow, Section } from "@/components/marketing/primitives";

const pillars = [
  { title: "Custom-built", text: "Designed around your workflow, data and goals — not adapted from a template." },
  { title: "Modern technology", text: "Mature, well-supported tools chosen for longevity and a deep hiring pool." },
  { title: "Reliable delivery", text: "Milestones, code review and automated tests on every critical path." },
  { title: "Transparent communication", text: "Weekly written updates, a shared board and a staging site you can open any time." },
  { title: "Global collaboration", text: "Remote-first, with call times that overlap your business hours." },
  { title: "Long-term partnership", text: "Support, monitoring and a roadmap after launch — we plan for years, not weeks." },
];

export function HomeIntro() {
  return (
    <Section size="none" aria-labelledby="home-studio-title" className="py-8 sm:py-10 lg:py-12">
      <Container>
        <div className="grid gap-y-4 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-end md:gap-x-10 lg:gap-x-14">
          <div>
            <Eyebrow>The studio</Eyebrow>
            <h2 id="home-studio-title" className="type-h3 mt-3 max-w-[22ch] text-balance md:type-h2">
              {siteConfig.name} is a <span className="whitespace-nowrap">founder-led</span> software studio.
            </h2>
          </div>
          <div>
            <p className="type-lead max-w-[58ch] text-muted-foreground">
              We design, build and look after websites, applications and AI systems for businesses that want a technology
              partner — people who understand the problem, build it properly, and stay accountable after launch.
            </p>
            <div className="mt-4">
              <ArrowLink href="/about">How we work</ArrowLink>
            </div>
          </div>
        </div>

        <dl className="mt-8 grid border-t border-border sm:mt-10 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3 lg:gap-x-12">
          {pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="border-b border-border py-4 sm:py-5 sm:[&:nth-last-child(-n+2)]:border-b-0 lg:[&:nth-last-child(-n+3)]:border-b-0"
            >
              <dt className="type-h4">{pillar.title}</dt>
              <dd className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">{pillar.text}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </Section>
  );
}
