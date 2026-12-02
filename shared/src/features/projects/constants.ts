import type { BadgeTone } from "@agency/shared/lib/badge-tone";

export const projectStatuses: { value: string; label: string; tone: BadgeTone }[] = [
  { value: "planning", label: "Planning", tone: "blue" },
  { value: "in_progress", label: "In progress", tone: "violet" },
  { value: "on_hold", label: "On hold", tone: "amber" },
  { value: "completed", label: "Completed", tone: "green" },
  { value: "cancelled", label: "Cancelled", tone: "neutral" },
];

export const taskStatuses: { value: string; label: string; tone: BadgeTone }[] = [
  { value: "todo", label: "To do", tone: "neutral" },
  { value: "in_progress", label: "In progress", tone: "violet" },
  { value: "review", label: "Review", tone: "amber" },
  { value: "done", label: "Done", tone: "green" },
];

export const taskPriorities: { value: string; label: string; tone: BadgeTone }[] = [
  { value: "low", label: "Low", tone: "neutral" },
  { value: "medium", label: "Medium", tone: "blue" },
  { value: "high", label: "High", tone: "amber" },
  { value: "urgent", label: "Urgent", tone: "red" },
];

export const paymentStatuses: { value: string; label: string; tone: BadgeTone }[] = [
  { value: "pending", label: "Pending", tone: "blue" },
  { value: "partially_paid", label: "Partially paid", tone: "amber" },
  { value: "paid", label: "Paid", tone: "green" },
  { value: "overdue", label: "Overdue", tone: "red" },
  { value: "cancelled", label: "Cancelled", tone: "neutral" },
];

export const paymentTypes = [
  { value: "advance", label: "Advance" },
  { value: "milestone", label: "Milestone" },
  { value: "final", label: "Final" },
  { value: "retainer", label: "Retainer" },
  { value: "other", label: "Other" },
];

export function metaOf(list: { value: string; label: string; tone: BadgeTone }[], value: string) {
  return list.find((x) => x.value === value) ?? { value, label: value, tone: "neutral" as BadgeTone };
}
