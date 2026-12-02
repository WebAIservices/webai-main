import type { BadgeTone } from "@agency/shared/lib/badge-tone";
import type { LeadSource, LeadStatus, NoteKind } from "@agency/shared/types/database";

export const leadStatuses: { value: LeadStatus; label: string; tone: BadgeTone }[] = [
  { value: "new", label: "New lead", tone: "blue" },
  { value: "contacted", label: "Contacted", tone: "neutral" },
  { value: "interested", label: "Interested", tone: "violet" },
  { value: "meeting_scheduled", label: "Meeting scheduled", tone: "violet" },
  { value: "requirements_collected", label: "Requirements collected", tone: "amber" },
  { value: "proposal_sent", label: "Proposal sent", tone: "amber" },
  { value: "negotiation", label: "Negotiation", tone: "amber" },
  { value: "won", label: "Deal won", tone: "green" },
  { value: "lost", label: "Deal lost", tone: "red" },
  { value: "follow_up_later", label: "Follow up later", tone: "neutral" },
];

export const leadSources: { value: LeadSource; label: string }[] = [
  { value: "website", label: "Website" },
  { value: "referral", label: "Referral" },
  { value: "cold_outreach", label: "Cold outreach" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "upwork", label: "Upwork" },
  { value: "other", label: "Other" },
];

export const noteKinds: { value: NoteKind; label: string }[] = [
  { value: "note", label: "Note" },
  { value: "call", label: "Call" },
  { value: "email", label: "Email" },
  { value: "meeting", label: "Meeting" },
];

export function statusMeta(status: string) {
  return leadStatuses.find((s) => s.value === status) ?? { value: status as LeadStatus, label: status, tone: "neutral" as BadgeTone };
}
