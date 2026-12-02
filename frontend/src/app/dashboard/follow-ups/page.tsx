import { requestTime } from "@/lib/time";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { CompleteFollowUpButton, NewFollowUpDialog } from "@/components/dashboard/leads/lead-detail-client";
import { CancelFollowUpButton } from "@/components/dashboard/sales/controls";
import { Badge, DataTable, EmptyState, PageHeader, Panel, Td } from "@/components/dashboard/ui";
import { can } from "@agency/shared/lib/auth/permissions";
import { formatDateTime, relativeDays } from "@agency/shared/lib/format";
import { cn } from "@/lib/utils";
import { nameOf } from "@agency/shared/features/crm/team-names";
import { getTeamOptions, listClients, listFollowUps, listLeads } from "@/lib/api/crm";
import { requireMember } from "@/lib/auth/session";

export const metadata = { title: "Follow-ups" };

const views = [
  { v: "upcoming", label: "Upcoming" },
  { v: "overdue", label: "Overdue" },
  { v: "completed", label: "Completed" },
] as const;

async function FollowUps({ searchParams }: { searchParams: PageProps<"/dashboard/follow-ups">["searchParams"] }) {
  await connection();
  const sp = await searchParams;
  const view = views.some((x) => x.v === sp.view) ? (sp.view as (typeof views)[number]["v"]) : "upcoming";
  const member = await requireMember("followups:read");
  const now = requestTime();
  const nowIso = new Date(now).toISOString();
  const [all, team, leads, clients] = await Promise.all([
    listFollowUps({ order: view === "completed" ? "desc" : "asc" }),
    getTeamOptions(),
    listLeads(),
    listClients(),
  ]);
  // Operations members see only follow-ups assigned to them (mirrors RLS).
  const mine = can(member.role, "leads:read-all") ? all : all.filter((f) => f.assigned_to === member.id);
  const rows = mine.filter((f) =>
    view === "completed" ? f.status === "completed" : f.status === "pending" && (view === "overdue" ? f.due_at < nowIso : f.due_at >= nowIso),
  );
  const counts = {
    upcoming: mine.filter((f) => f.status === "pending" && f.due_at >= nowIso).length,
    overdue: mine.filter((f) => f.status === "pending" && f.due_at < nowIso).length,
    completed: mine.filter((f) => f.status === "completed").length,
  };
  const canWrite = can(member.role, "followups:write");

  return (
    <>
      <PageHeader
        title="Follow-ups"
        description="What needs doing next, and by whom. Overdue items are listed separately so nothing slips."
        actions={canWrite ? <NewFollowUpDialog team={team} defaultAssignee={member.id} /> : undefined}
      />
      <nav aria-label="Follow-up views" className="mb-5 flex gap-1 rounded-lg border border-border bg-background p-0.5 sm:w-fit">
        {views.map((x) => (
          <Link
            key={x.v}
            href={`/dashboard/follow-ups?view=${x.v}`}
            aria-current={view === x.v ? "page" : undefined}
            className={cn(
              "inline-flex h-8 flex-1 items-center justify-center gap-2 rounded-md px-3 text-[0.8rem]",
              view === x.v ? "bg-ink text-white" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {x.label}
            <span className={cn("font-mono text-[0.7rem]", x.v === "overdue" && counts.overdue > 0 && view !== x.v && "text-destructive")}>{counts[x.v]}</span>
          </Link>
        ))}
      </nav>
      <Panel>
        {rows.length === 0 ? (
          <EmptyState title={view === "overdue" ? "Nothing overdue" : "No follow-ups here"} description="Schedule follow-ups from a lead or with the button above." />
        ) : (
          <DataTable label="Follow-ups" head={["Next action", "For", "Assigned", "Due", ""]}>
            {rows.map((f) => {
              const lead = leads.find((l) => l.id === f.lead_id);
              const client = clients.find((c) => c.id === f.client_id);
              return (
                <tr key={f.id}>
                  <Td>
                    <span className="font-medium">{f.next_action}</span>
                    {f.notes && <span className="block max-w-md truncate text-[0.78rem] text-muted-foreground">{f.notes}</span>}
                  </Td>
                  <Td>
                    {lead ? (
                      <Link href={`/dashboard/leads/${lead.id}`} className="hover:text-brand">
                        {lead.full_name}
                      </Link>
                    ) : client ? (
                      <Link href={`/dashboard/clients/${client.id}`} className="hover:text-brand">
                        {client.company ?? client.name}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </Td>
                  <Td>{nameOf(team, f.assigned_to)}</Td>
                  <Td>
                    <span className="block">{formatDateTime(f.due_at)}</span>
                    {f.status === "pending" && <Badge tone={view === "overdue" ? "red" : "neutral"}>{relativeDays(f.due_at, now)}</Badge>}
                    {f.status === "completed" && <span className="text-[0.75rem] text-muted-foreground">Done {formatDateTime(f.completed_at)}</span>}
                  </Td>
                  <Td className="text-right">
                    {f.status === "pending" && canWrite && (member.role !== "operations" || f.assigned_to === member.id) && (
                      <span className="inline-flex gap-1">
                        <CompleteFollowUpButton id={f.id} />
                        <CancelFollowUpButton id={f.id} />
                      </span>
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

export default function FollowUpsPage(props: PageProps<"/dashboard/follow-ups">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
      <FollowUps searchParams={props.searchParams} />
    </Suspense>
  );
}
