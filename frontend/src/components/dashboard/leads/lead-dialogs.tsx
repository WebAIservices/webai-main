"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Plus, Upload } from "lucide-react";
import { toast } from "sonner";
import { ActionDialog } from "@/components/dashboard/action-dialog";
import { DField, DInput, DSelect } from "@/components/dashboard/fields";
import { FormAlert } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { industryIndex } from "@agency/shared/content/taxonomy";
import { initialActionResult } from "@agency/shared/features/crm/action-result";
import { createLeadAction, importLeadsAction } from "@/features/leads/actions";
import { leadSources, leadStatuses } from "@agency/shared/features/leads/constants";

export interface TeamOption {
  value: string;
  label: string;
}

export function NewLeadDialog({ team, canAssign }: { team: TeamOption[]; canAssign: boolean }) {
  return (
    <ActionDialog
      title="Add a lead"
      description="Manually add a prospect from research, a referral or outreach."
      action={createLeadAction}
      submitLabel="Add lead"
      successMessage="Lead added"
      trigger={
        <Button size="md">
          <Plus className="size-4" aria-hidden="true" /> Add lead
        </Button>
      }
    >
      {(errors) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <DField label="Full name" name="full_name" error={errors.full_name}>
            <DInput name="full_name" required autoComplete="off" error={errors.full_name} />
          </DField>
          <DField label="Email" name="email" error={errors.email}>
            <DInput name="email" type="email" required error={errors.email} />
          </DField>
          <DField label="Company" name="company" error={errors.company}>
            <DInput name="company" error={errors.company} />
          </DField>
          <DField label="Phone" name="phone" error={errors.phone}>
            <DInput name="phone" type="tel" error={errors.phone} />
          </DField>
          <DField label="Country" name="country" error={errors.country}>
            <DInput name="country" error={errors.country} />
          </DField>
          <DField label="Industry" name="industry" error={errors.industry}>
            <DSelect name="industry" placeholder="—" options={industryIndex.map((i) => ({ value: i.slug, label: i.name }))} error={errors.industry} />
          </DField>
          <DField label="Source" name="source" error={errors.source}>
            <DSelect name="source" defaultValue="other" options={leadSources} error={errors.source} />
          </DField>
          <DField label="Status" name="status" error={errors.status}>
            <DSelect name="status" defaultValue="new" options={leadStatuses} error={errors.status} />
          </DField>
          <DField label="Estimated value" name="estimated_value" error={errors.estimated_value}>
            <DInput name="estimated_value" inputMode="decimal" placeholder="e.g. 15000" error={errors.estimated_value} />
          </DField>
          <DField label="Currency" name="currency" error={errors.currency}>
            <DInput name="currency" defaultValue="USD" maxLength={3} error={errors.currency} />
          </DField>
          {canAssign && (
            <DField label="Assign to" name="assigned_to" error={errors.assigned_to} className="sm:col-span-2">
              <DSelect name="assigned_to" placeholder="Unassigned" options={team} error={errors.assigned_to} />
            </DField>
          )}
        </div>
      )}
    </ActionDialog>
  );
}

export function ImportLeadsDialog() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(importLeadsAction, initialActionResult as typeof initialActionResult & { summary?: string });
  const last = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (state.ok && state.nonce !== last.current) {
      last.current = state.nonce;
      toast.success(state.summary ?? "Import complete");
      setOpen(false);
    }
  }, [state]);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="md" variant="outline">
          <Upload className="size-4" aria-hidden="true" /> Import CSV
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Import leads from CSV</DialogTitle>
          <DialogDescription>
            Columns: <code className="font-mono text-[0.8rem]">name, email</code> (required) and optionally company, phone, country, industry,
            website, source, status, value, currency. Max 1,000 rows / 2 MB. Duplicate emails are skipped.
          </DialogDescription>
        </DialogHeader>
        <form action={action} className="grid gap-4">
          <input
            type="file"
            name="file"
            accept=".csv,text/csv"
            required
            aria-label="CSV file"
            className="block w-full text-[0.875rem] file:mr-3 file:rounded-md file:border file:border-border file:bg-muted file:px-3 file:py-1.5"
          />
          {!state.ok && state.error && <FormAlert>{state.error}</FormAlert>}
          <DialogFooter>
            <Button type="submit" size="md" disabled={pending}>
              {pending ? "Importing…" : "Import"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
