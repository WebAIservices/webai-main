import { z } from "zod";
import { optText, optUuid } from "@agency/shared/features/projects/schemas";

export const clientSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(160),
  company: optText(160),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .transform((v) => (v === "" ? null : v))
    .pipe(z.email("Enter a valid email.").nullable())
    .nullable()
    .optional(),
  phone: optText(40),
  country: optText(80),
  industry: optText(60),
  website_url: optText(300),
  notes: optText(5000),
  owner_id: optUuid,
});
