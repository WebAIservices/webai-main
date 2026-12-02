import Link from "next/link";
import { Suspense } from "react";
import { ClientDialog } from "@/components/dashboard/delivery/delivery-dialogs";
import { DataTable, EmptyState, PageHeader, Panel, Td } from "@/components/dashboard/ui";
import { selectClass } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { industryIndex, industryName } from "@agency/shared/content/taxonomy";
import { can } from "@agency/shared/lib/auth/permissions";
import { requireMember } from "@/lib/auth/session";
import { formatDay } from "@agency/shared/lib/format";
import { cn } from "@/lib/utils";
import { nameOf } from "@agency/shared/features/crm/team-names";
import { getTeamOptions, listClients } from "@/lib/api/crm";

export const metadata = { title: "Clients" };

async function Clients({ searchParams }: { searchParams: PageProps<"/dashboard/clients">["searchParams"] }) {
  const member = await requireMember("clients:read");
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string).slice(0, 80) : undefined);
  const [clients, all, team] = await Promise.all([
    listClients({ q: one("q"), country: one("country"), industry: one("industry") }),
    listClients(),
    getTeamOptions(),
  ]);
  const countries = [...new Set(all.map((c) => c.country).filter(Boolean))].sort() as string[];
  const sel = cn(selectClass, "h-9 w-auto min-w-36 text-[0.85rem]");

  return (
    <>
      <PageHeader title="Clients" description="Companies we work with, their contacts, projects and history." actions={can(member.role, "clients:write") && <ClientDialog />} />
      <form method="get" className="mb-5 flex flex-wrap items-center gap-2" role="search" aria-label="Filter clients">
        <input name="q" defaultValue={one("q")} placeholder="Search name, company, email" aria-label="Search clients" className={cn(sel, "min-w-56 bg-none pr-3")} />
        <select name="country" defaultValue={one("country") ?? ""} aria-label="Country" className={sel}>
          <option value="">All countries</option>
          {countries.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select name="industry" defaultValue={one("industry") ?? ""} aria-label="Industry" className={sel}>
          <option value="">All industries</option>
          {industryIndex.map((i) => (
            <option key={i.slug} value={i.slug}>
              {i.name}
            </option>
          ))}
        </select>
        <Button type="submit" size="md" variant="ink">
          Apply
        </Button>
      </form>
      <Panel>
        {clients.length === 0 ? (
          <EmptyState title="No clients found" description="Clients appear here once added." />
        ) : (
          <DataTable label="Clients" head={["Client", "Country", "Industry", "Owner", "Since"]}>
            {clients.map((c) => (
              <tr key={c.id} className="hover:bg-muted/40">
                <Td>
                  <Link href={`/dashboard/clients/${c.id}`} className="font-medium hover:text-brand">
                    {c.company ?? c.name}
                  </Link>
                  <span className="block text-[0.78rem] text-muted-foreground">
                    {c.name}
                    {c.email ? ` · ${c.email}` : ""}
                  </span>
                </Td>
                <Td>{c.country ?? "—"}</Td>
                <Td>{(c.industry && industryName(c.industry)) ?? c.industry ?? "—"}</Td>
                <Td>{nameOf(team, c.owner_id)}</Td>
                <Td className="text-muted-foreground">{formatDay(c.created_at)}</Td>
              </tr>
            ))}
          </DataTable>
        )}
      </Panel>
    </>
  );
}

export default function ClientsPage(props: PageProps<"/dashboard/clients">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
      <Clients searchParams={props.searchParams} />
    </Suspense>
  );
}
