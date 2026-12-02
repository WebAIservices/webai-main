import Link from "next/link";
import { Suspense } from "react";
import { TaskDialog, TaskStatusControl } from "@/components/dashboard/delivery/delivery-dialogs";
import { Badge, DataTable, EmptyState, PageHeader, Panel, Td } from "@/components/dashboard/ui";
import { selectClass } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { metaOf, taskPriorities, taskStatuses } from "@agency/shared/features/projects/constants";
import { can } from "@agency/shared/lib/auth/permissions";
import { requireMember } from "@/lib/auth/session";
import { formatDay } from "@agency/shared/lib/format";
import { cn } from "@/lib/utils";
import { nameOf } from "@agency/shared/features/crm/team-names";
import { getTeamOptions, listProjects, listTasks } from "@/lib/api/crm";

export const metadata = { title: "Tasks" };

async function Tasks({ searchParams }: { searchParams: PageProps<"/dashboard/tasks">["searchParams"] }) {
  const member = await requireMember("tasks:read");
  const sp = await searchParams;
  const pick = (k: string, allowed?: string[]) => {
    const v = typeof sp[k] === "string" ? (sp[k] as string) : undefined;
    return v && (!allowed || allowed.includes(v)) ? v : undefined;
  };
  const filters = {
    status: pick("status", taskStatuses.map((s) => s.value)),
    priority: pick("priority", taskPriorities.map((s) => s.value)),
    assigned: pick("assigned"),
    project: pick("project"),
  };
  const [tasks, team, projects] = await Promise.all([listTasks(filters), getTeamOptions(), listProjects()]);
  const projectOptions = projects.map((p) => ({ value: p.id, label: p.name }));
  const sel = cn(selectClass, "h-9 w-auto min-w-36 text-[0.85rem]");
  const writer = can(member.role, "tasks:write");

  return (
    <>
      <PageHeader title="Tasks" description="Delivery and operations work across projects." actions={writer && <TaskDialog projects={projectOptions} team={team} />} />
      <form method="get" className="mb-5 flex flex-wrap items-center gap-2" aria-label="Filter tasks">
        <select name="status" defaultValue={filters.status ?? ""} aria-label="Status" className={sel}>
          <option value="">All statuses</option>
          {taskStatuses.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
        <select name="priority" defaultValue={filters.priority ?? ""} aria-label="Priority" className={sel}>
          <option value="">All priorities</option>
          {taskPriorities.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
        <select name="assigned" defaultValue={filters.assigned ?? ""} aria-label="Assignee" className={sel}>
          <option value="">Anyone</option>
          {team.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
        <select name="project" defaultValue={filters.project ?? ""} aria-label="Project" className={sel}>
          <option value="">All projects</option>
          {projectOptions.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
        <Button type="submit" size="md" variant="ink">Apply</Button>
      </form>
      <Panel>
        {tasks.length === 0 ? (
          <EmptyState title="No tasks match" />
        ) : (
          <DataTable label="Tasks" head={["Task", "Project", "Assignee", "Priority", "Due", "Status"]}>
            {tasks.map((t) => {
              const pr = metaOf(taskPriorities, t.priority);
              const st = metaOf(taskStatuses, t.status);
              const project = projects.find((p) => p.id === t.project_id);
              const editable = writer || t.assigned_to === member.id;
              return (
                <tr key={t.id} className="hover:bg-muted/40">
                  <Td className="font-medium">{t.title}</Td>
                  <Td>{project ? <Link href={`/dashboard/projects/${project.id}`} className="hover:text-brand">{project.name}</Link> : "—"}</Td>
                  <Td>{nameOf(team, t.assigned_to)}</Td>
                  <Td><Badge tone={pr.tone}>{pr.label}</Badge></Td>
                  <Td className="text-muted-foreground">{formatDay(t.due_date)}</Td>
                  <Td>{editable ? <TaskStatusControl id={t.id} status={t.status} title={t.title} /> : <Badge tone={st.tone}>{st.label}</Badge>}</Td>
                </tr>
              );
            })}
          </DataTable>
        )}
      </Panel>
    </>
  );
}

export default function TasksPage(props: PageProps<"/dashboard/tasks">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
      <Tasks searchParams={props.searchParams} />
    </Suspense>
  );
}
