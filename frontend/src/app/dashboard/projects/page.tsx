import Link from "next/link";
import { Suspense } from "react";
import { ProjectDialog } from "@/components/dashboard/delivery/delivery-dialogs";
import { Badge, DataTable, EmptyState, PageHeader, Panel, Td } from "@/components/dashboard/ui";
import { metaOf, projectStatuses } from "@agency/shared/features/projects/constants";
import { can } from "@agency/shared/lib/auth/permissions";
import { requireMember } from "@/lib/auth/session";
import { formatDay, formatMoney } from "@agency/shared/lib/format";
import { cn } from "@/lib/utils";
import { listClients, listProjects } from "@/lib/api/crm";

export const metadata = { title: "Projects" };

async function Projects({ searchParams }: { searchParams: PageProps<"/dashboard/projects">["searchParams"] }) {
  const member = await requireMember("projects:read");
  const sp = await searchParams;
  const status = typeof sp.status === "string" && projectStatuses.some((s) => s.value === sp.status) ? sp.status : undefined;
  const [projects, clients] = await Promise.all([listProjects({ status }), listClients()]);
  const clientName = (id: string | null) => clients.find((c) => c.id === id)?.company ?? clients.find((c) => c.id === id)?.name ?? "—";
  const clientOptions = clients.map((c) => ({ value: c.id, label: c.company ?? c.name }));

  return (
    <>
      <PageHeader title="Projects" description="Active and planned delivery work, with budgets, deadlines and links." actions={can(member.role, "projects:write") && <ProjectDialog clients={clientOptions} />} />
      <nav aria-label="Filter by status" className="mb-5 flex flex-wrap gap-2">
        {[{ value: "", label: "All" }, ...projectStatuses].map((s) => (
          <Link
            key={s.value || "all"}
            href={s.value ? `/dashboard/projects?status=${s.value}` : "/dashboard/projects"}
            aria-current={(status ?? "") === s.value ? "page" : undefined}
            className={cn(
              "inline-flex h-8 items-center rounded-full border px-3.5 text-[0.8rem]",
              (status ?? "") === s.value ? "border-ink bg-ink text-white" : "border-border bg-background text-muted-foreground hover:text-foreground",
            )}
          >
            {s.label}
          </Link>
        ))}
      </nav>
      <Panel>
        {projects.length === 0 ? (
          <EmptyState title="No projects" description="Create a project to start tracking milestones and tasks." />
        ) : (
          <DataTable label="Projects" head={["Project", "Client", "Status", "Budget", "Start", "Deadline"]}>
            {projects.map((p) => (
              <tr key={p.id} className="hover:bg-muted/40">
                <Td>
                  <Link href={`/dashboard/projects/${p.id}`} className="font-medium hover:text-brand">
                    {p.name}
                  </Link>
                </Td>
                <Td>{clientName(p.client_id)}</Td>
                <Td>
                  <Badge tone={metaOf(projectStatuses, p.status).tone}>{metaOf(projectStatuses, p.status).label}</Badge>
                </Td>
                <Td className="font-mono text-[0.8rem]">{formatMoney(p.budget, p.currency)}</Td>
                <Td className="text-muted-foreground">{formatDay(p.start_date)}</Td>
                <Td className="text-muted-foreground">{formatDay(p.deadline)}</Td>
              </tr>
            ))}
          </DataTable>
        )}
      </Panel>
    </>
  );
}

export default function ProjectsPage(props: PageProps<"/dashboard/projects">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
      <Projects searchParams={props.searchParams} />
    </Suspense>
  );
}
