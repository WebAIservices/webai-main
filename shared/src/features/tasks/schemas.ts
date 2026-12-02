import { z } from "zod";
import { optDate, optText, optUuid } from "@agency/shared/features/projects/schemas";

export const taskStatus = z.enum(["todo", "in_progress", "review", "done"]);

export const taskSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(200),
  description: optText(4000),
  project_id: optUuid,
  status: taskStatus.default("todo"),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  assigned_to: optUuid,
  due_date: optDate,
});
