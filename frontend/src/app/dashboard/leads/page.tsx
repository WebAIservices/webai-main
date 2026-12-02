import Link from "next/link";
import { Suspense } from "react";
import { Download, KanbanSquare, Table2 } from "lucide-react";
import { ImportLeadsDialog, NewLeadDialog } from "@/components/dashboard/leads/lead-dialogs";
import { PipelineBoard } from "@/components/dashboard/leads/pipeline-board";
import { Badge, DataTable, EmptyState, PageHeader, Panel, Td } from "@/components/dashboard/ui";
import { selectClass } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { industryIndex } from "@agency/shared/content/taxonomy";
import { leadSources, leadStatuses, statusMeta } from "@agency/shared/features/leads/constants";
import { leadFiltersSchema } from "@agency/shared/features/leads/schemas";
import { can } from "@agency/shared/lib/auth/permissions";
import { formatDay, formatMoney, humanize } from "@agency/shared/lib/format";
import { cn } from "@/lib/utils";
import { nameOf } from "@agency/shared/features/crm/team-names";
import { getTeamOptions, listLeads } from "@/lib/api/crm";
import { requireMember } from "@/lib/auth/session";

export const metadata = { title: "Leads" };

async function Leads({ searchParams }: { searchParams: PageProps<"/dashboard/leads">["searchParams"] }) {
  const raw = await searchParams;
  const filters = leadFiltersSchema.parse(Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])));
  const member = await requireMember("leads:read");
  const [leads, team, allForFacets] = await Promise.all([listLeads(filters), getTeamOptions(), listLeads()]);
  const view = filters.view ?? "table";
  const countries = [...new Set(allForFacets.map((l) => l.country).filter(Boolean))].sort() as string[];
  const qs = new URLSearchParams(Object.entries(filters).filter(([k, v]) => v && k !== "view") as [string, string][]).toString();
  const sel = cn(selectClass, "h-9 w-auto min-w-36 text-[0.85rem]");

  return (
    <>
      <PageHeader
        title="Leads"
        description="Every prospect, from website enquiries to outreach. Filter, update the pipeline, and log every conversation."
        actions={
          <>
            {can(member.role, "leads:export") && (
              <Button asChild variant="outline" size="md">
                <a href={`/dashboard/leads/export${qs ? `?${qs}` : ""}`}>
                  <Download className="size-4" aria-hidden="true" /> Export
                </a>
              </Button>
            )}
            {can(member.role, "leads:import") && <ImportLeadsDialog />}
            {can(member.role, "leads:create") && <NewLeadDialog team={team} canAssign={can(member.role, "leads:assign")} />}
          </>
        }
      />

      <form method="get" className="mb-5 flex flex-wrap items-center gap-2" role="search" aria-label="Filter leads">
        <input type="hidden" name="view" value={view} />
        <input
          name="q"
          defaultValue={filters.q}
          placeholder="Search name, email, company"
          aria-label="Search leads"
          className={cn(sel, "min-w-56 bg-none pr-3")}
        />
        <select name="status" defaultValue={filters.status ?? ""} aria-label="Status" className={sel}>
          <option value="">All statuses</option>
          {leadStatuses.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <select name="source" defaultValue={filters.source ?? ""} aria-label="Source" className={sel}>
          <option value="">All sources</option>
          {leadSources.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <select name="country" defaultValue={filters.country ?? ""} aria-label="Country" className={sel}>
          <option value="">All countries</option>
          {countries.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select name="industry" defaultValue={filters.industry ?? ""} aria-label="Industry" className={sel}>
          <option value="">All industries</option>
          {industryIndex.map((i) => (
            <option key={i.slug} value={i.slug}>
              {i.name}
            </option>
          ))}
        </select>
        {can(member.role, "leads:read-all") && (
          <select name="assigned" defaultValue={filters.assigned ?? ""} aria-label="Assignee" className={sel}>
            <option value="">Anyone</option>
            <option value="unassigned">Unassigned</option>
            {team.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        )}
        <Button type="submit" size="md" variant="ink">
          Apply
        </Button>
        {qs && (
          <Link href={`/dashboard/leads?view=${view}`} className="px-2 text-[0.85rem] text-muted-foreground hover:text-foreground">
            Clear
          </Link>
        )}
        <div className="ml-auto flex rounded-lg border border-border bg-background p-0.5" role="group" aria-label="View">
          {[
            { v: "table", label: "Table", Icon: Table2 },
            { v: "board", label: "Board", Icon: KanbanSquare },
          ].map(({ v, label, Icon }) => (
            <Link
              key={v}
              href={`/dashboard/leads?${new URLSearchParams({ ...Object.fromEntries(new URLSearchParams(qs)), view: v }).toString()}`}
              aria-current={view === v ? "page" : undefined}
              className={cn("inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[0.8rem]", view === v ? "bg-ink text-white" : "text-muted-foreground hover:text-foreground")}
            >
              <Icon className="size-3.5" aria-hidden="true" /> {label}
            </Link>
          ))}
        </div>
      </form>

      {view === "board" ? (
        <PipelineBoard
          canEdit={can(member.role, "leads:update")}
          leads={leads.map(({ id, full_name, company, status, estimated_value, currency, country }) => ({ id, full_name, company, status, estimated_value, currency, country }))}
        />
      ) : (
        <Panel>
          {leads.length === 0 ? (
            <EmptyState title="No leads match" description="Adjust the filters, or add a lead manually." />
          ) : (
            <DataTable label="Leads" head={["Lead", "Status", "Source", "Country", "Value", "Owner", "Next follow-up"]}>
              {leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-muted/40">
                  <Td>
                    <Link href={`/dashboard/leads/${lead.id}`} className="font-medium hover:text-brand">
                      {lead.full_name}
                    </Link>
                    <span className="block text-[0.78rem] text-muted-foreground">{lead.company ?? lead.email}</span>
                  </Td>
                  <Td>
                    <Badge tone={statusMeta(lead.status).tone}>{statusMeta(lead.status).label}</Badge>
                  </Td>
                  <Td>{humanize(lead.source)}</Td>
                  <Td>{lead.country ?? "—"}</Td>
                  <Td className="font-mono text-[0.8rem]">{formatMoney(lead.estimated_value, lead.currency)}</Td>
                  <Td>{nameOf(team, lead.assigned_to)}</Td>
                  <Td className="text-muted-foreground">{formatDay(lead.next_follow_up_at)}</Td>
                </tr>
              ))}
            </DataTable>
          )}
          <p className="border-t border-border px-5 py-3 text-[0.78rem] text-muted-foreground">{leads.length} leads</p>
        </Panel>
      )}
    </>
  );
}

export default function LeadsPage(props: PageProps<"/dashboard/leads">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
      <Leads searchParams={props.searchParams} />
    </Suspense>
  );
}
