export interface TeamOption {
  value: string;
  label: string;
}

export function nameOf(team: TeamOption[], id: string | null | undefined): string {
  if (!id) return "Unassigned";
  return team.find((t) => t.value === id)?.label ?? "Team member";
}
