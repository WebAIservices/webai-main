"use server";

import type { ActionResult } from "@agency/shared/features/crm/action-result";
import { callApi, formObject, seg } from "@/lib/api/actions";

export async function createProjectAction(_p: ActionResult, fd: FormData): Promise<ActionResult> {
  return callApi("POST", "/v1/projects", formObject(fd), ["/dashboard/projects"]);
}

export async function updateProjectAction(_p: ActionResult, fd: FormData): Promise<ActionResult> {
  const { id, ...rest } = formObject(fd);
  return callApi("PATCH", `/v1/projects/${seg(id)}`, rest, ["/dashboard/projects", `/dashboard/projects/${id}`]);
}

export async function addMilestoneAction(_p: ActionResult, fd: FormData): Promise<ActionResult> {
  const { project_id, ...rest } = formObject(fd);
  return callApi("POST", `/v1/projects/${seg(project_id)}/milestones`, rest, [`/dashboard/projects/${project_id}`]);
}

export async function toggleMilestoneAction(_p: ActionResult, fd: FormData): Promise<ActionResult> {
  return callApi("PATCH", `/v1/milestones/${seg(fd.get("id"))}`, { done: fd.get("done") === "1" }, [
    `/dashboard/projects/${seg(fd.get("project_id"))}`,
  ]);
}

export async function addMemberAction(_p: ActionResult, fd: FormData): Promise<ActionResult> {
  const { project_id, ...rest } = formObject(fd);
  return callApi("POST", `/v1/projects/${seg(project_id)}/members`, rest, [`/dashboard/projects/${project_id}`]);
}

export async function removeMemberAction(_p: ActionResult, fd: FormData): Promise<ActionResult> {
  const projectId = seg(fd.get("project_id"));
  return callApi("DELETE", `/v1/projects/${projectId}/members/${seg(fd.get("profile_id"))}`, undefined, [
    `/dashboard/projects/${projectId}`,
  ]);
}
