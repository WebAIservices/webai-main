import type { Crm } from "@/features/crm/context";
import { proposalSchema } from "@agency/shared/features/proposals/schemas";

export async function listProposals(crm: Crm) {
  return crm.db.proposals.list({ order: { column: "created_at" }, limit: 500 });
}

export async function createProposal(crm: Crm, input: unknown) {
  const d = proposalSchema.parse(input);
  return crm.db.proposals.insert({
    title: d.title,
    lead_id: d.lead_id ?? null,
    client_id: d.client_id ?? null,
    amount: d.amount,
    currency: d.currency,
    status: d.status,
    sent_at: d.sent_at ? new Date(d.sent_at).toISOString() : d.status === "sent" ? new Date().toISOString() : null,
    valid_until: d.valid_until ? d.valid_until.slice(0, 10) : null,
    document_url: d.document_url ?? null,
    notes: d.notes ?? null,
    created_by: crm.member.id,
  });
}
