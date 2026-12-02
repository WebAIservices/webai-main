import type { BadgeTone } from "@agency/shared/lib/badge-tone";
import type { MeetingStatus } from "@agency/shared/types/database";

export const meetingStatuses: { value: MeetingStatus; label: string; tone: BadgeTone }[] = [
  { value: "scheduled", label: "Scheduled", tone: "blue" },
  { value: "completed", label: "Completed", tone: "green" },
  { value: "cancelled", label: "Cancelled", tone: "neutral" },
  { value: "no_show", label: "No-show", tone: "red" },
];

export const meetingMeta = (s: string) => meetingStatuses.find((m) => m.value === s) ?? { value: s, label: s, tone: "neutral" as BadgeTone };
