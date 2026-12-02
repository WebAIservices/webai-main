import { requestTime } from "@/lib/time";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { NewMeetingDialog, StatusSelect } from "@/components/dashboard/sales/controls";
import { Badge, DataTable, EmptyState, PageHeader, Panel, Td } from "@/components/dashboard/ui";
import { setMeetingStatusAction } from "@/features/meetings/actions";
import { meetingMeta, meetingStatuses } from "@agency/shared/features/meetings/constants";
import { can } from "@agency/shared/lib/auth/permissions";
import { formatDateTime, relativeDays } from "@agency/shared/lib/format";
import type { MeetingRow } from "@agency/shared/types/database";
import { nameOf } from "@agency/shared/features/crm/team-names";
import { getTeamOptions, listClients, listLeads, listMeetings } from "@/lib/api/crm";
import { requireMember } from "@/lib/auth/session";

export const metadata = { title: "Meetings" };

async function Meetings() {
  await connection();
  const member = await requireMember("meetings:read");
  const now = requestTime();
  const nowIso = new Date(now).toISOString();
  const [meetings, team, leads, clients] = await Promise.all([listMeetings(), getTeamOptions(), listLeads(), listClients()]);
  const canWrite = can(member.role, "meetings:write");
  const upcoming = meetings.filter((m) => m.starts_at >= nowIso && m.status === "scheduled");
  const past = meetings.filter((m) => !(m.starts_at >= nowIso && m.status === "scheduled")).reverse();

  const leadOptions = leads.map((l) => ({ value: l.id, label: `${l.full_name}${l.company ? ` · ${l.company}` : ""}` }));
  const clientOptions = clients.map((c) => ({ value: c.id, label: c.company ?? c.name }));

  const table = (rows: MeetingRow[], label: string) => (
    <DataTable label={label} head={["Meeting", "With", "When", "Organiser", "Status"]}>
      {rows.map((m) => {
        const lead = leads.find((l) => l.id === m.lead_id);
        const client = clients.find((c) => c.id === m.client_id);
        return (
          <tr key={m.id}>
            <Td>
              <span className="font-medium">{m.title}</span>
              {m.location_or_link && <span className="block text-[0.78rem] text-muted-foreground">{m.location_or_link}</span>}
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
            <Td>
              <span className="block">{formatDateTime(m.starts_at)}</span>
              <span className="text-[0.75rem] text-muted-foreground">{relativeDays(m.starts_at, now)}</span>
            </Td>
            <Td>{nameOf(team, m.organizer_id)}</Td>
            <Td>
              {canWrite ? (
                <StatusSelect action={setMeetingStatusAction} id={m.id} value={m.status} options={meetingStatuses} label={`Status of ${m.title}`} />
              ) : (
                <Badge tone={meetingMeta(m.status).tone}>{meetingMeta(m.status).label}</Badge>
              )}
            </Td>
          </tr>
        );
      })}
    </DataTable>
  );

  return (
    <>
      <PageHeader
        title="Meetings"
        description="Discovery calls, reviews and client meetings. Scheduling a meeting with an early-stage lead moves it to “Meeting scheduled”."
        actions={canWrite ? <NewMeetingDialog leads={leadOptions} clients={clientOptions} /> : undefined}
      />
      <Panel title={`Upcoming (${upcoming.length})`}>{upcoming.length ? table(upcoming, "Upcoming meetings") : <EmptyState title="No upcoming meetings" />}</Panel>
      <Panel title={`Past & closed (${past.length})`} className="mt-6">
        {past.length ? table(past, "Past meetings") : <EmptyState title="No past meetings" />}
      </Panel>
    </>
  );
}

export default function MeetingsPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
      <Meetings />
    </Suspense>
  );
}
