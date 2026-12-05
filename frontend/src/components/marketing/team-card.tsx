import Image from "next/image";
import { SocialIcon } from "@/components/icons";
import type { TeamMemberConfig } from "@agency/shared/config/site";

/** Configurable portrait; falls back to a monogram tile when no photo is set. */
export function TeamCard({ member, detailed = false }: { member: TeamMemberConfig; detailed?: boolean }) {
  const { responsibilities = [] } = member;
  return (
    <article className="flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-border bg-paper-soft">
        {member.image ? (
          <Image src={member.image} alt={`Portrait of ${member.name}`} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
        ) : (
          <div aria-hidden="true" className="bg-grid absolute inset-0 grid place-items-center">
            <span className="font-heading text-[5rem] leading-none font-medium tracking-[-0.04em] text-foreground/85">
              {member.name.slice(0, 1)}
            </span>
          </div>
        )}
      </div>
      <h3 className="type-h3 mt-6">{member.name}</h3>
      <p className="mt-1 font-mono text-[0.75rem] tracking-wide text-brand uppercase">{member.role}</p>
      {member.bio && <p className="mt-4 leading-relaxed text-muted-foreground">{member.bio}</p>}
      {detailed && responsibilities.length > 0 && (
        <ul className="mt-6 space-y-2 border-t border-border pt-6">
          {responsibilities.map((r) => (
            <li key={r} className="flex gap-3 text-[0.925rem]">
              <span aria-hidden="true" className="mt-[0.55em] size-1.5 shrink-0 rounded-[1px] bg-brand" />
              {r}
            </li>
          ))}
        </ul>
      )}
      {(member.linkedin || member.github) && (
        <div className="mt-6 flex gap-2">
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
