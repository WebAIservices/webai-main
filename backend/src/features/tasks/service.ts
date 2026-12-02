import { can } from "@agency/shared/lib/auth/permissions";
import { ForbiddenError } from "@agency/shared/lib/errors";
import type { Crm } from "@/features/crm/context";
import { taskSchema, taskStatus } from "@agency/shared/features/tasks/schemas";
import type { TaskRow } from "@agency/shared/types/database";

export async function listTasks(crm: Crm, f: { status?: string; priority?: string; assigned?: string; project?: string } = {}) {
  return crm.db.tasks.list({
    where: {
      status: f.status || undefined,
      priority: f.priority || undefined,
      assigned_to: f.assigned || undefined,
      project_id: f.project || undefined,
    },
    order: { column: "due_date", ascending: true },
  });
}

export async function createTask(crm: Crm, input: unknown) {
  const data = taskSchema.parse(input);
  return crm.db.tasks.insert({ ...data, created_by: crm.member.id } as Partial<TaskRow>);
}

/** Mirrors RLS: writers update any task; sales may only update tasks assigned to them. */
export async function setTaskStatus(crm: Crm, id: string, status: unknown) {
  const task = await crm.db.tasks.get(id);
  if (!task) throw new Error("Task not found");
  if (!can(crm.member.role, "tasks:write") && task.assigned_to !== crm.member.id) throw new ForbiddenError("tasks:write");
  return crm.db.tasks.update(id, { status: taskStatus.parse(status) });
}
