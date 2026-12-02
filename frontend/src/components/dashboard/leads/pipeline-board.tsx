"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";
import { updateLeadAction } from "@/features/leads/actions";
import { initialActionResult } from "@agency/shared/features/crm/action-result";
import { leadStatuses } from "@agency/shared/features/leads/constants";
import { formatMoney } from "@agency/shared/lib/format";
import type { LeadRow, LeadStatus } from "@agency/shared/types/database";
import { cn } from "@/lib/utils";

type BoardLead = Pick<LeadRow, "id" | "full_name" | "company" | "status" | "estimated_value" | "currency" | "country">;

/**
 * Kanban pipeline. Cards can be dragged between columns; every card also has
 * a status select, so the board is fully usable with a keyboard or screen reader.
 */
export function PipelineBoard({ leads, canEdit }: { leads: BoardLead[]; canEdit: boolean }) {
  const [optimistic, moveLead] = useOptimistic(leads, (state, change: { id: string; status: LeadStatus }) =>
    state.map((l) => (l.id === change.id ? { ...l, status: change.status } : l)),
  );
  const [, startTransition] = useTransition();
  const [dragOver, setDragOver] = useState<LeadStatus | null>(null);

  function move(id: string, status: LeadStatus) {
    const lead = optimistic.find((l) => l.id === id);
    if (!lead || lead.status === status) return;
    startTransition(async () => {
      moveLead({ id, status });
      const fd = new FormData();
      fd.set("id", id);
      fd.set("status", status);
      const result = await updateLeadAction(initialActionResult, fd);
      if (!result.ok) toast.error(result.error ?? "Could not move the lead.");
      else toast.success(`Moved to ${leadStatuses.find((s) => s.value === status)?.label}`);
    });
  }

  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
      <div className="flex min-w-max gap-3">
        {leadStatuses.map((column) => {
          const items = optimistic.filter((l) => l.status === column.value);
          const total = items.reduce((s, l) => s + (Number(l.estimated_value) || 0), 0);
          return (
            <section
              key={column.value}
              aria-label={`${column.label}: ${items.length} leads`}
              onDragOver={(e) => {
                if (!canEdit) return;
                e.preventDefault();
                setDragOver(column.value);
              }}
              onDragLeave={() => setDragOver((c) => (c === column.value ? null : c))}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(null);
                const id = e.dataTransfer.getData("text/lead-id");
                if (id) move(id, column.value);
              }}
              className={cn(
                "flex w-64 shrink-0 flex-col rounded-xl border bg-muted/50 transition-colors",
                dragOver === column.value ? "border-brand bg-brand-soft" : "border-border",
              )}
            >
              <header className="flex items-center justify-between gap-2 px-3 py-2.5">
                <h3 className="text-[0.8rem] font-medium">{column.label}</h3>
                <span className="font-mono text-[0.7rem] text-muted-foreground">
                  {items.length}
                  {total > 0 && ` · ${formatMoney(total)}`}
                </span>
              </header>
              <ul className="flex min-h-24 flex-1 flex-col gap-2 px-2 pb-2">
                {items.map((lead) => (
                  <li
                    key={lead.id}
                    draggable={canEdit}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/lead-id", lead.id);
                      e.dataTransfer.effectAllowed = "move";
                    }}
                    className={cn("rounded-lg border border-border bg-background p-3 shadow-[0_1px_2px_rgb(0_0_0/0.04)]", canEdit && "cursor-grab active:cursor-grabbing")}
                  >
                    <Link href={`/dashboard/leads/${lead.id}`} className="block text-[0.875rem] font-medium hover:text-brand">
                      {lead.full_name}
                    </Link>
                    <p className="mt-0.5 truncate text-[0.78rem] text-muted-foreground">{lead.company ?? lead.country ?? "—"}</p>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      <span className="font-mono text-[0.72rem]">{formatMoney(lead.estimated_value, lead.currency)}</span>
                      {canEdit && (
                        <select
                          aria-label={`Move ${lead.full_name}`}
                          value={lead.status}
                          onChange={(e) => move(lead.id, e.target.value as LeadStatus)}
                          className="h-7 max-w-28 rounded-md border border-input bg-background px-1.5 text-[0.72rem]"
                        >
                          {leadStatuses.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
