import type { PaymentRow } from "@agency/shared/types/database";

/** A pending/partial payment whose due date has passed is shown as overdue. */
export function effectiveStatus(p: Pick<PaymentRow, "status" | "due_date">, now: number): string {
  if ((p.status === "pending" || p.status === "partially_paid") && p.due_date && new Date(p.due_date).getTime() < now - 86_400_000) return "overdue";
  return p.status;
}

export function paymentTotals(rows: PaymentRow[], now: number) {
  const sum = (f: (p: PaymentRow) => boolean) => rows.filter(f).reduce((s, p) => s + Number(p.amount), 0);
  return {
    paid: sum((p) => p.status === "paid"),
    outstanding: sum((p) => ["pending", "partially_paid", "overdue"].includes(p.status)),
    overdue: sum((p) => effectiveStatus(p, now) === "overdue"),
  };
}
