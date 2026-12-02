"use client";

import { CalendarPlus, FilePlus2, Loader2, UserPlus, X } from "lucide-react";
import { ActionDialog, AutoSubmitSelect, InlineAction } from "@/components/dashboard/action-dialog";
import { DField, DInput, DSelect, DTextarea } from "@/components/dashboard/fields";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@agency/shared/features/crm/action-result";
import { setFollowUpStatusAction } from "@/features/leads/actions";
import { createMeetingAction } from "@/features/meetings/actions";
import { createProposalAction } from "@/features/proposals/actions";
import { proposalStatuses } from "@agency/shared/features/proposals/constants";
import { inviteMemberAction, revokeInvitationAction } from "@/features/team/actions";

type Option = { value: string; label: string };
type ServerAction = (prev: ActionResult, fd: FormData) => Promise<ActionResult>;

/** Hidden id + select that saves on change. */
export function StatusSelect({
  action,
  id,
  name = "status",
  value,
  options,
  label,
  message = "Updated",
}: {
  action: ServerAction;
  id: string;
  name?: string;
  value: string;
  options: Option[];
  label: string;
  message?: string;
}) {
  return (
    <InlineAction action={action} successMessage={message}>
      {() => (
        <>
          <input type="hidden" name="id" value={id} />
          <AutoSubmitSelect name={name} label={label} defaultValue={value} options={options} />
        </>
      )}
    </InlineAction>
  );
}

export function CancelFollowUpButton({ id }: { id: string }) {
  return (
    <InlineAction action={setFollowUpStatusAction} successMessage="Follow-up cancelled">
      {(pending) => (
        <>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="status" value="cancelled" />
          <Button type="submit" size="sm" variant="ghost" disabled={pending} aria-label="Cancel follow-up">
            <X className="size-3.5" aria-hidden="true" />
          </Button>
        </>
      )}
    </InlineAction>
  );
}

function LinkFields({ leads, clients, errors }: { leads: Option[]; clients: Option[]; errors: Record<string, string> }) {
  return (
    <>
      <DField label="Lead" name="lead_id" error={errors.lead_id}>
        <DSelect name="lead_id" placeholder="—" options={leads} />
      </DField>
      <DField label="Client" name="client_id" error={errors.client_id}>
        <DSelect name="client_id" placeholder="—" options={clients} />
      </DField>
    </>
  );
}

export function NewMeetingDialog({ leads, clients }: { leads: Option[]; clients: Option[] }) {
  return (
    <ActionDialog
      title="Schedule a meeting"
      action={createMeetingAction}
      submitLabel="Schedule"
      successMessage="Meeting scheduled"
      trigger={
        <Button size="md">
          <CalendarPlus className="size-4" aria-hidden="true" /> New meeting
        </Button>
      }
    >
      {(errors) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <DField label="Title" name="title" error={errors.title} className="sm:col-span-2">
            <DInput name="title" required error={errors.title} />
          </DField>
          <LinkFields leads={leads} clients={clients} errors={errors} />
          <DField label="Starts" name="starts_at" error={errors.starts_at}>
            <DInput name="starts_at" type="datetime-local" required error={errors.starts_at} />
          </DField>
          <DField label="Ends" name="ends_at" error={errors.ends_at}>
            <DInput name="ends_at" type="datetime-local" error={errors.ends_at} />
          </DField>
          <DField label="Location or link" name="location_or_link" className="sm:col-span-2">
            <DInput name="location_or_link" placeholder="Video link, phone or address" />
          </DField>
          <DField label="Notes" name="notes" className="sm:col-span-2">
            <DTextarea name="notes" />
          </DField>
        </div>
      )}
    </ActionDialog>
  );
}

export function NewProposalDialog({ leads, clients }: { leads: Option[]; clients: Option[] }) {
  return (
    <ActionDialog
      title="New proposal"
      action={createProposalAction}
      submitLabel="Create"
      successMessage="Proposal created"
      trigger={
        <Button size="md">
          <FilePlus2 className="size-4" aria-hidden="true" /> New proposal
        </Button>
      }
    >
      {(errors) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <DField label="Title" name="title" error={errors.title} className="sm:col-span-2">
            <DInput name="title" required error={errors.title} />
          </DField>
          <LinkFields leads={leads} clients={clients} errors={errors} />
          <DField label="Amount" name="amount" error={errors.amount}>
            <DInput name="amount" inputMode="decimal" error={errors.amount} />
          </DField>
          <DField label="Currency" name="currency" error={errors.currency}>
            <DInput name="currency" defaultValue="USD" maxLength={3} error={errors.currency} />
          </DField>
          <DField label="Status" name="status">
            <DSelect name="status" defaultValue="draft" options={proposalStatuses} />
          </DField>
          <DField label="Sent on" name="sent_at" error={errors.sent_at}>
            <DInput name="sent_at" type="date" error={errors.sent_at} />
          </DField>
          <DField label="Valid until" name="valid_until" error={errors.valid_until}>
            <DInput name="valid_until" type="date" error={errors.valid_until} />
          </DField>
          <DField label="Document URL" name="document_url" error={errors.document_url}>
            <DInput name="document_url" type="url" placeholder="https://" error={errors.document_url} />
          </DField>
          <DField label="Notes" name="notes" className="sm:col-span-2">
            <DTextarea name="notes" />
          </DField>
        </div>
      )}
    </ActionDialog>
  );
}

export function InviteMemberDialog({ roles }: { roles: Option[] }) {
  return (
    <ActionDialog
      title="Invite a team member"
      description="They receive an email to set a password. The role is assigned from this invitation."
      action={inviteMemberAction}
      submitLabel="Send invitation"
      successMessage="Invitation recorded"
      trigger={
        <Button size="md">
          <UserPlus className="size-4" aria-hidden="true" /> Invite
        </Button>
      }
    >
      {(errors) => (
        <div className="grid gap-4">
          <DField label="Full name" name="full_name" error={errors.full_name}>
            <DInput name="full_name" required error={errors.full_name} />
          </DField>
          <DField label="Email" name="email" error={errors.email}>
            <DInput name="email" type="email" required error={errors.email} />
          </DField>
          <DField label="Role" name="role" error={errors.role}>
            <DSelect name="role" defaultValue="operations" options={roles} />
          </DField>
        </div>
      )}
    </ActionDialog>
  );
}

export function RevokeInvitationButton({ id }: { id: string }) {
  return (
    <InlineAction action={revokeInvitationAction} successMessage="Invitation revoked">
      {(pending) => (
        <>
          <input type="hidden" name="id" value={id} />
          <Button type="submit" size="sm" variant="outline" disabled={pending}>
            {pending && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />} Revoke
          </Button>
        </>
      )}
    </InlineAction>
  );
}
