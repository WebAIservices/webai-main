"use server";

import type { ActionResult } from "@agency/shared/features/crm/action-result";
import type { TaskRow } from "@agency/shared/types/database";
import { callApi, formObject, seg } from "@/lib/api/actions";

export async function createTaskAction(_p: ActionResult, fd: FormData): Promise<ActionResult> {
  const data = formObject(fd);
  return callApi("POST", "/v1/tasks", data, ["/dashboard/tasks", data.project_id ? `/dashboard/projects/${data.project_id}` : null]);
}

export async function setTaskStatusAction(_p: ActionResult, fd: FormData): Promise<ActionResult> {
  return callApi<{ task: TaskRow }>("PATCH", `/v1/tasks/${seg(fd.get("id"))}`, { status: fd.get("status") }, ({ task }) => [
    "/dashboard/tasks",
    task.project_id ? `/dashboard/projects/${task.project_id}` : null,
  ]);
}
