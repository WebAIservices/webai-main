import { siteConfig } from "@agency/shared/config/site";
import { Section } from "@/components/marketing/primitives";
import { StudioBuilder } from "@/components/sections/home/studio-builder";

export function HomeIntro() {
  return (
    <Section size="sm" aria-labelledby="home-studio-title" className="overflow-hidden py-14 sm:py-16 lg:py-20">
      <StudioBuilder name={siteConfig.name} />
    </Section>
  );
}
