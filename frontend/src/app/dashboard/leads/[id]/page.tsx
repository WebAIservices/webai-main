import { requestTime } from "@/lib/time";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import {
  CompleteFollowUpButton,
  EditLeadDialog,
  NewFollowUpDialog,
  NoteComposer,
  OwnerControl,
  StatusControl,
} from "@/components/dashboard/leads/lead-detail-client";
import { Badge, EmptyState, Panel } from "@/components/dashboard/ui";
import { industryName } from "@agency/shared/content/taxonomy";
import { statusMeta } from "@agency/shared/features/leads/constants";
import { can } from "@agency/shared/lib/auth/permissions";
import { formatDateTime, formatDay, formatMoney, humanize, relativeDays } from "@agency/shared/lib/format";
import { nameOf } from "@agency/shared/features/crm/team-names";
import { getLeadDetail, getTeamOptions } from "@/lib/api/crm";
import { requireMember } from "@/lib/auth/session";

export const metadata = { title: "Lead" };

async function LeadDetail({ params }: { params: PageProps<"/dashboard/leads/[id]">["params"] }) {
  await connection();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const member = await requireMember("leads:read");
  const [detail, team] = await Promise.all([getLeadDetail(id), getTeamOptions()]);
  if (!detail) notFound();
  const { lead, notes, activities, followUps, meetings, proposals, enquiries } = detail;
  const now = requestTime();
  const canEdit = can(member.role, "leads:update");

  const facts: [string, React.ReactNode][] = [
    ["Email", <a key="e" href={`mailto:${lead.email}`} className="hover:text-brand">{lead.email}</a>],
    ["Phone", lead.phone ?? "—"],
    ["Company", lead.company ?? "—"],
    ["Country", lead.country ?? "—"],
    ["Industry", (lead.industry && industryName(lead.industry)) ?? lead.industry ?? "—"],
    ["Website", lead.website_url ?? "—"],
    ["Source", humanize(lead.source)],
    ["Estimated value", formatMoney(lead.estimated_value, lead.currency)],
    ["Last contacted", formatDay(lead.last_contacted_at)],
    ["Next follow-up", formatDay(lead.next_follow_up_at)],
    ["Created", formatDay(lead.created_at)],
  ];

  return (
    <>
      <Link href="/dashboard/leads" className="inline-flex items-center gap-1.5 text-[0.85rem] text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" /> Leads
      </Link>
      <div className="mt-4 mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-heading text-[1.65rem] leading-tight font-medium tracking-[-0.02em]">{lead.full_name}</h1>
          <p className="mt-1 text-muted-foreground">
            {lead.company ?? "—"} · <Badge tone={statusMeta(lead.status).tone}>{statusMeta(lead.status).label}</Badge>
          </p>
        </div>
        {canEdit && (
          <div className="flex flex-wrap items-center gap-2">
            <StatusControl lead={lead} />
            {can(member.role, "leads:assign") && <OwnerControl lead={lead} team={team} />}
            <EditLeadDialog lead={lead} />
            {can(member.role, "followups:write") && <NewFollowUpDialog leadId={lead.id} team={team} defaultAssignee={lead.assigned_to ?? member.id} />}
          </div>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Panel title="Conversation log">
            {can(member.role, "notes:create") && <NoteComposer leadId={lead.id} />}
            {notes.length === 0 ? (
              <EmptyState title="Nothing logged yet" description="Record calls, emails and meeting notes so the whole team has context." />
            ) : (
              <ol className="divide-y divide-border">
                {notes.map((n) => (
                  <li key={n.id} className="px-5 py-4">
                    <div className="flex flex-wrap items-center gap-2 text-[0.78rem] text-muted-foreground">
                      <Badge tone={n.kind === "call" ? "violet" : n.kind === "email" ? "blue" : n.kind === "meeting" ? "amber" : "neutral"}>{humanize(n.kind)}</Badge>
                      <span>{nameOf(team, n.author_id)}</span>
                      <span aria-hidden="true">·</span>
                      <time dateTime={n.created_at}>{formatDateTime(n.created_at)}</time>
                    </div>
                    <p className="mt-2 text-[0.9rem] leading-relaxed whitespace-pre-wrap">{n.body}</p>
                    {n.call_outcome && <p className="mt-1.5 text-[0.825rem] text-muted-foreground">Outcome: {n.call_outcome}</p>}
                  </li>
                ))}
              </ol>
            )}
          </Panel>

          {enquiries.length > 0 && (
            <Panel title="Website enquiries">
              <ul className="divide-y divide-border">
                {enquiries.map((e) => (
                  <li key={e.id} className="px-5 py-4 text-[0.875rem]">
                    <p className="text-[0.78rem] text-muted-foreground">
                      {e.type === "quote" ? "Quote request" : "Contact form"} · {formatDateTime(e.created_at)}
                      {e.budget && ` · Budget ${e.budget}`}
                      {e.timeline && ` · ${humanize(e.timeline)}`}
                    </p>
                    {e.services?.length > 0 && <p className="mt-1.5 font-mono text-[0.75rem]">{e.services.join(", ")}</p>}
                    <p className="mt-2 leading-relaxed whitespace-pre-wrap">{e.message}</p>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>

        <div className="space-y-6">
          <Panel title="Details">
            <dl className="divide-y divide-border">
              {facts.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[8rem_1fr] gap-3 px-5 py-2.5 text-[0.85rem]">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="min-w-0 break-words">{v}</dd>
                </div>
              ))}
              <div className="grid grid-cols-[8rem_1fr] gap-3 px-5 py-2.5 text-[0.85rem]">
                <dt className="text-muted-foreground">Owner</dt>
                <dd>{nameOf(team, lead.assigned_to)}</dd>
              </div>
            </dl>
          </Panel>

          <Panel title="Follow-ups">
            {followUps.length === 0 ? (
              <EmptyState title="No follow-ups" />
            ) : (
              <ul className="divide-y divide-border">
                {followUps.map((f) => (
                  <li key={f.id} className="flex items-start justify-between gap-3 px-5 py-3">
                    <span>
                      <span className={f.status === "completed" ? "block text-[0.85rem] text-muted-foreground line-through" : "block text-[0.85rem] font-medium"}>{f.next_action}</span>
                      <span className="block text-[0.75rem] text-muted-foreground">
                        {formatDateTime(f.due_at)} · {f.status === "pending" ? relativeDays(f.due_at, now) : humanize(f.status)}
                      </span>
                    </span>
                    {f.status === "pending" && can(member.role, "followups:write") && <CompleteFollowUpButton id={f.id} />}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {(meetings.length > 0 || proposals.length > 0) && (
            <Panel title="Meetings & proposals">
              <ul className="divide-y divide-border text-[0.85rem]">
                {meetings.map((m) => (
                  <li key={m.id} className="px-5 py-3">
                    <span className="block font-medium">{m.title}</span>
                    <span className="text-[0.75rem] text-muted-foreground">
                      {formatDateTime(m.starts_at)} · {humanize(m.status)}
                    </span>
                  </li>
                ))}
                {proposals.map((p) => (
                  <li key={p.id} className="px-5 py-3">
                    <span className="block font-medium">{p.title}</span>
                    <span className="text-[0.75rem] text-muted-foreground">
                      {formatMoney(p.amount, p.currency)} · {humanize(p.status)}
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}

          <Panel title="Activity">
            <ol className="space-y-3 p-5 text-[0.8rem]">
              {activities.map((a) => {
                const d = (a.details ?? {}) as Record<string, string | null>;
                const text =
                  a.type === "status_changed"
                    ? `Status → ${statusMeta(d.to ?? "").label}`
                    : a.type === "assigned"
                      ? `Assigned to ${nameOf(team, d.to)}`
                      : humanize(a.type);
                return (
                  <li key={a.id} className="flex gap-3">
                    <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-border" />
                    <span>
                      {text}
                      <span className="block text-muted-foreground">
                        {a.actor_id ? nameOf(team, a.actor_id) : "System"} · {formatDateTime(a.created_at)}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </Panel>
        </div>
      </div>
    </>
  );
}

export default function LeadPage(props: PageProps<"/dashboard/leads/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
      <LeadDetail params={props.params} />
    </Suspense>
  );
}
