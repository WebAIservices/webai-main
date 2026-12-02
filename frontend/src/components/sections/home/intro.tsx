import { siteConfig } from "@agency/shared/config/site";
import { Reveal } from "@/components/animations/reveal";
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
    <Section>
      <Container>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow index="01">The studio</Eyebrow>
          </div>
          <div className="lg:col-span-8">
            <Reveal>
              <p className="font-heading text-[clamp(1.6rem,1.2rem+1.6vw,2.6rem)] leading-[1.2] tracking-[-0.02em]">
                {siteConfig.name} is a founder-led software studio. We design, build and look after websites, applications and
                AI systems for businesses that want a technology partner —{" "}
                <span className="text-muted-foreground">
                  people who understand the problem, build it properly, and stay accountable after launch.
                </span>
              </p>
            </Reveal>
            <div className="mt-8">
              <ArrowLink href="/about">How we work</ArrowLink>
            </div>
          </div>
        </div>

        <dl className="mt-20 grid border-t border-border sm:grid-cols-2 lg:grid-cols-3">
          {pillars.map((pillar, i) => (
            <Reveal
              key={pillar.title}
              delay={(i % 3) * 0.06}
              className="border-b border-border py-8 sm:pr-10 lg:[&:nth-last-child(-n+3)]:border-b-0"
            >
              <dt className="flex items-baseline gap-3 font-heading text-[1.1rem] font-medium">
                <span className="type-meta text-brand">{String(i + 1).padStart(2, "0")}</span>
                {pillar.title}
              </dt>
              <dd className="mt-3 pl-8 text-[0.95rem] leading-relaxed text-muted-foreground">{pillar.text}</dd>
            </Reveal>
          ))}
        </dl>
      </Container>
    </Section>
  );
}
