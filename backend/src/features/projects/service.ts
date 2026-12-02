import type { Crm } from "@/features/crm/context";
import { memberSchema, milestoneSchema, projectSchema } from "@agency/shared/features/projects/schemas";
import { getServerClient } from "@/lib/supabase/server";
import type { ProjectMemberRow, ProjectRow } from "@agency/shared/types/database";

export async function listProjects(crm: Crm, filters: { status?: string; q?: string } = {}) {
  return crm.db.projects.list({
    where: { status: filters.status || undefined },
    search: filters.q ? { columns: ["name", "description"], term: filters.q } : undefined,
    order: { column: "created_at" },
  });
}

export async function getProjectDetail(crm: Crm, id: string) {
  const project = await crm.db.projects.get(id);
  if (!project) return null;
  const [milestones, tasks, members, client] = await Promise.all([
    crm.db.milestones.list({ where: { project_id: id }, order: { column: "sort_order", ascending: true } }),
    crm.db.tasks.list({ where: { project_id: id }, order: { column: "due_date", ascending: true } }),
    listMembers(crm, id),
    project.client_id ? crm.db.clients.get(project.client_id) : Promise.resolve(null),
  ]);
  return { project, milestones, tasks, members, client };
}

export async function createProject(crm: Crm, input: unknown) {
  return crm.db.projects.insert(projectSchema.parse(input) as Partial<ProjectRow>);
}

export async function updateProject(crm: Crm, id: string, input: unknown) {
  return crm.db.projects.update(id, projectSchema.partial().parse(input) as Partial<ProjectRow>);
}

export async function addMilestone(crm: Crm, input: unknown) {
  const data = milestoneSchema.parse(input);
  const existing = await crm.db.milestones.list({ where: { project_id: data.project_id } });
  return crm.db.milestones.insert({ ...data, amount: data.amount ?? null, due_date: data.due_date ?? null, sort_order: existing.length + 1, completed_at: null });
}

export async function setMilestoneDone(crm: Crm, id: string, done: boolean) {
  return crm.db.milestones.update(id, { completed_at: done ? new Date().toISOString() : null });
}

/*
 * project_members has a composite key (project_id, profile_id) and no `id`
 * column. Reads go through the gateway; removal uses a composite-key delete
 * in Supabase, and the generated row id in the development demo store.
 */
type MemberRow = ProjectMemberRow & { id: string };

export async function listMembers(crm: Crm, projectId: string): Promise<MemberRow[]> {
  if (crm.mode === "supabase") {
    const supabase = await getServerClient();
    const { data } = await supabase.from("project_members").select("*").eq("project_id", projectId);
    return (data ?? []).map((m) => ({ ...m, id: `${m.project_id}:${m.profile_id}` }));
  }
  const { demoGateway } = await import("@/features/crm/gateway");
  return demoGateway<MemberRow>("project_members").list({ where: { project_id: projectId } });
}

export async function addMember(crm: Crm, input: unknown) {
  const data = memberSchema.parse(input);
  const existing = await listMembers(crm, data.project_id);
  if (existing.some((m) => m.profile_id === data.profile_id)) return;
  if (crm.mode === "supabase") {
    const supabase = await getServerClient();
    const { error } = await supabase.from("project_members").insert({ project_id: data.project_id, profile_id: data.profile_id, role_label: data.role_label ?? null });
    if (error) throw new Error(error.message);
    return;
  }
  const { demoGateway } = await import("@/features/crm/gateway");
  await demoGateway<MemberRow>("project_members").insert({ project_id: data.project_id, profile_id: data.profile_id, role_label: data.role_label ?? null });
}

export async function removeMember(crm: Crm, projectId: string, profileId: string) {
  if (crm.mode === "supabase") {
    const supabase = await getServerClient();
    const { error } = await supabase.from("project_members").delete().match({ project_id: projectId, profile_id: profileId });
    if (error) throw new Error(error.message);
    return;
  }
  const { demoGateway } = await import("@/features/crm/gateway");
  const gw = demoGateway<MemberRow>("project_members");
  const rows = await gw.list({ where: { project_id: projectId, profile_id: profileId } });
  for (const r of rows) await gw.remove(r.id);
}
