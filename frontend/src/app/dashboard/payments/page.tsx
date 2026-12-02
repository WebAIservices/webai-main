import { requestTime } from "@/lib/time";
import { connection } from "next/server";
import { Suspense } from "react";
import { PaymentDialog, PaymentStatusControl } from "@/components/dashboard/delivery/delivery-dialogs";
import { Badge, DataTable, EmptyState, PageHeader, Panel, StatCard, Td } from "@/components/dashboard/ui";
import { metaOf, paymentStatuses } from "@agency/shared/features/projects/constants";
import { requireMember } from "@/lib/auth/session";
import { formatDay, formatMoney, humanize } from "@agency/shared/lib/format";
import { effectiveStatus, paymentTotals } from "@agency/shared/features/payments/logic";
import { listClients, listPayments, listProjects } from "@/lib/api/crm";

export const metadata = { title: "Payments" };

async function Payments() {
  await connection();
  await requireMember("payments:read");
  const now = requestTime();
  const [payments, projects, clients] = await Promise.all([listPayments(), listProjects(), listClients()]);
  const totals = paymentTotals(payments, now);

  return (
    <>
      <PageHeader
        title="Payments"
        description="Payment records for projects — advances, milestones and final invoices. Records only; no money is processed here."
        actions={<PaymentDialog projects={projects.map((p) => ({ value: p.id, label: p.name }))} clients={clients.map((c) => ({ value: c.id, label: c.company ?? c.name }))} />}
      />
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <StatCard label="Received" value={formatMoney(totals.paid)} tone="success" />
        <StatCard label="Outstanding" value={formatMoney(totals.outstanding)} />
        <StatCard label="Overdue" value={formatMoney(totals.overdue)} tone={totals.overdue ? "warning" : undefined} />
      </div>
      <Panel>
        {payments.length === 0 ? (
          <EmptyState title="No payments recorded" />
        ) : (
          <DataTable label="Payments" head={["Amount", "Project / client", "Type", "Due", "Paid", "Invoice", "Status"]}>
            {payments.map((p) => {
              const eff = effectiveStatus(p, now);
              const project = projects.find((x) => x.id === p.project_id);
              const client = clients.find((x) => x.id === p.client_id);
              return (
                <tr key={p.id} className="hover:bg-muted/40">
                  <Td className="font-mono text-[0.85rem]">{formatMoney(p.amount, p.currency)}</Td>
                  <Td>
                    {project?.name ?? "—"}
                    <span className="block text-[0.78rem] text-muted-foreground">{client?.company ?? client?.name ?? ""}</span>
                  </Td>
                  <Td>{humanize(p.type)}</Td>
                  <Td className="text-muted-foreground">{formatDay(p.due_date)}</Td>
                  <Td className="text-muted-foreground">{formatDay(p.paid_at)}</Td>
                  <Td className="font-mono text-[0.78rem]">{p.invoice_reference ?? "—"}</Td>
                  <Td>
                    <span className="flex items-center gap-2">
                      <PaymentStatusControl id={p.id} status={p.status} />
                      {eff === "overdue" && p.status !== "overdue" && <Badge tone={metaOf(paymentStatuses, "overdue").tone}>Overdue</Badge>}
                    </span>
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

export default function PaymentsPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
      <Payments />
    </Suspense>
  );
}
