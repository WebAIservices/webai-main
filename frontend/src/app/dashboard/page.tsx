import { requestTime } from "@/lib/time";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Badge, DataTable, EmptyState, PageHeader, Panel, StatCard, Td } from "@/components/dashboard/ui";
import { leadStatuses, statusMeta } from "@agency/shared/features/leads/constants";
import { can } from "@agency/shared/lib/auth/permissions";
import { formatDateTime, formatMoney, relativeDays } from "@agency/shared/lib/format";
import { nameOf } from "@agency/shared/features/crm/team-names";
import { dashboardStats, getTeamOptions, listEnquiries, listFollowUps, listLeads } from "@/lib/api/crm";
import { requireMember } from "@/lib/auth/session";

export const metadata = { title: "Overview" };

async function Overview() {
  await connection();
  const member = await requireMember("dashboard:view");
  const now = requestTime();
  const [stats, team, leads, followUps, enquiries] = await Promise.all([
    dashboardStats(),
    getTeamOptions(),
    listLeads(),
    listFollowUps({ status: "pending", order: "asc", limit: 8 }),
    listEnquiries({ limit: 6 }),
  ]);
  const myFollowUps = can(member.role, "leads:read-all") ? followUps : followUps.filter((f) => f.assigned_to === member.id);
  const maxStage = Math.max(1, ...leadStatuses.map((s) => stats.pipeline_by_status[s.value] ?? 0));
  const leadName = (id: string | null) => leads.find((l) => l.id === id)?.full_name ?? "Lead";

  return (
    <>
      <PageHeader title={`Good to see you, ${member.fullName}`} description="Live figures from the CRM. Every number links to the records behind it." />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total leads" value={stats.total_leads} href="/dashboard/leads" />
        <StatCard label="New enquiries (7 days)" value={stats.new_enquiries} href="/dashboard/enquiries" />
        <StatCard label="Upcoming follow-ups" value={stats.upcoming_follow_ups} href="/dashboard/follow-ups" />
        <StatCard label="Overdue follow-ups" value={stats.overdue_follow_ups} href="/dashboard/follow-ups?view=overdue" tone={stats.overdue_follow_ups ? "warning" : undefined} />
        <StatCard label="Contacted" value={stats.contacted_leads} href="/dashboard/leads?status=contacted" />
        <StatCard label="Interested" value={stats.interested_leads} href="/dashboard/leads?status=interested" />
        {can(member.role, "meetings:read") && <StatCard label="Scheduled meetings" value={stats.scheduled_meetings} href="/dashboard/meetings" />}
        {can(member.role, "proposals:read") && <StatCard label="Proposals sent" value={stats.proposals_sent} href="/dashboard/proposals" />}
        <StatCard label="Deals won" value={stats.deals_won} href="/dashboard/leads?status=won" tone="success" />
        <StatCard label="Deals lost" value={stats.deals_lost} href="/dashboard/leads?status=lost" />
        <StatCard label="Active projects" value={stats.active_projects} href="/dashboard/projects" />
        {stats.recorded_revenue !== null && (
          <StatCard label="Recorded revenue" value={formatMoney(stats.recorded_revenue)} hint="Payments marked paid" href="/dashboard/payments" />
        )}
        {stats.outstanding_payments !== null && (
          <StatCard label="Outstanding payments" value={formatMoney(stats.outstanding_payments)} href="/dashboard/payments" tone={stats.outstanding_payments ? "warning" : undefined} />
        )}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-5">
        <Panel title="Pipeline" className="xl:col-span-3" action={<Link href="/dashboard/leads?view=board" className="text-[0.8rem] text-brand">Open board</Link>}>
          <ul className="space-y-2.5 p-5">
            {leadStatuses.map((s) => {
              const count = stats.pipeline_by_status[s.value] ?? 0;
              return (
                <li key={s.value} className="grid grid-cols-[10rem_1fr_2rem] items-center gap-3 text-[0.825rem]">
                  <Link href={`/dashboard/leads?status=${s.value}`} className="truncate text-muted-foreground hover:text-foreground">
                    {s.label}
                  </Link>
                  <span className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                    <span className="block h-full rounded-full bg-brand" style={{ width: `${(count / maxStage) * 100}%` }} />
                  </span>
                  <span className="text-right font-mono">{count}</span>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel title="Next follow-ups" className="xl:col-span-2" action={<Link href="/dashboard/follow-ups" className="text-[0.8rem] text-brand">All</Link>}>
          {myFollowUps.length === 0 ? (
            <EmptyState title="Nothing scheduled" description="Follow-ups you create on leads appear here." />
          ) : (
            <ul className="divide-y divide-border">
              {myFollowUps.slice(0, 6).map((f) => {
                const overdue = new Date(f.due_at).getTime() < now;
                return (
                  <li key={f.id} className="flex items-start justify-between gap-4 px-5 py-3">
                    <span className="min-w-0">
                      <span className="block truncate text-[0.875rem] font-medium">{f.next_action}</span>
                      <span className="block text-[0.78rem] text-muted-foreground">
                        {f.lead_id ? (
                          <Link href={`/dashboard/leads/${f.lead_id}`} className="hover:text-foreground">
                            {leadName(f.lead_id)}
                          </Link>
                        ) : (
                          "Client follow-up"
                        )}{" "}
                        · {nameOf(team, f.assigned_to)}
                      </span>
                    </span>
                    <Badge tone={overdue ? "red" : "neutral"}>{relativeDays(f.due_at, now)}</Badge>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Latest website enquiries" className="mt-6" action={<Link href="/dashboard/enquiries" className="text-[0.8rem] text-brand">All enquiries</Link>}>
        {enquiries.length === 0 ? (
          <EmptyState title="No enquiries yet" description="Submissions from the contact and quote forms appear here." />
        ) : (
          <DataTable label="Latest enquiries" head={["From", "Type", "Budget", "Received", "Lead"]}>
            {enquiries.map((e) => {
              const lead = leads.find((l) => l.id === e.lead_id);
              return (
                <tr key={e.id}>
                  <Td>
                    <span className="font-medium">{e.full_name}</span>
                    <span className="block text-[0.78rem] text-muted-foreground">{e.company ?? e.email}</span>
                  </Td>
                  <Td>
                    <Badge tone={e.type === "quote" ? "violet" : "neutral"}>{e.type === "quote" ? "Quote" : "Contact"}</Badge>
                  </Td>
                  <Td>{e.budget ?? "—"}</Td>
                  <Td className="text-muted-foreground">{formatDateTime(e.created_at)}</Td>
                  <Td>
                    {lead ? (
                      <Link href={`/dashboard/leads/${lead.id}`} className="inline-flex items-center gap-2 hover:text-brand">
                        <Badge tone={statusMeta(lead.status).tone}>{statusMeta(lead.status).label}</Badge>
                      </Link>
                    ) : (
                      "—"
                    )}
                  </Td>
                </tr>
              );
            })}
          </DataTable>
        )}
      </Panel>
    </>
  );
}

export default function DashboardHome() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
      <Overview />
    </Suspense>
  );
}
