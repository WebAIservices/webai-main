"use client";

import { Check, Pencil, Plus, X } from "lucide-react";
import { ActionDialog, AutoSubmitSelect, InlineAction } from "@/components/dashboard/action-dialog";
import { DField, DInput, DSelect, DTextarea } from "@/components/dashboard/fields";
import { Button } from "@/components/ui/button";
import { industryIndex } from "@agency/shared/content/taxonomy";
import { createClientAction, updateClientAction } from "@/features/clients/actions";
import { createPaymentAction, setPaymentStatusAction } from "@/features/payments/actions";
import { addMemberAction, addMilestoneAction, createProjectAction, removeMemberAction, toggleMilestoneAction, updateProjectAction } from "@/features/projects/actions";
import { paymentStatuses, paymentTypes, projectStatuses, taskPriorities, taskStatuses } from "@agency/shared/features/projects/constants";
import { createTaskAction, setTaskStatusAction } from "@/features/tasks/actions";
import type { ClientRow, ProjectRow } from "@agency/shared/types/database";

type Option = { value: string; label: string };
const industries = industryIndex.map((i) => ({ value: i.slug, label: i.name }));

/* ------------------------------- Clients ------------------------------- */

export function ClientDialog({ client }: { client?: ClientRow }) {
  return (
    <ActionDialog
      title={client ? "Edit client" : "Add a client"}
      action={client ? updateClientAction : createClientAction}
      successMessage={client ? "Client updated" : "Client added"}
      trigger={
        <Button size="md" variant={client ? "outline" : "default"}>
          {client ? <Pencil className="size-3.5" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
          {client ? "Edit" : "Add client"}
        </Button>
      }
    >
      {(e) => (
        <div className="grid gap-4 sm:grid-cols-2">
          {client && <input type="hidden" name="id" value={client.id} />}
          <DField label="Contact name" name="name" error={e.name}>
            <DInput name="name" required defaultValue={client?.name} error={e.name} />
          </DField>
          <DField label="Company" name="company">
            <DInput name="company" defaultValue={client?.company ?? ""} />
          </DField>
          <DField label="Email" name="email" error={e.email}>
            <DInput name="email" type="email" defaultValue={client?.email ?? ""} error={e.email} />
          </DField>
          <DField label="Phone" name="phone">
            <DInput name="phone" defaultValue={client?.phone ?? ""} />
          </DField>
          <DField label="Country" name="country">
            <DInput name="country" defaultValue={client?.country ?? ""} />
          </DField>
          <DField label="Industry" name="industry">
            <DSelect name="industry" placeholder="—" defaultValue={client?.industry ?? ""} options={industries} />
          </DField>
          <DField label="Website" name="website_url" className="sm:col-span-2">
            <DInput name="website_url" defaultValue={client?.website_url ?? ""} />
          </DField>
          <DField label="Notes" name="notes" className="sm:col-span-2">
            <DTextarea name="notes" defaultValue={client?.notes ?? ""} />
          </DField>
        </div>
      )}
    </ActionDialog>
  );
}

/* ------------------------------- Projects ------------------------------ */

export function ProjectDialog({ project, clients }: { project?: ProjectRow; clients: Option[] }) {
  return (
    <ActionDialog
      title={project ? "Edit project" : "New project"}
      action={project ? updateProjectAction : createProjectAction}
      successMessage={project ? "Project updated" : "Project created"}
      trigger={
        <Button size="md" variant={project ? "outline" : "default"}>
          {project ? <Pencil className="size-3.5" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
          {project ? "Edit" : "New project"}
        </Button>
      }
    >
      {(e) => (
        <div className="grid gap-4 sm:grid-cols-2">
          {project && <input type="hidden" name="id" value={project.id} />}
          <DField label="Name" name="name" error={e.name} className="sm:col-span-2">
            <DInput name="name" required defaultValue={project?.name} error={e.name} />
          </DField>
          <DField label="Client" name="client_id">
            <DSelect name="client_id" placeholder="No client" defaultValue={project?.client_id ?? ""} options={clients} />
          </DField>
          <DField label="Status" name="status">
            <DSelect name="status" defaultValue={project?.status ?? "planning"} options={projectStatuses} />
          </DField>
          <DField label="Start date" name="start_date" error={e.start_date}>
            <DInput name="start_date" type="date" defaultValue={project?.start_date ?? ""} />
          </DField>
          <DField label="Deadline" name="deadline" error={e.deadline}>
            <DInput name="deadline" type="date" defaultValue={project?.deadline ?? ""} />
          </DField>
          <DField label="Budget" name="budget" error={e.budget}>
            <DInput name="budget" inputMode="decimal" defaultValue={project?.budget ?? ""} error={e.budget} />
          </DField>
          <DField label="Currency" name="currency" error={e.currency}>
            <DInput name="currency" maxLength={3} defaultValue={project?.currency ?? "USD"} error={e.currency} />
          </DField>
          <DField label="Deployment URL" name="deployment_url">
            <DInput name="deployment_url" defaultValue={project?.deployment_url ?? ""} />
          </DField>
          <DField label="Repository URL" name="repository_url">
            <DInput name="repository_url" defaultValue={project?.repository_url ?? ""} />
          </DField>
          <DField label="Description" name="description" className="sm:col-span-2">
            <DTextarea name="description" defaultValue={project?.description ?? ""} />
          </DField>
          <DField label="Internal notes" name="internal_notes" className="sm:col-span-2">
            <DTextarea name="internal_notes" defaultValue={project?.internal_notes ?? ""} />
          </DField>
        </div>
      )}
    </ActionDialog>
  );
}

export function MilestoneDialog({ projectId }: { projectId: string }) {
  return (
    <ActionDialog
      title="Add milestone"
      action={addMilestoneAction}
      successMessage="Milestone added"
      trigger={
        <Button size="sm" variant="outline">
          <Plus className="size-3.5" aria-hidden="true" /> Milestone
        </Button>
      }
    >
      {(e) => (
        <div className="grid gap-4">
          <input type="hidden" name="project_id" value={projectId} />
          <DField label="Title" name="title" error={e.title}>
            <DInput name="title" required error={e.title} />
          </DField>
          <DField label="Due date" name="due_date">
            <DInput name="due_date" type="date" />
          </DField>
          <DField label="Amount" name="amount" error={e.amount}>
            <DInput name="amount" inputMode="decimal" error={e.amount} />
          </DField>
        </div>
      )}
    </ActionDialog>
  );
}

export function MilestoneToggle({ id, projectId, done }: { id: string; projectId: string; done: boolean }) {
  return (
    <InlineAction action={toggleMilestoneAction} successMessage={done ? "Reopened" : "Milestone completed"}>
      {(pending) => (
        <>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="project_id" value={projectId} />
          <input type="hidden" name="done" value={done ? "0" : "1"} />
          <Button type="submit" size="sm" variant="outline" disabled={pending}>
            {done ? "Reopen" : <><Check className="size-3.5" aria-hidden="true" /> Complete</>}
          </Button>
        </>
      )}
    </InlineAction>
  );
}

export function AddMemberForm({ projectId, team }: { projectId: string; team: Option[] }) {
  return (
    <InlineAction action={addMemberAction} successMessage="Member added" className="flex flex-wrap gap-2 p-5">
      {(pending) => (
        <>
          <input type="hidden" name="project_id" value={projectId} />
          <DSelect name="profile_id" aria-label="Team member" options={team} className="h-9 w-auto rounded-lg border border-input bg-background px-2.5 text-[0.85rem]" />
          <DInput name="role_label" aria-label="Role" placeholder="Role (optional)" className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-[0.85rem]" />
          <Button type="submit" size="md" variant="outline" disabled={pending}>
            Add
          </Button>
        </>
      )}
    </InlineAction>
  );
}

export function RemoveMemberButton({ projectId, profileId, name }: { projectId: string; profileId: string; name: string }) {
  return (
    <InlineAction action={removeMemberAction} successMessage="Member removed">
      {(pending) => (
        <>
          <input type="hidden" name="project_id" value={projectId} />
          <input type="hidden" name="profile_id" value={profileId} />
          <Button type="submit" size="icon-sm" variant="ghost" disabled={pending} aria-label={`Remove ${name}`}>
            <X className="size-3.5" />
          </Button>
        </>
      )}
    </InlineAction>
  );
}

/* -------------------------------- Tasks -------------------------------- */

export function TaskDialog({ projects, team, projectId }: { projects: Option[]; team: Option[]; projectId?: string }) {
  return (
    <ActionDialog
      title="New task"
      action={createTaskAction}
      successMessage="Task created"
      trigger={
        <Button size={projectId ? "sm" : "md"} variant={projectId ? "outline" : "default"}>
          <Plus className="size-4" aria-hidden="true" /> {projectId ? "Task" : "New task"}
        </Button>
      }
    >
      {(e) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <DField label="Title" name="title" error={e.title} className="sm:col-span-2">
            <DInput name="title" required error={e.title} />
          </DField>
          <DField label="Project" name="project_id">
            <DSelect name="project_id" placeholder="No project" defaultValue={projectId ?? ""} options={projects} />
          </DField>
          <DField label="Assignee" name="assigned_to">
            <DSelect name="assigned_to" placeholder="Unassigned" options={team} />
          </DField>
          <DField label="Priority" name="priority">
            <DSelect name="priority" defaultValue="medium" options={taskPriorities} />
          </DField>
          <DField label="Due date" name="due_date">
            <DInput name="due_date" type="date" />
          </DField>
          <DField label="Description" name="description" className="sm:col-span-2">
            <DTextarea name="description" />
          </DField>
        </div>
      )}
    </ActionDialog>
  );
}

export function TaskStatusControl({ id, status, title }: { id: string; status: string; title: string }) {
  return (
    <InlineAction action={setTaskStatusAction} successMessage="Task updated">
      {() => (
        <>
          <input type="hidden" name="id" value={id} />
          <AutoSubmitSelect name="status" label={`Status of ${title}`} defaultValue={status} options={taskStatuses} />
        </>
      )}
    </InlineAction>
  );
}

/* ------------------------------- Payments ------------------------------ */

export function PaymentDialog({ projects, clients }: { projects: Option[]; clients: Option[] }) {
  return (
    <ActionDialog
      title="Record a payment"
      description="Payment records only — no money is processed here."
      action={createPaymentAction}
      successMessage="Payment recorded"
      trigger={
        <Button size="md">
          <Plus className="size-4" aria-hidden="true" /> Record payment
        </Button>
      }
    >
      {(e) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <DField label="Project" name="project_id">
            <DSelect name="project_id" placeholder="—" options={projects} />
          </DField>
          <DField label="Client" name="client_id">
            <DSelect name="client_id" placeholder="—" options={clients} />
          </DField>
          <DField label="Amount" name="amount" error={e.amount}>
            <DInput name="amount" required inputMode="decimal" error={e.amount} />
          </DField>
          <DField label="Currency" name="currency" error={e.currency}>
            <DInput name="currency" maxLength={3} defaultValue="USD" error={e.currency} />
          </DField>
          <DField label="Type" name="type">
            <DSelect name="type" defaultValue="milestone" options={paymentTypes} />
          </DField>
          <DField label="Status" name="status">
            <DSelect name="status" defaultValue="pending" options={paymentStatuses} />
          </DField>
          <DField label="Due date" name="due_date">
            <DInput name="due_date" type="date" />
          </DField>
          <DField label="Paid on" name="paid_at">
            <DInput name="paid_at" type="date" />
          </DField>
          <DField label="Invoice reference" name="invoice_reference" className="sm:col-span-2">
            <DInput name="invoice_reference" />
          </DField>
          <DField label="Notes" name="notes" className="sm:col-span-2">
            <DTextarea name="notes" />
          </DField>
        </div>
      )}
    </ActionDialog>
  );
}

export function PaymentStatusControl({ id, status }: { id: string; status: string }) {
  return (
    <InlineAction action={setPaymentStatusAction} successMessage="Payment updated">
      {() => (
        <>
          <input type="hidden" name="id" value={id} />
          <AutoSubmitSelect name="status" label="Payment status" defaultValue={status} options={paymentStatuses} />
        </>
      )}
    </InlineAction>
  );
}
