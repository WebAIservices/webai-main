import { can } from "@agency/shared/lib/auth/permissions";
import type { Crm } from "@/features/crm/context";
import { clientSchema } from "@agency/shared/features/clients/schemas";
import type { ClientRow } from "@agency/shared/types/database";

export async function listClients(crm: Crm, f: { q?: string; country?: string; industry?: string } = {}) {
  return crm.db.clients.list({
    where: { country: f.country || undefined, industry: f.industry || undefined },
    search: f.q ? { columns: ["name", "company", "email"], term: f.q } : undefined,
    order: { column: "created_at" },
  });
}

export async function getClientDetail(crm: Crm, id: string) {
  const client = await crm.db.clients.get(id);
  if (!client) return null;
  const [projects, meetings, payments, lead] = await Promise.all([
    crm.db.projects.list({ where: { client_id: id }, order: { column: "created_at" } }),
    can(crm.member.role, "meetings:read") ? crm.db.meetings.list({ where: { client_id: id }, order: { column: "starts_at" } }) : [],
    can(crm.member.role, "payments:read") ? crm.db.payments.list({ where: { client_id: id }, order: { column: "due_date" } }) : null,
    client.lead_id ? crm.db.leads.get(client.lead_id).catch(() => null) : Promise.resolve(null),
  ]);
  return { client, projects, meetings, payments, lead };
}

export async function createClient(crm: Crm, input: unknown) {
  const data = clientSchema.parse(input);
  return crm.db.clients.insert({ ...data, owner_id: data.owner_id ?? crm.member.id } as Partial<ClientRow>);
}

export async function updateClient(crm: Crm, id: string, input: unknown) {
  return crm.db.clients.update(id, clientSchema.partial().parse(input) as Partial<ClientRow>);
}
