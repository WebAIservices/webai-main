import Image from "next/image";
import { SocialIcon } from "@/components/icons";
import type { TeamMemberConfig } from "@agency/shared/config/site";
import { cn } from "@/lib/utils";

/** Configurable portrait; falls back to a monogram tile when no photo is set. */
export function TeamCard({ member, detailed = false }: { member: TeamMemberConfig; detailed?: boolean }) {
  const Heading = detailed ? "h2" : "h3";
  return (
    <article className={cn("flex flex-col", detailed && "h-full rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5")}>
      <div className={cn(detailed && "flex items-center gap-3.5")}>
        <div className={cn("relative overflow-hidden border", detailed
          ? "size-13 shrink-0 rounded-xl border-brand/15 bg-brand-soft"
          : "aspect-[4/5] rounded-2xl border-border bg-paper-soft")}>
          {member.image ? (
            <Image src={member.image} alt={`Portrait of ${member.name}`} fill sizes={detailed ? "52px" : "(min-width: 1024px) 33vw, 100vw"} className="object-cover" />
          ) : (
            <div aria-hidden="true" className={cn("absolute inset-0 grid place-items-center font-heading font-medium", detailed ? "text-lg text-brand" : "bg-grid text-[5rem] leading-none tracking-[-0.04em] text-foreground/85")}>
              {detailed ? member.name.trim().split(/\s+/).slice(0, 2).map((name) => name[0]).join("") : member.name.slice(0, 1)}
            </div>
          )}
        </div>
        <div className={detailed ? "min-w-0" : "mt-6"}>
          <Heading className={detailed ? "type-h4" : "type-h3"}>{member.name}</Heading>
          <p className={cn("mt-1 font-mono tracking-wide text-brand uppercase", detailed ? "text-[0.68rem]" : "text-[0.75rem]")}>{member.role}</p>
        </div>
      </div>
      {member.bio && <p className={cn("mt-4 leading-relaxed text-muted-foreground", detailed && "text-sm")}>{member.bio}</p>}
      {(member.linkedin || member.github) && (
        <div className={cn("flex gap-2", detailed ? "mt-3" : "mt-6")}>
          {member.linkedin && (
            <a href={member.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${member.name} on LinkedIn`} className="grid size-9 place-items-center rounded-md border border-border text-muted-foreground hover:text-foreground">
              <SocialIcon platform="linkedin" />
            </a>
          )}
          {member.github && (
            <a href={member.github} target="_blank" rel="noopener noreferrer" aria-label={`${member.name} on GitHub`} className="grid size-9 place-items-center rounded-md border border-border text-muted-foreground hover:text-foreground">
              <SocialIcon platform="github" />
            </a>
          )}
        </div>
      )}
    </article>
  );
}
