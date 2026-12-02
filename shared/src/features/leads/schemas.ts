import { z } from "zod";
import { industryIndex } from "@agency/shared/content/taxonomy";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();

export const leadStatusSchema = z.enum([
  "new",
  "contacted",
  "interested",
  "meeting_scheduled",
  "requirements_collected",
  "proposal_sent",
  "negotiation",
  "won",
  "lost",
  "follow_up_later",
]);
export const leadSourceSchema = z.enum(["website", "referral", "cold_outreach", "linkedin", "upwork", "other"]);

const money = z
  .union([z.string(), z.number()])
  .transform((v) => (v === "" || v === null ? null : Number(String(v).replace(/[^0-9.]/g, ""))))
  .refine((v) => v === null || (Number.isFinite(v) && v >= 0 && v < 100_000_000), "Enter a valid amount.")
  .nullable()
  .optional();

export const leadInputSchema = z.object({
  full_name: z.string().trim().min(1, "Name is required.").max(120),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email.")),
  company: optionalText(160),
  phone: optionalText(40),
  country: optionalText(80),
  industry: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional()
    .refine((v) => !v || industryIndex.some((i) => i.slug === v) || v.length <= 60, "Unknown industry."),
  website_url: optionalText(300),
  source: leadSourceSchema.default("other"),
  status: leadStatusSchema.default("new"),
  estimated_value: money,
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, "Use a 3-letter currency code.")
    .default("USD"),
  assigned_to: z
    .string()
    .uuid()
    .or(z.literal(""))
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional(),
  next_follow_up_at: optionalText(40),
});
export type LeadInput = z.output<typeof leadInputSchema>;

export const leadUpdateSchema = leadInputSchema.partial().extend({
  lost_reason: optionalText(500),
});

export const noteSchema = z.object({
  kind: z.enum(["note", "call", "email", "meeting"]).default("note"),
  body: z.string().trim().min(1, "Write something first.").max(5000),
  call_outcome: optionalText(200),
});

export const followUpSchema = z.object({
  lead_id: z.string().uuid().nullable().optional(),
  client_id: z.string().uuid().nullable().optional(),
  due_at: z.string().min(1, "Choose a date.").refine((v) => !Number.isNaN(Date.parse(v)), "Invalid date."),
  next_action: z.string().trim().min(1, "Describe the next action.").max(300),
  notes: optionalText(2000),
  assigned_to: z
    .string()
    .uuid()
    .or(z.literal(""))
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional(),
});

export const leadFiltersSchema = z.object({
  q: z.string().trim().max(80).optional(),
  status: leadStatusSchema.optional().catch(undefined),
  source: leadSourceSchema.optional().catch(undefined),
  country: z.string().trim().max(80).optional(),
  industry: z.string().trim().max(60).optional(),
  assigned: z.string().max(40).optional(),
  view: z.enum(["table", "board"]).optional().catch(undefined),
});
export type LeadFilters = z.output<typeof leadFiltersSchema>;
