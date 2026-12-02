import { z } from "zod";

export const roleSchema = z.enum(["admin", "sales", "operations"]);

export const inviteSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email.")),
  full_name: z.string().trim().min(1, "Name is required.").max(120),
  role: roleSchema,
});

export const memberUpdateSchema = z.object({
  id: z.string().uuid(),
  role: roleSchema.optional(),
  is_active: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
});
