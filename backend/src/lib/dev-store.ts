import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { features } from "@agency/shared/config/features";

/**
 * DEVELOPMENT-ONLY local persistence used when Supabase is not configured.
 * Records are written to `.data/<collection>.json` (git-ignored) so forms can
 * be exercised end to end on a laptop. It refuses to run in production.
 */

const dir = process.env.DEV_STORE_DIR ?? path.join(process.cwd(), ".data");

function assertDev() {
  if (!features.devFallbacks) throw new Error("The local development store cannot be used in production.");
}

export async function readDevRecords<T = Record<string, unknown>>(collection: string): Promise<T[]> {
  assertDev();
  try {
    return JSON.parse(await readFile(path.join(dir, `${collection}.json`), "utf8")) as T[];
  } catch {
    return [];
  }
}

export async function writeDevRecords<T>(collection: string, records: T[]): Promise<void> {
  assertDev();
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, `${collection}.json`), JSON.stringify(records, null, 2));
}

export async function appendDevRecord<T extends Record<string, unknown>>(collection: string, record: T): Promise<T & { id: string; created_at: string }> {
  const records = await readDevRecords<T & { id: string; created_at: string }>(collection);
  const saved = { id: randomUUID(), created_at: new Date().toISOString(), ...record };
  records.unshift(saved);
  await writeDevRecords(collection, records.slice(0, 500));
  return saved;
}
