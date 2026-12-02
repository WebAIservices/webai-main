import { requestTime } from "@/lib/time";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { ClientDialog } from "@/components/dashboard/delivery/delivery-dialogs";
import { Badge, EmptyState, Panel } from "@/components/dashboard/ui";
import { industryName } from "@agency/shared/content/taxonomy";
import { metaOf, paymentStatuses, projectStatuses } from "@agency/shared/features/projects/constants";
import { statusMeta } from "@agency/shared/features/leads/constants";
import { can } from "@agency/shared/lib/auth/permissions";
import { requireMember } from "@/lib/auth/session";
import { formatDateTime, formatDay, formatMoney, humanize } from "@agency/shared/lib/format";
import { effectiveStatus } from "@agency/shared/features/payments/logic";
import { nameOf } from "@agency/shared/features/crm/team-names";
import { getClientDetail, getTeamOptions } from "@/lib/api/crm";

export const metadata = { title: "Client" };

async function ClientDetail({ params }: { params: PageProps<"/dashboard/clients/[id]">["params"] }) {
  await connection();
  const member = await requireMember("clients:read");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [detail, team] = await Promise.all([getClientDetail(id), getTeamOptions()]);
  if (!detail) notFound();
  const { client, projects, meetings, payments, lead } = detail;
  const now = requestTime();
  const facts: [string, React.ReactNode][] = [
    ["Contact", client.name],
    ["Email", client.email ? <a href={`mailto:${client.email}`} className="hover:text-brand">{client.email}</a> : "—"],
    ["Phone", client.phone ?? "—"],
    ["Country", client.country ?? "—"],
    ["Industry", (client.industry && industryName(client.industry)) ?? client.industry ?? "—"],
    ["Website", client.website_url ?? "—"],
    ["Owner", nameOf(team, client.owner_id)],
    ["Client since", formatDay(client.created_at)],
  ];

  return (
    <>
      <Link href="/dashboard/clients" className="inline-flex items-center gap-1.5 text-[0.85rem] text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" /> Clients
      </Link>
      <div className="mt-4 mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-[1.65rem] leading-tight font-medium tracking-[-0.02em]">{client.company ?? client.name}</h1>
          <p className="mt-1 text-muted-foreground">{client.name}</p>
        </div>
        {can(member.role, "clients:write") && <ClientDialog client={client} />}
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Panel title="Projects">
            {projects.length === 0 ? (
              <EmptyState title="No projects yet" />
            ) : (
              <ul className="divide-y divide-border">
                {projects.map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                    <Link href={`/dashboard/projects/${p.id}`} className="font-medium hover:text-brand">
                      {p.name}
                    </Link>
                    <span className="flex items-center gap-3 text-[0.8rem] text-muted-foreground">
                      {formatMoney(p.budget, p.currency)}
                      <Badge tone={metaOf(projectStatuses, p.status).tone}>{metaOf(projectStatuses, p.status).label}</Badge>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          {payments && (
            <Panel title="Payment records">
              {payments.length === 0 ? (
                <EmptyState title="No payments recorded" />
              ) : (
                <ul className="divide-y divide-border text-[0.85rem]">
                  {payments.map((p) => {
                    const s = metaOf(paymentStatuses, effectiveStatus(p, now));
                    return (
                      <li key={p.id} className="flex items-center justify-between gap-4 px-5 py-3">
                        <span>
                          <span className="font-mono">{formatMoney(p.amount, p.currency)}</span>
                          <span className="block text-[0.75rem] text-muted-foreground">
                            {humanize(p.type)} · due {formatDay(p.due_date)}
                            {p.invoice_reference ? ` · ${p.invoice_reference}` : ""}
                          </span>
                        </span>
                        <Badge tone={s.tone}>{s.label}</Badge>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
          )}
          {can(member.role, "meetings:read") && (
            <Panel title="Meetings">
              {meetings.length === 0 ? (
                <EmptyState title="No meetings recorded" />
              ) : (
                <ul className="divide-y divide-border text-[0.85rem]">
                  {meetings.map((m) => (
                    <li key={m.id} className="px-5 py-3">
                      <span className="block font-medium">{m.title}</span>
                      <span className="text-[0.75rem] text-muted-foreground">
                        {formatDateTime(m.starts_at)} · {humanize(m.status)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          )}
        </div>
        <div className="space-y-6">
          <Panel title="Details">
            <dl className="divide-y divide-border">
              {facts.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[7rem_1fr] gap-3 px-5 py-2.5 text-[0.85rem]">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="min-w-0 break-words">{v}</dd>
                </div>
              ))}
            </dl>
          </Panel>
          {lead && (
            <Panel title="Originating lead">
              <Link href={`/dashboard/leads/${lead.id}`} className="flex items-center justify-between gap-3 px-5 py-3.5 text-[0.875rem] hover:text-brand">
                {lead.full_name}
                <Badge tone={statusMeta(lead.status).tone}>{statusMeta(lead.status).label}</Badge>
              </Link>
            </Panel>
          )}
          <Panel title="Notes">
            <p className="px-5 py-4 text-[0.875rem] leading-relaxed whitespace-pre-wrap text-muted-foreground">{client.notes || "No notes yet."}</p>
          </Panel>
        </div>
      </div>
    </>
  );
}

export default function ClientPage(props: PageProps<"/dashboard/clients/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
      <ClientDetail params={props.params} />
    </Suspense>
  );
}
