"use client";

import { useActionState, useEffect, useRef } from "react";
import { CalendarPlus, Check, Loader2, Pencil } from "lucide-react";
import { toast } from "sonner";
import { ActionDialog, AutoSubmitSelect, InlineAction } from "@/components/dashboard/action-dialog";
import { DField, DInput, DSelect, DTextarea } from "@/components/dashboard/fields";
import { Button } from "@/components/ui/button";
import { industryIndex } from "@agency/shared/content/taxonomy";
import { initialActionResult } from "@agency/shared/features/crm/action-result";
import { addNoteAction, createFollowUpAction, setFollowUpStatusAction, updateLeadAction } from "@/features/leads/actions";
import { leadSources, leadStatuses, noteKinds } from "@agency/shared/features/leads/constants";
import type { LeadRow } from "@agency/shared/types/database";

export function StatusControl({ lead }: { lead: Pick<LeadRow, "id" | "status"> }) {
  return (
    <InlineAction action={updateLeadAction} successMessage="Status updated">
      {() => (
        <>
          <input type="hidden" name="id" value={lead.id} />
          <AutoSubmitSelect name="status" label="Lead status" defaultValue={lead.status} options={leadStatuses} className="h-9 rounded-lg border border-input bg-background px-2.5 text-[0.85rem]" />
        </>
      )}
    </InlineAction>
  );
}

export function OwnerControl({ lead, team }: { lead: Pick<LeadRow, "id" | "assigned_to">; team: { value: string; label: string }[] }) {
  return (
    <InlineAction action={updateLeadAction} successMessage="Owner updated">
      {() => (
        <>
          <input type="hidden" name="id" value={lead.id} />
          <AutoSubmitSelect
            name="assigned_to"
            label="Lead owner"
            defaultValue={lead.assigned_to ?? ""}
            options={[{ value: "", label: "Unassigned" }, ...team]}
            className="h-9 rounded-lg border border-input bg-background px-2.5 text-[0.85rem]"
          />
        </>
      )}
    </InlineAction>
  );
}

export function EditLeadDialog({ lead }: { lead: LeadRow }) {
  return (
    <ActionDialog
      title="Edit lead"
      action={updateLeadAction}
      successMessage="Lead updated"
      trigger={
        <Button variant="outline" size="md">
          <Pencil className="size-3.5" aria-hidden="true" /> Edit
        </Button>
      }
    >
      {(errors) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="id" value={lead.id} />
          <DField label="Full name" name="full_name" error={errors.full_name}>
            <DInput name="full_name" defaultValue={lead.full_name} required error={errors.full_name} />
          </DField>
          <DField label="Email" name="email" error={errors.email}>
            <DInput name="email" type="email" defaultValue={lead.email} required error={errors.email} />
          </DField>
          <DField label="Company" name="company">
            <DInput name="company" defaultValue={lead.company ?? ""} />
          </DField>
          <DField label="Phone" name="phone">
            <DInput name="phone" defaultValue={lead.phone ?? ""} />
          </DField>
          <DField label="Country" name="country">
            <DInput name="country" defaultValue={lead.country ?? ""} />
          </DField>
          <DField label="Industry" name="industry">
            <DSelect name="industry" defaultValue={lead.industry ?? ""} placeholder="—" options={industryIndex.map((i) => ({ value: i.slug, label: i.name }))} />
          </DField>
          <DField label="Website" name="website_url">
            <DInput name="website_url" defaultValue={lead.website_url ?? ""} />
          </DField>
          <DField label="Source" name="source">
            <DSelect name="source" defaultValue={lead.source} options={leadSources} />
          </DField>
          <DField label="Estimated value" name="estimated_value" error={errors.estimated_value}>
            <DInput name="estimated_value" defaultValue={lead.estimated_value ?? ""} inputMode="decimal" error={errors.estimated_value} />
          </DField>
          <DField label="Currency" name="currency" error={errors.currency}>
            <DInput name="currency" defaultValue={lead.currency} maxLength={3} error={errors.currency} />
          </DField>
          {lead.status === "lost" && (
            <DField label="Lost reason" name="lost_reason" className="sm:col-span-2">
              <DInput name="lost_reason" defaultValue={lead.lost_reason ?? ""} />
            </DField>
          )}
        </div>
      )}
    </ActionDialog>
  );
}

export function NoteComposer({ leadId }: { leadId: string }) {
  const [state, action, pending] = useActionState(addNoteAction, initialActionResult);
  const formRef = useRef<HTMLFormElement>(null);
  const last = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (state.ok && state.nonce !== last.current) {
      last.current = state.nonce;
      formRef.current?.reset();
      toast.success("Logged");
    }
  }, [state]);
  return (
    <form ref={formRef} action={action} className="grid gap-3 border-b border-border p-5">
      <input type="hidden" name="leadId" value={leadId} />
      <div className="flex flex-wrap gap-2">
        <DSelect name="kind" defaultValue="note" options={noteKinds} aria-label="Type" className="h-9 w-auto rounded-lg border border-input bg-background px-2.5 text-[0.85rem]" />
        <DInput name="call_outcome" placeholder="Outcome (for calls)" aria-label="Outcome" className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-[0.85rem]" />
      </div>
      <DTextarea name="body" placeholder="What was discussed? Next steps?" aria-label="Note" required error={state.fieldErrors?.body} />
      {!state.ok && state.error && <p role="alert" className="text-[0.8rem] text-destructive">{state.fieldErrors?.body ?? state.error}</p>}
      <div>
        <Button type="submit" size="md" disabled={pending}>
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />} Log entry
        </Button>
      </div>
    </form>
  );
}

export function NewFollowUpDialog({ leadId, team, defaultAssignee }: { leadId?: string; team: { value: string; label: string }[]; defaultAssignee: string }) {
  return (
    <ActionDialog
      title="Schedule a follow-up"
      action={createFollowUpAction}
      successMessage="Follow-up scheduled"
      trigger={
        <Button variant="outline" size="md">
          <CalendarPlus className="size-4" aria-hidden="true" /> Follow-up
        </Button>
      }
    >
      {(errors) => (
        <div className="grid gap-4">
          {leadId && <input type="hidden" name="lead_id" value={leadId} />}
          <DField label="Next action" name="next_action" error={errors.next_action}>
            <DInput name="next_action" required placeholder="e.g. Send revised estimate" error={errors.next_action} />
          </DField>
          <DField label="Due" name="due_at" error={errors.due_at}>
            <DInput name="due_at" type="datetime-local" required error={errors.due_at} />
          </DField>
          <DField label="Assigned to" name="assigned_to">
            <DSelect name="assigned_to" defaultValue={defaultAssignee} options={team} />
          </DField>
          <DField label="Notes" name="notes">
            <DTextarea name="notes" />
          </DField>
        </div>
      )}
    </ActionDialog>
  );
}

export function CompleteFollowUpButton({ id }: { id: string }) {
  return (
    <InlineAction action={setFollowUpStatusAction} successMessage="Marked complete">
      {(pending) => (
        <>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="status" value="completed" />
          <Button type="submit" size="sm" variant="outline" disabled={pending} aria-label="Mark follow-up complete">
            <Check className="size-3.5" aria-hidden="true" /> Done
          </Button>
        </>
      )}
    </InlineAction>
  );
}
