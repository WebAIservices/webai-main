import { z } from "zod";
import { currency, optDate, optMoney, optText, optUuid } from "@agency/shared/features/projects/schemas";

export const paymentStatus = z.enum(["pending", "partially_paid", "paid", "overdue", "cancelled"]);

export const paymentSchema = z.object({
  project_id: optUuid,
  client_id: optUuid,
  amount: optMoney.refine((v) => v !== null && v !== undefined, "Amount is required."),
  currency,
  type: z.enum(["advance", "milestone", "final", "retainer", "other"]).default("milestone"),
  status: paymentStatus.default("pending"),
  due_date: optDate,
  paid_at: optDate,
  invoice_reference: optText(80),
  notes: optText(2000),
});
