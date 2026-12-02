/**
 * Loads the Supabase migrations into PGlite (real Postgres compiled to WASM)
 * on top of a minimal Supabase-compatible stub: the `auth` schema, the
 * `auth.uid()` / `auth.jwt()` helpers and the anon / authenticated /
 * service_role roles. Lets us test RLS without Docker or a Supabase project.
 *
 * Limitations: GoTrue, PostgREST and Storage are not emulated. Queries run as
 * the Postgres role PostgREST would switch to, with the same JWT settings.
 */
import { PGlite, type Transaction } from "@electric-sql/pglite";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const SUPABASE_STUB = /* sql */ `
  create role anon nologin noinherit;
  create role authenticated nologin noinherit;
  create role service_role nologin noinherit bypassrls;

  create schema auth;
  create table auth.users (
    id uuid primary key default gen_random_uuid(),
    email text,
    raw_user_meta_data jsonb not null default '{}'::jsonb,
    raw_app_meta_data jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now()
  );

  create or replace function auth.jwt() returns jsonb language sql stable as $$
    select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb
  $$;

  create or replace function auth.uid() returns uuid language sql stable as $$
    select coalesce(
      nullif(current_setting('request.jwt.claim.sub', true), ''),
      auth.jwt() ->> 'sub'
    )::uuid
  $$;

  grant usage on schema auth to anon, authenticated, service_role;
  grant execute on all functions in schema auth to anon, authenticated, service_role;
  grant usage on schema public to anon, authenticated, service_role;
  -- Mirror Supabase's default grants so the migrations' revokes are meaningful.
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
  alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
`;

export const MIGRATIONS_DIR = path.resolve(__dirname, "../../../supabase/migrations");

export async function createTestDatabase(): Promise<PGlite> {
  const db = new PGlite({ extensions: {} });
  await db.exec(SUPABASE_STUB);
  const files = readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    const sql = readFileSync(path.join(MIGRATIONS_DIR, file), "utf8");
    try {
      await db.exec(sql);
    } catch (error) {
      throw new Error(`Migration ${file} failed: ${(error as Error).message}`);
    }
  }
  return db;
}

export type DbRole = "anon" | "authenticated" | "service_role";

/** Run `fn` inside a transaction as `role`, with `userId` as the JWT subject. */
export async function asRole<T>(
  db: PGlite,
  role: DbRole,
  userId: string | null,
  fn: (tx: Transaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    const claims = JSON.stringify(userId ? { sub: userId, role } : { role });
    await tx.query("select set_config('request.jwt.claims', $1, true)", [claims]);
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [userId ?? ""]);
    await tx.exec(`set local role ${role}`);
    return fn(tx);
  });
}

export const asUser = <T>(db: PGlite, userId: string, fn: (tx: Transaction) => Promise<T>) =>
  asRole(db, "authenticated", userId, fn);

export const asAnon = <T>(db: PGlite, fn: (tx: Transaction) => Promise<T>) => asRole(db, "anon", null, fn);

export const asService = <T>(db: PGlite, fn: (tx: Transaction) => Promise<T>) =>
  asRole(db, "service_role", null, fn);

/** Creates an auth user (as the superuser, like GoTrue would) and returns its id. */
export async function createAuthUser(db: PGlite, email: string, fullName?: string): Promise<string> {
  const res = await db.query<{ id: string }>(
    "insert into auth.users (email, raw_user_meta_data) values ($1, $2) returning id",
    [email, JSON.stringify(fullName ? { full_name: fullName } : {})],
  );
  return res.rows[0]!.id;
}

/** Invites (as superuser) then creates the auth user, mimicking the admin invite flow. */
export async function createTeamMember(
  db: PGlite,
  email: string,
  role: "admin" | "sales" | "operations",
): Promise<string> {
  await db.query("insert into public.team_invitations (email, role) values ($1, $2)", [email, role]);
  return createAuthUser(db, email);
}
