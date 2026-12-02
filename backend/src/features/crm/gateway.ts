import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { readDevRecords, writeDevRecords } from "@/lib/dev-store";
import { demoSeed } from "@/features/crm/demo-seed";

export type Filter = Record<string, string | number | boolean | null | undefined>;

export interface ListOptions {
  /** Equality filters; undefined values are ignored. */
  where?: Filter;
  /** Rows whose column value is in the list. */
  whereIn?: { column: string; values: string[] };
  /** Case-insensitive substring search across columns. */
  search?: { columns: string[]; term: string };
  /** Range filters on a column (ISO dates or numbers). */
  range?: { column: string; gte?: string; lt?: string };
  order?: { column: string; ascending?: boolean };
  limit?: number;
}

export interface TableGateway<Row extends { id: string | number }> {
  list(options?: ListOptions): Promise<Row[]>;
  get(id: string): Promise<Row | null>;
  insert(values: Partial<Row>): Promise<Row>;
  insertMany(values: Partial<Row>[]): Promise<number>;
  update(id: string, patch: Partial<Row>): Promise<Row>;
  remove(id: string): Promise<void>;
}

import { DataAccessError } from "@agency/shared/lib/errors";

export { DataAccessError };

const sanitizeTerm = (term: string) => term.replace(/[%,()*\\]/g, " ").trim().slice(0, 80);

/* ------------------------------------------------------------------ */
/* Supabase: every call runs as the signed-in user, so RLS applies.    */
/* ------------------------------------------------------------------ */

export function supabaseGateway<Row extends { id: string | number }>(client: SupabaseClient, table: string): TableGateway<Row> {
  return {
    async list(options = {}) {
      let query = client.from(table).select("*");
      for (const [column, value] of Object.entries(options.where ?? {})) {
        if (value === undefined) continue;
        query = value === null ? query.is(column, null) : query.eq(column, value);
      }
      if (options.whereIn) query = query.in(options.whereIn.column, options.whereIn.values);
      if (options.search?.term) {
        const term = sanitizeTerm(options.search.term);
        if (term) query = query.or(options.search.columns.map((c) => `${c}.ilike.%${term}%`).join(","));
      }
      if (options.range?.gte) query = query.gte(options.range.column, options.range.gte);
      if (options.range?.lt) query = query.lt(options.range.column, options.range.lt);
      if (options.order) query = query.order(options.order.column, { ascending: options.order.ascending ?? false, nullsFirst: false });
      query = query.limit(options.limit ?? 500);
      const { data, error } = await query;
      if (error) throw new DataAccessError(error.message);
      return (data ?? []) as Row[];
    },
    async get(id) {
      const { data, error } = await client.from(table).select("*").eq("id", id).maybeSingle();
      if (error) throw new DataAccessError(error.message);
      return (data as Row | null) ?? null;
    },
    async insert(values) {
      const { data, error } = await client.from(table).insert(values as never).select("*").single();
      if (error) throw new DataAccessError(error.message);
      return data as Row;
    },
    async insertMany(values) {
      if (values.length === 0) return 0;
      const { error, count } = await client.from(table).insert(values as never, { count: "exact" });
      if (error) throw new DataAccessError(error.message);
      return count ?? values.length;
    },
    async update(id, patch) {
      const { data, error } = await client.from(table).update(patch as never).eq("id", id).select("*").single();
      if (error) throw new DataAccessError(error.message);
      return data as Row;
    },
    async remove(id) {
      const { error } = await client.from(table).delete().eq("id", id);
      if (error) throw new DataAccessError(error.message);
    },
  };
}

/* ------------------------------------------------------------------ */
/* Demo (development only): JSON files in .data/crm, seeded once.     */
/* ------------------------------------------------------------------ */

/** Tables the public forms also write to in development share one file. */
const sharedDevTables = new Set(["enquiries", "newsletter_subscribers", "job_applications"]);
const demoKey = (table: string) => (sharedDevTables.has(table) ? table : `crm-${table}`);

async function loadDemo<Row>(table: string): Promise<Row[]> {
  const key = demoKey(table);
  const rows = await readDevRecords<Row>(key);
  if (rows.length > 0 || sharedDevTables.has(table)) return rows;
  const seeded = (demoSeed()[table] ?? []) as Row[];
  if (seeded.length > 0) await writeDevRecords(key, seeded);
  return seeded;
}

function matches(row: Record<string, unknown>, options: ListOptions): boolean {
  for (const [column, value] of Object.entries(options.where ?? {})) {
    if (value === undefined) continue;
    if ((row[column] ?? null) !== value) return false;
  }
  if (options.whereIn && !options.whereIn.values.includes(String(row[options.whereIn.column]))) return false;
  if (options.search?.term) {
    const term = options.search.term.toLowerCase();
    if (!options.search.columns.some((c) => String(row[c] ?? "").toLowerCase().includes(term))) return false;
  }
  if (options.range) {
    const v = row[options.range.column];
    if (v === null || v === undefined) return false;
    if (options.range.gte && String(v) < options.range.gte) return false;
    if (options.range.lt && String(v) >= options.range.lt) return false;
  }
  return true;
}

export function demoGateway<Row extends { id: string | number }>(table: string): TableGateway<Row> {
  const key = demoKey(table);
  return {
    async list(options = {}) {
      let rows = (await loadDemo<Row>(table)).filter((r) => matches(r as Record<string, unknown>, options));
      if (options.order) {
        const { column, ascending = false } = options.order;
        rows = [...rows].sort((a, b) => {
          const av = (a as Record<string, unknown>)[column];
          const bv = (b as Record<string, unknown>)[column];
          if (av === bv) return 0;
          if (av === null || av === undefined) return 1;
          if (bv === null || bv === undefined) return -1;
          return (String(av) < String(bv) ? -1 : 1) * (ascending ? 1 : -1);
        });
      }
      return rows.slice(0, options.limit ?? 500);
    },
    async get(id) {
      return (await loadDemo<Row>(table)).find((r) => String(r.id) === id) ?? null;
    },
    async insert(values) {
      const rows = await loadDemo<Row>(table);
      const now = new Date().toISOString();
      const row = { id: randomUUID(), created_at: now, updated_at: now, ...values } as unknown as Row;
      await writeDevRecords(key, [row, ...rows]);
      return row;
    },
    async insertMany(values) {
      const rows = await loadDemo<Row>(table);
      const now = new Date().toISOString();
      const created = values.map((v) => ({ id: randomUUID(), created_at: now, updated_at: now, ...v }) as unknown as Row);
      await writeDevRecords(key, [...created, ...rows]);
      return created.length;
    },
    async update(id, patch) {
      const rows = await loadDemo<Row>(table);
      let updated: Row | null = null;
      const next = rows.map((r) => {
        if (String(r.id) !== id) return r;
        updated = { ...r, ...patch, updated_at: new Date().toISOString() };
        return updated;
      });
      if (!updated) throw new DataAccessError("Record not found");
      await writeDevRecords(key, next);
      return updated;
    },
    async remove(id) {
      const rows = await loadDemo<Row>(table);
      await writeDevRecords(
        key,
        rows.filter((r) => String(r.id) !== id),
      );
    },
  };
}
