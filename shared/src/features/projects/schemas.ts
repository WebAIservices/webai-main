import { z } from "zod";

export const optText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();

export const optUuid = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .pipe(z.string().uuid().nullable())
  .nullable()
  .optional();

export const optDate = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .refine((v) => v === null || !Number.isNaN(Date.parse(v)), "Invalid date.")
  .nullable()
  .optional();

export const optMoney = z
  .union([z.string(), z.number()])
  .transform((v) => (v === "" ? null : Number(String(v).replace(/[^0-9.]/g, ""))))
  .refine((v) => v === null || (Number.isFinite(v) && v >= 0 && v < 1e9), "Enter a valid amount.")
  .nullable()
  .optional();

export const currency = z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Use a 3-letter currency code.").default("USD");

export const projectSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(160),
  client_id: optUuid,
  description: optText(4000),
  status: z.enum(["planning", "in_progress", "on_hold", "completed", "cancelled"]).default("planning"),
  start_date: optDate,
  deadline: optDate,
  budget: optMoney,
  currency,
  deployment_url: optText(300),
  repository_url: optText(300),
  internal_notes: optText(4000),
});

export const milestoneSchema = z.object({
  project_id: z.string().uuid(),
  title: z.string().trim().min(1, "Title is required.").max(200),
  due_date: optDate,
  amount: optMoney,
});

export const memberSchema = z.object({
  project_id: z.string().uuid(),
  profile_id: z.string().uuid("Choose a team member."),
  role_label: optText(80),
});
