import Link from "next/link";
import { Suspense } from "react";
import { NewProposalDialog, StatusSelect } from "@/components/dashboard/sales/controls";
import { DataTable, EmptyState, PageHeader, Panel, StatCard, Td } from "@/components/dashboard/ui";
import { requireMember } from "@/lib/auth/session";
import { setProposalStatusAction } from "@/features/proposals/actions";
import { proposalStatuses } from "@agency/shared/features/proposals/constants";
import { formatDay, formatMoney } from "@agency/shared/lib/format";
import { listClients, listLeads, listProposals } from "@/lib/api/crm";

export const metadata = { title: "Proposals" };

async function Proposals() {
  await requireMember("proposals:read");
  const [proposals, leads, clients] = await Promise.all([listProposals(), listLeads(), listClients()]);
  // Totals are only summed within one currency to avoid mixing amounts.
  const total = (status: string) =>
    proposals.filter((p) => p.status === status && p.currency === "USD").reduce((s, p) => s + Number(p.amount ?? 0), 0);

  return (
    <>
      <PageHeader
        title="Proposals"
        description="Quotes and proposals sent to prospects. Marking a proposal as sent moves its lead to “Proposal sent”."
        actions={
          <NewProposalDialog
            leads={leads.map((l) => ({ value: l.id, label: `${l.full_name}${l.company ? ` · ${l.company}` : ""}` }))}
            clients={clients.map((c) => ({ value: c.id, label: c.company ?? c.name }))}
          />
        }
      />
      <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {(["draft", "sent", "accepted", "rejected"] as const).map((s) => (
          <StatCard
            key={s}
            label={`${proposalStatuses.find((x) => x.value === s)?.label} (${proposals.filter((p) => p.status === s).length})`}
            value={formatMoney(total(s))}
            hint="USD proposals"
            tone={s === "accepted" ? "success" : undefined}
          />
        ))}
      </div>
      <Panel>
        {proposals.length === 0 ? (
          <EmptyState title="No proposals yet" />
        ) : (
          <DataTable label="Proposals" head={["Proposal", "For", "Amount", "Sent", "Valid until", "Status"]}>
            {proposals.map((p) => {
              const lead = leads.find((l) => l.id === p.lead_id);
              const client = clients.find((c) => c.id === p.client_id);
              return (
                <tr key={p.id}>
                  <Td>
                    <span className="font-medium">{p.title}</span>
                    {p.document_url && (
                      <a href={p.document_url} target="_blank" rel="noopener noreferrer" className="block text-[0.78rem] text-brand hover:underline">
                        Document ↗
                      </a>
                    )}
                  </Td>
                  <Td>
                    {lead ? (
                      <Link href={`/dashboard/leads/${lead.id}`} className="hover:text-brand">
                        {lead.full_name}
                      </Link>
                    ) : (
                      (client?.company ?? client?.name ?? "—")
                    )}
                  </Td>
                  <Td className="font-mono text-[0.8rem]">{formatMoney(p.amount, p.currency)}</Td>
                  <Td>{formatDay(p.sent_at)}</Td>
                  <Td>{formatDay(p.valid_until)}</Td>
                  <Td>
                    <StatusSelect action={setProposalStatusAction} id={p.id} value={p.status} options={proposalStatuses} label={`Status of ${p.title}`} />
                  </Td>
                </tr>
              );
            })}
          </DataTable>
        )}
      </Panel>
    </>
  );
}

export default function ProposalsPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
      <Proposals />
    </Suspense>
  );
}
