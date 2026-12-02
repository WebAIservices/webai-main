import { requestTime } from "@/lib/time";
import { connection } from "next/server";
import { Suspense } from "react";
import { InviteMemberDialog, RevokeInvitationButton, StatusSelect } from "@/components/dashboard/sales/controls";
import { Badge, DataTable, EmptyState, PageHeader, Panel, Td } from "@/components/dashboard/ui";
import { features } from "@agency/shared/config/features";
import { siteConfig } from "@agency/shared/config/site";
import { updateMemberAction } from "@/features/team/actions";
import { can, roleLabels } from "@agency/shared/lib/auth/permissions";
import { formatDateTime, formatDay } from "@agency/shared/lib/format";
import { getIntegrations, listAudit, listInvitations, listMembers } from "@/lib/api/crm";
import { authMode, requireMember } from "@/lib/auth/session";

export const metadata = { title: "Settings" };

const roleOptions = (Object.keys(roleLabels) as (keyof typeof roleLabels)[]).map((r) => ({ value: r, label: roleLabels[r] }));

async function Settings() {
  await connection();
  const now = requestTime();
  const member = await requireMember("dashboard:view");
  const admin = can(member.role, "team:manage");
  const [[members, invitations, audit], server] = await Promise.all([
    admin ? Promise.all([listMembers(), listInvitations(), listAudit()]) : Promise.resolve([[], [], []] as const),
    getIntegrations(),
  ]);
  const memberName = (id: string | null) => members.find((m) => m.id === id)?.full_name ?? (id ? "Team member" : "System");

  const integrations = [
    { name: "Supabase (database & auth)", on: server.supabase && server.supabaseAdmin },
    { name: "Sanity (content)", on: features.sanity },
    { name: "Resend (email)", on: server.email },
    { name: "Cloudflare Turnstile", on: features.turnstile && server.turnstile },
    { name: "Google Analytics", on: features.analytics },
    { name: "Sentry (web / API)", on: features.sentry && server.sentry },
    { name: "Meeting scheduler URL", on: Boolean(siteConfig.contact.schedulingUrl) },
  ];

  return (
    <>
      <PageHeader title="Settings" description="Your account, the team, invitations and the integrations this workspace uses." />
      <div className="grid gap-6 xl:grid-cols-3">
        <Panel title="Your account" className="xl:col-span-1">
          <dl className="divide-y divide-border text-[0.875rem]">
            {[
              ["Name", member.fullName],
              ["Email", member.email],
              ["Role", roleLabels[member.role]],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[6rem_1fr] gap-3 px-5 py-3">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="break-words">{v}</dd>
              </div>
            ))}
          </dl>
          {authMode() === "demo" && <p className="border-t border-border px-5 py-3 text-[0.78rem] text-muted-foreground">Demo identity — not a real account.</p>}
        </Panel>

        <Panel title="Integrations" className="xl:col-span-2">
          <ul className="grid divide-y divide-border sm:grid-cols-2 sm:divide-y-0">
            {integrations.map((i) => (
              <li key={i.name} className="flex items-center justify-between gap-3 border-border px-5 py-3 text-[0.875rem] sm:border-b">
                {i.name}
                <Badge tone={i.on ? "green" : "neutral"}>{i.on ? "Configured" : "Not configured"}</Badge>
              </li>
            ))}
          </ul>
          <p className="px-5 py-3 text-[0.78rem] text-muted-foreground">Values are read from environment variables and never displayed here. See docs/DEPLOYMENT_GUIDE.md.</p>
        </Panel>
      </div>

      {admin ? (
        <>
          <Panel title="Team members" className="mt-6">
            <DataTable label="Team members" head={["Member", "Role", "Status", "Joined"]}>
              {members.map((m) => {
                const self = m.id === member.id;
                return (
                  <tr key={m.id}>
                    <Td>
                      <span className="font-medium">
                        {m.full_name ?? m.email} {self && <span className="text-muted-foreground">(you)</span>}
                      </span>
                      <span className="block text-[0.78rem] text-muted-foreground">{m.email}</span>
                    </Td>
                    <Td>
                      {self || !m.role ? (
                        <Badge>{m.role ? roleLabels[m.role] : "No role"}</Badge>
                      ) : (
                        <StatusSelect action={updateMemberAction} id={m.id} name="role" value={m.role} options={roleOptions} label={`Role of ${m.full_name ?? m.email}`} message="Role updated" />
                      )}
                    </Td>
                    <Td>
                      {self ? (
                        <Badge tone="green">Active</Badge>
                      ) : (
                        <StatusSelect
                          action={updateMemberAction}
                          id={m.id}
                          name="is_active"
                          value={String(m.is_active)}
                          options={[
                            { value: "true", label: "Active" },
                            { value: "false", label: "Deactivated" },
                          ]}
                          label={`Status of ${m.full_name ?? m.email}`}
                          message="Access updated"
                        />
                      )}
                    </Td>
                    <Td className="text-muted-foreground">{formatDay(m.created_at)}</Td>
                  </tr>
                );
              })}
            </DataTable>
          </Panel>

          <Panel title="Invitations" className="mt-6" action={<InviteMemberDialog roles={roleOptions} />}>
            {authMode() === "demo" && (
              <p className="border-b border-border px-5 py-3 text-[0.8rem] text-muted-foreground">Demo mode: invitations are recorded locally and no email is sent.</p>
            )}
            {invitations.length === 0 ? (
              <EmptyState title="No invitations" description="Invite teammates by email. Public sign-up is disabled; this is the only way to create accounts." />
            ) : (
              <DataTable label="Invitations" head={["Invitee", "Role", "Status", "Sent", ""]}>
                {invitations.map((i) => {
                  const status = i.accepted_at ? "Accepted" : i.revoked_at ? "Revoked" : new Date(i.expires_at).getTime() < now ? "Expired" : "Pending";
                  return (
                    <tr key={i.id}>
                      <Td>
                        <span className="font-medium">{i.full_name ?? i.email}</span>
                        <span className="block text-[0.78rem] text-muted-foreground">{i.email}</span>
                      </Td>
                      <Td>{roleLabels[i.role]}</Td>
                      <Td>
                        <Badge tone={status === "Accepted" ? "green" : status === "Pending" ? "blue" : "neutral"}>{status}</Badge>
                      </Td>
                      <Td className="text-muted-foreground">{formatDay(i.created_at)}</Td>
                      <Td className="text-right">{status === "Pending" && <RevokeInvitationButton id={i.id} />}</Td>
                    </tr>
                  );
                })}
              </DataTable>
            )}
          </Panel>

          <Panel title="Audit log (latest 50)" className="mt-6">
            {audit.length === 0 ? (
              <EmptyState
                title="No audit entries"
                description={
                  authMode() === "demo"
                    ? "Audit entries are written by database triggers in Supabase, so the local demo mode has none."
                    : "Changes to leads, clients, payments, proposals, roles and invitations are recorded here."
                }
              />
            ) : (
              <DataTable label="Audit log" head={["When", "Who", "Action", "Record", "Changed"]}>
                {audit.map((a) => (
                  <tr key={a.id}>
                    <Td className="text-muted-foreground">{formatDateTime(a.created_at)}</Td>
                    <Td>{memberName(a.actor_id)}</Td>
                    <Td>
                      <Badge tone={a.action === "DELETE" ? "red" : a.action === "INSERT" ? "green" : "blue"}>{a.action}</Badge>
                    </Td>
                    <Td className="font-mono text-[0.75rem]">
                      {a.table_name} · {a.record_id?.slice(0, 8) ?? "—"}
                    </Td>
                    <Td className="text-[0.8rem] text-muted-foreground">{a.changed_columns?.join(", ") ?? "—"}</Td>
                  </tr>
                ))}
              </DataTable>
            )}
          </Panel>
        </>
      ) : (
        <p className="mt-6 text-[0.85rem] text-muted-foreground">Team management and the audit log are available to admins.</p>
      )}
    </>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
      <Settings />
    </Suspense>
  );
}
