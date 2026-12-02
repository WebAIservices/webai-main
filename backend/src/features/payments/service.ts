import type { Crm } from "@/features/crm/context";
import { paymentSchema, paymentStatus } from "@agency/shared/features/payments/schemas";
import type { PaymentRow } from "@agency/shared/types/database";
import { effectiveStatus, paymentTotals } from "@agency/shared/features/payments/logic";

export { effectiveStatus, paymentTotals };

export async function listPayments(crm: Crm) {
  return crm.db.payments.list({ order: { column: "due_date", ascending: true } });
}

export async function createPayment(crm: Crm, input: unknown) {
  const data = paymentSchema.parse(input);
  return crm.db.payments.insert({
    ...data,
    paid_at: data.paid_at ? new Date(data.paid_at).toISOString() : data.status === "paid" ? new Date().toISOString() : null,
    recorded_by: crm.member.id,
  } as Partial<PaymentRow>);
}

export async function setPaymentStatus(crm: Crm, id: string, status: unknown) {
  const s = paymentStatus.parse(status);
  return crm.db.payments.update(id, { status: s, paid_at: s === "paid" ? new Date().toISOString() : null });
}
