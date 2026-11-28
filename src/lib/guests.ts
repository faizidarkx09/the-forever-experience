/**
 * Demo invitation codes — the fixed set shared with the admin lane.
 *
 * SERVER ONLY: this module reads the invitations file the admin maintains
 * (data/invitations.json, seeded with the 3 demo codes below), so codes the
 * admin adds work for RSVP immediately. When the file does not exist yet it
 * falls back to the hardcoded demos. Never expose the full guest list to
 * the browser — the client only ever learns one guest's name + party size,
 * via GET ?code=.
 *
 * Known gap: when Supabase IS configured, invitations live in the database
 * and this file-based check does not see them — the RSVP route/validator
 * must query the invitations table then. (Local path is the running
 * configuration today; Supabase has no project yet.)
 */
import fs from "node:fs";
import path from "node:path";

export interface DemoGuest {
  code: string;
  name: string;
  partySize: number;
}

export const DEMO_GUESTS: Record<string, DemoGuest> = {
  "ME-2026-001": { code: "ME-2026-001", name: "Alex Morgan", partySize: 2 },
  "ME-2026-002": { code: "ME-2026-002", name: "Jordan Lee", partySize: 1 },
  "ME-2026-003": { code: "ME-2026-003", name: "The Patel Family", partySize: 4 },
};

const INVITATIONS_FILE = path.join(process.cwd(), "data", "invitations.json");

/** Invitations from the admin-maintained file, or null when it is absent/empty. */
function readInvitationFile(): DemoGuest[] | null {
  try {
    if (!fs.existsSync(INVITATIONS_FILE)) return null;
    const rows: unknown = JSON.parse(fs.readFileSync(INVITATIONS_FILE, "utf8"));
    if (!Array.isArray(rows) || rows.length === 0) return null;
    const guests = rows
      .filter(
        (r): r is { code: string; name: string; partySize: number; status?: string } =>
          typeof r === "object" &&
          r !== null &&
          typeof (r as { code?: unknown }).code === "string" &&
          typeof (r as { name?: unknown }).name === "string" &&
          typeof (r as { partySize?: unknown }).partySize === "number",
      )
      .filter((r) => r.status !== "revoked")
      .map((r) => ({
        code: r.code.trim().toUpperCase(),
        name: r.name,
        partySize: r.partySize,
      }));
    return guests.length > 0 ? guests : null;
  } catch {
    return null;
  }
}

/** Normalise a code the way a guest might type it (case/whitespace tolerant). */
export function normalizeCode(raw: string): string {
  return raw.trim().toUpperCase();
}

/** Returns the invited guest for a code, or null when the code is unknown. */
export function verifyInvitationCode(raw: string): DemoGuest | null {
  const code = normalizeCode(raw);
  const fromFile = readInvitationFile();
  if (fromFile) return fromFile.find((g) => g.code === code) ?? null;
  return DEMO_GUESTS[code] ?? null;
}
