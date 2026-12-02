import { z } from "zod";

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();
const optionalId = z
  .string()
  .transform((v) => (v === "" ? null : v))
  .pipe(z.string().uuid().nullable())
  .optional();
const dateTime = z.string().min(1, "Choose a date and time.").refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date.");

export const meetingSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required.").max(200),
    lead_id: optionalId,
    client_id: optionalId,
    starts_at: dateTime,
    ends_at: z.string().optional().transform((v) => (v ? v : null)),
    location_or_link: optional(300),
    notes: optional(3000),
  })
  .refine((v) => !v.ends_at || Date.parse(v.ends_at) > Date.parse(v.starts_at), { message: "End must be after start.", path: ["ends_at"] });

export const meetingStatusSchema = z.enum(["scheduled", "completed", "cancelled", "no_show"]);
