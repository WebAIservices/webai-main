import type { Crm } from "@/features/crm/context";

export async function getTeam(crm: Crm) {
  const profiles = await crm.db.profiles.list({ where: { is_active: true }, order: { column: "full_name", ascending: true } });
  return profiles;
}

export async function getTeamOptions(crm: Crm) {
  return (await getTeam(crm)).map((p) => ({ value: p.id, label: p.full_name ?? p.email }));
}

export { nameOf } from "@agency/shared/features/crm/team-names";
