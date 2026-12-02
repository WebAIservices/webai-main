import type { AppRole } from "@agency/shared/types/database";

/**
 * Application-level permission matrix. It mirrors the Postgres RLS policies
 * (supabase/migrations/*_rls_policies.sql), which remain the authority: this
 * layer gives clear errors, hides UI a role cannot use, and protects the
 * development demo mode, which has no database underneath.
 */
export const permissions = {
  "dashboard:view": ["admin", "sales", "operations"],
  "leads:read": ["admin", "sales", "operations"],
  "leads:read-all": ["admin", "sales"],
  "leads:create": ["admin", "sales", "operations"],
  "leads:update": ["admin", "sales", "operations"],
  "leads:assign": ["admin", "sales"],
  "leads:delete": ["admin"],
  "leads:import": ["admin", "sales", "operations"],
  "leads:export": ["admin", "sales"],
  "notes:create": ["admin", "sales", "operations"],
  "enquiries:read": ["admin", "sales", "operations"],
  "followups:read": ["admin", "sales", "operations"],
  "followups:write": ["admin", "sales", "operations"],
  "clients:read": ["admin", "sales", "operations"],
  "clients:write": ["admin", "sales"],
  "projects:read": ["admin", "sales", "operations"],
  "projects:write": ["admin", "operations"],
  "tasks:read": ["admin", "sales", "operations"],
  "tasks:write": ["admin", "operations"],
  "meetings:read": ["admin", "sales", "operations"],
  "meetings:write": ["admin", "sales"],
  "proposals:read": ["admin", "sales"],
  "proposals:write": ["admin", "sales"],
  "payments:read": ["admin"],
  "payments:write": ["admin"],
  "team:manage": ["admin"],
  "audit:read": ["admin"],
} as const satisfies Record<string, readonly AppRole[]>;

export type Permission = keyof typeof permissions;

export function can(role: AppRole | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  return (permissions[permission] as readonly AppRole[]).includes(role);
}

export const roleLabels: Record<AppRole, string> = {
  admin: "Admin",
  sales: "Sales",
  operations: "Operations",
};

export { ForbiddenError } from "@agency/shared/lib/errors";
