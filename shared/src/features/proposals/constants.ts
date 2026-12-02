import type { BadgeTone } from "@agency/shared/lib/badge-tone";
import type { ProposalStatus } from "@agency/shared/types/database";

export const proposalStatuses: { value: ProposalStatus; label: string; tone: BadgeTone }[] = [
  { value: "draft", label: "Draft", tone: "neutral" },
  { value: "sent", label: "Sent", tone: "blue" },
  { value: "accepted", label: "Accepted", tone: "green" },
  { value: "rejected", label: "Rejected", tone: "red" },
  { value: "expired", label: "Expired", tone: "amber" },
];

export const proposalMeta = (s: string) => proposalStatuses.find((p) => p.value === s) ?? { value: s, label: s, tone: "neutral" as BadgeTone };
