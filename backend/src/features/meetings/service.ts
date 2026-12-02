import type { Crm } from "@/features/crm/context";
import { meetingSchema } from "@agency/shared/features/meetings/schemas";

export async function listMeetings(crm: Crm) {
  return crm.db.meetings.list({ order: { column: "starts_at", ascending: true }, limit: 500 });
}

export async function createMeeting(crm: Crm, input: unknown) {
  const d = meetingSchema.parse(input);
  return crm.db.meetings.insert({
    title: d.title,
    lead_id: d.lead_id ?? null,
    client_id: d.client_id ?? null,
    starts_at: new Date(d.starts_at).toISOString(),
    ends_at: d.ends_at ? new Date(d.ends_at).toISOString() : null,
    location_or_link: d.location_or_link ?? null,
    notes: d.notes ?? null,
    organizer_id: crm.member.id,
    status: "scheduled",
  });
}
