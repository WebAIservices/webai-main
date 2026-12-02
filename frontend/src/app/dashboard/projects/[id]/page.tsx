import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import {
  AddMemberForm,
  MilestoneDialog,
  MilestoneToggle,
  ProjectDialog,
  RemoveMemberButton,
  TaskDialog,
  TaskStatusControl,
} from "@/components/dashboard/delivery/delivery-dialogs";
import { Badge, EmptyState, Panel } from "@/components/dashboard/ui";
import { metaOf, projectStatuses, taskPriorities, taskStatuses } from "@agency/shared/features/projects/constants";
import { can } from "@agency/shared/lib/auth/permissions";
import { requireMember } from "@/lib/auth/session";
import { formatDay, formatMoney } from "@agency/shared/lib/format";
import { nameOf } from "@agency/shared/features/crm/team-names";
import { getProjectDetail, getTeamOptions, listClients } from "@/lib/api/crm";

export const metadata = { title: "Project" };

async function ProjectDetail({ params }: { params: PageProps<"/dashboard/projects/[id]">["params"] }) {
  await connection();
  const member = await requireMember("projects:read");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [detail, team, clients] = await Promise.all([getProjectDetail(id), getTeamOptions(), listClients()]);
  if (!detail) notFound();
  const { project, milestones, tasks, members, client } = detail;
  const write = can(member.role, "projects:write");
  const status = metaOf(projectStatuses, project.status);
  const done = milestones.filter((m) => m.completed_at).length;
  const facts: [string, React.ReactNode][] = [
    ["Client", client ? <Link href={`/dashboard/clients/${client.id}`} className="hover:text-brand">{client.company ?? client.name}</Link> : "—"],
    ["Budget", formatMoney(project.budget, project.currency)],
    ["Start", formatDay(project.start_date)],
    ["Deadline", formatDay(project.deadline)],
    ["Deployment", project.deployment_url ? <a href={project.deployment_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-brand">Open <ArrowUpRight className="size-3" aria-hidden="true" /></a> : "—"],
    ["Repository", project.repository_url ? <a href={project.repository_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-brand">Open <ArrowUpRight className="size-3" aria-hidden="true" /></a> : "—"],
  ];

  return (
    <>
      <Link href="/dashboard/projects" className="inline-flex items-center gap-1.5 text-[0.85rem] text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" /> Projects
      </Link>
      <div className="mt-4 mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-[1.65rem] leading-tight font-medium tracking-[-0.02em]">{project.name}</h1>
          <p className="mt-1.5 flex items-center gap-2 text-muted-foreground">
            <Badge tone={status.tone}>{status.label}</Badge>
            {project.description}
          </p>
        </div>
        {write && <ProjectDialog project={project} clients={clients.map((c) => ({ value: c.id, label: c.company ?? c.name }))} />}
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Panel title={`Milestones · ${done}/${milestones.length} complete`} action={write && <MilestoneDialog projectId={project.id} />}>
            {milestones.length === 0 ? (
              <EmptyState title="No milestones yet" />
            ) : (
              <ol className="divide-y divide-border">
                {milestones.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                    <span>
                      <span className={m.completed_at ? "block text-[0.875rem] text-muted-foreground line-through" : "block text-[0.875rem] font-medium"}>{m.title}</span>
                      <span className="text-[0.75rem] text-muted-foreground">
                        Due {formatDay(m.due_date)}
                        {m.amount !== null ? ` · ${formatMoney(m.amount, project.currency)}` : ""}
                        {m.completed_at ? ` · completed ${formatDay(m.completed_at)}` : ""}
                      </span>
                    </span>
                    {write && <MilestoneToggle id={m.id} projectId={project.id} done={Boolean(m.completed_at)} />}
                  </li>
                ))}
              </ol>
            )}
          </Panel>
          <Panel
            title="Tasks"
            action={
              can(member.role, "tasks:write") && (
                <TaskDialog projectId={project.id} projects={[{ value: project.id, label: project.name }]} team={team} />
              )
            }
          >
            {tasks.length === 0 ? (
              <EmptyState title="No tasks for this project" />
            ) : (
              <ul className="divide-y divide-border">
                {tasks.map((t) => {
                  const pr = metaOf(taskPriorities, t.priority);
                  const editable = can(member.role, "tasks:write") || t.assigned_to === member.id;
                  return (
                    <li key={t.id} className="flex items-center justify-between gap-4 px-5 py-3">
                      <span className="min-w-0">
                        <span className="block truncate text-[0.875rem] font-medium">{t.title}</span>
                        <span className="text-[0.75rem] text-muted-foreground">
                          {nameOf(team, t.assigned_to)} · due {formatDay(t.due_date)}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        <Badge tone={pr.tone}>{pr.label}</Badge>
                        {editable ? <TaskStatusControl id={t.id} status={t.status} title={t.title} /> : <Badge tone={metaOf(taskStatuses, t.status).tone}>{metaOf(taskStatuses, t.status).label}</Badge>}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>
          {project.internal_notes && (
            <Panel title="Internal notes">
              <p className="px-5 py-4 text-[0.875rem] leading-relaxed whitespace-pre-wrap text-muted-foreground">{project.internal_notes}</p>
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
          <Panel title="Team">
            {members.length === 0 ? (
              <p className="px-5 py-4 text-[0.85rem] text-muted-foreground">No one assigned yet.</p>
            ) : (
              <ul className="divide-y divide-border">
                {members.map((m) => (
                  <li key={m.profile_id} className="flex items-center justify-between gap-3 px-5 py-2.5 text-[0.875rem]">
                    <span>
                      {nameOf(team, m.profile_id)}
                      {m.role_label && <span className="text-muted-foreground"> · {m.role_label}</span>}
                    </span>
                    {write && <RemoveMemberButton projectId={project.id} profileId={m.profile_id} name={nameOf(team, m.profile_id)} />}
                  </li>
                ))}
              </ul>
            )}
            {write && <AddMemberForm projectId={project.id} team={team.filter((t) => !members.some((m) => m.profile_id === t.value))} />}
          </Panel>
        </div>
      </div>
    </>
  );
}

export default function ProjectPage(props: PageProps<"/dashboard/projects/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
      <ProjectDetail params={props.params} />
    </Suspense>
  );
}
