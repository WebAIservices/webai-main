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
const optionalDate = z
  .string()
  .optional()
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || !Number.isNaN(Date.parse(v)), "Invalid date.");

export const proposalStatusSchema = z.enum(["draft", "sent", "accepted", "rejected", "expired"]);

export const proposalSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(200),
  lead_id: optionalId,
  client_id: optionalId,
  amount: z
    .string()
    .optional()
    .transform((v) => (v ? Number(v.replace(/[^0-9.]/g, "")) : null))
    .refine((v) => v === null || (Number.isFinite(v) && v >= 0), "Enter a valid amount."),
  currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Use a 3-letter code.").default("USD"),
  status: proposalStatusSchema.default("draft"),
  sent_at: optionalDate,
  valid_until: optionalDate,
  document_url: optional(500).refine((v) => !v || /^https?:\/\//i.test(v), "Use a full https:// link."),
  notes: optional(3000),
});
