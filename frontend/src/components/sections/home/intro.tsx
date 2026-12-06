import { Check } from "lucide-react";
import { siteConfig } from "@agency/shared/config/site";
import { ArrowLink, Container, Eyebrow, Section } from "@/components/marketing/primitives";
import { CodeToWebsiteStage } from "@/components/sections/home/code-to-website";

const studioHighlights = [
  "Custom-built from scratch",
  "Weekly working demos",
  "Long-term support after launch",
];

export function HomeIntro() {
  return (
    <Section size="sm" aria-labelledby="home-studio-title" className="py-10 sm:py-12 lg:py-14">
      <Container>
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
          <div>
            <Eyebrow>The studio</Eyebrow>
            <h2 id="home-studio-title" className="type-h2 mt-3 max-w-[20ch] text-balance">
              {siteConfig.name} is a <span className="whitespace-nowrap">founder-led</span> software studio.
            </h2>
            <p className="type-lead mt-4 max-w-[50ch] text-muted-foreground">
              We design, build and look after websites, applications and AI systems for businesses that want a technology
              partner — people who understand the problem, build it properly, and stay accountable after launch.
            </p>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              {studioHighlights.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check aria-hidden="true" className="size-4 shrink-0 text-brand" strokeWidth={2.25} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <ArrowLink href="/about">How we work</ArrowLink>
            </div>
          </div>

          <CodeToWebsiteStage />
        </div>
      </Container>
    </Section>
  );
}
