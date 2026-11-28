/**
 * Local JSON RSVP store — used when Supabase is not configured.
 *
 * Shape is FIXED (shared with the admin lane): an array of
 * { ...RsvpPayload, submittedAt: string, updateToken: string } stored at
 * data/rsvp.json (gitignored). Writes are atomic (temp file + rename) and
 * every write is confirmed by a read-back before the caller is told it
 * succeeded. Same invitation code = update, never a second row.
 */
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { RsvpPayload } from "@/types";

export interface StoredRsvp extends RsvpPayload {
  submittedAt: string;
  updateToken: string;
}

export const RSVP_STORE_PATH = path.join(process.cwd(), "data", "rsvp.json");

export async function readStore(): Promise<StoredRsvp[]> {
  try {
    const raw = await fs.readFile(RSVP_STORE_PATH, "utf8");
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? (data as StoredRsvp[]) : [];
  } catch {
    return [];
  }
}

async function writeStore(rows: StoredRsvp[]): Promise<void> {
  await fs.mkdir(path.dirname(RSVP_STORE_PATH), { recursive: true });
  const tmp = `${RSVP_STORE_PATH}.tmp-${process.pid}-${Date.now()}`;
  await fs.writeFile(tmp, `${JSON.stringify(rows, null, 2)}\n`, "utf8");
  await fs.rename(tmp, RSVP_STORE_PATH);
}

export async function findByCode(code: string): Promise<StoredRsvp | undefined> {
  const rows = await readStore();
  return rows.find((r) => r.code === code);
}

export async function findByToken(token: string): Promise<StoredRsvp | undefined> {
  const rows = await readStore();
  return rows.find((r) => r.updateToken === token);
}

/**
 * Insert a new response, or update the existing one for the same code
 * (keeping its updateToken). Throws when the write cannot be confirmed —
 * callers must never report success in that case.
 */
export async function upsertRsvp(payload: RsvpPayload): Promise<StoredRsvp> {
  const rows = await readStore();
  const now = new Date().toISOString();
  const existing = rows.find((r) => r.code === payload.code);

  if (existing) {
    const updated: StoredRsvp = {
      ...payload,
      submittedAt: now,
      updateToken: existing.updateToken,
    };
    await writeStore(rows.map((r) => (r.code === payload.code ? updated : r)));
    const check = await readStore();
    const found = check.find(
      (r) => r.code === payload.code && r.submittedAt === now,
    );
    if (!found) throw new Error("Local RSVP store write could not be confirmed.");
    return updated;
  }

  const created: StoredRsvp = { ...payload, submittedAt: now, updateToken: randomUUID() };
  await writeStore([...rows, created]);
  const check = await readStore();
  const found = check.find(
    (r) => r.code === payload.code && r.updateToken === created.updateToken,
  );
  if (!found) throw new Error("Local RSVP store write could not be confirmed.");
  return created;
}
