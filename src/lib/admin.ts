/**
 * Admin data access + session helpers — SERVER ONLY.
 *
 * NEVER import this file from a client component: it imports node:fs and
 * next/headers, and it can reach the Supabase service-role key (server
 * only — never exposed in browser code).
 *
 * STORES (same store the RSVP API uses — the parent wires the shared helper
 * at integration):
 *   - Supabase (`rsvp_responses` / `invitations` tables) when
 *     NEXT_PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set.
 *   - Local JSON store (`data/rsvp.json`, `data/invitations.json`) otherwise.
 *     `data/` is git-ignored; the demo invitations are seeded when the
 *     local store is empty.
 *
 * AUTH — demo-grade password gate, NOT production auth:
 *   - Password from env ADMIN_PASSWORD, checked server-side with a
 *     constant-time hash comparison.
 *   - Session cookie `fe_admin_session` (httpOnly, sameSite=lax, 1 day)
 *     holds an HMAC of the password — no server-side session store.
 *   - If ADMIN_PASSWORD is unset, the admin area is disabled entirely.
 *   - Allergy / accessibility details are only ever rendered behind this
 *     session (the dashboard page renders only after isAdminAuthed()).
 */
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { WEDDING } from "@/config/wedding";
import type { RsvpPayload } from "@/types";
import { getSupabaseAdmin } from "./supabase";

/* ------------------------------------------------------------------ types */

export interface RsvpRecord extends RsvpPayload {
  submittedAt: string;
  updateToken: string;
}

export type InvitationStatus = "sent" | "used" | "revoked";

export interface Invitation {
  code: string;
  name: string;
  partySize: number;
  email?: string;
  status: InvitationStatus;
  createdAt: string;
}

export interface GuestView {
  invitation: Invitation;
  rsvp: RsvpRecord | null;
}

export interface AdminStats {
  totalHouseholds: number;
  totalInvited: number;
  attendingGuests: number;
  attendingHouseholds: number;
  declinedHouseholds: number;
  awaitingHouseholds: number;
  mealCounts: { meal: string; count: number }[];
  dietary: { value: string; count: number }[];
  allergies: { value: string; count: number }[];
  accessibilityNotes: { code: string; name: string; note: string }[];
  eventAttendance: { id: string; name: string; count: number }[];
}

export interface AdminData {
  backend: "supabase" | "local";
  /** True when the demo invitations are shown from memory (Supabase has no rows yet — run the migration to persist them). */
  demoInvitationsInMemory: boolean;
  invitations: Invitation[];
  rsvps: RsvpRecord[];
  guests: GuestView[];
  stats: AdminStats;
  /** Set when the configured backend could not be read (e.g. migration not run). */
  error?: string;
}

/* ------------------------------------------------------- demo invitations */

export const DEMO_INVITATIONS: Invitation[] = [
  {
    code: "ME-2026-001",
    name: "Alex Morgan",
    partySize: 2,
    status: "sent",
    createdAt: "2026-11-28T00:00:00.000Z",
  },
  {
    code: "ME-2026-002",
    name: "Jordan Lee",
    partySize: 1,
    status: "sent",
    createdAt: "2026-11-28T00:00:00.000Z",
  },
  {
    code: "ME-2026-003",
    name: "The Patel Family",
    partySize: 4,
    status: "sent",
    createdAt: "2026-11-28T00:00:00.000Z",
  },
];

/* ------------------------------------------------------------ local store */

const DATA_DIR = path.join(process.cwd(), "data");
const RSVP_FILE = path.join(DATA_DIR, "rsvp.json");
const INVITATIONS_FILE = path.join(DATA_DIR, "invitations.json");

function readLocalJson<T>(file: string, fallback: T): T {
  try {
    if (!fs.existsSync(file)) return fallback;
    const raw = fs.readFileSync(file, "utf8");
    if (!raw.trim()) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson(file: string, value: unknown): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + "\n", "utf8");
}

/**
 * Atomic RSVP write (temp file + rename + read-back), mirroring
 * src/lib/rsvp-store.ts — the guest RSVP path and the admin correction path
 * share the same data/rsvp.json file, so neither may ever leave a torn
 * write behind.
 */
function writeLocalRsvpsAtomic(rows: RsvpRecord[]): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${RSVP_FILE}.tmp-${process.pid}-${Date.now()}`;
  fs.writeFileSync(tmp, JSON.stringify(rows, null, 2) + "\n", "utf8");
  fs.renameSync(tmp, RSVP_FILE);
}

function readLocalRsvps(): RsvpRecord[] {
  const rows = readLocalJson<unknown>(RSVP_FILE, []);
  return Array.isArray(rows) ? (rows as RsvpRecord[]) : [];
}

function readLocalInvitations(): Invitation[] {
  const rows = readLocalJson<unknown>(INVITATIONS_FILE, []);
  if (!Array.isArray(rows) || rows.length === 0) {
    // Seed the demo invited list the first time the store is empty.
    writeLocalJson(INVITATIONS_FILE, DEMO_INVITATIONS);
    return [...DEMO_INVITATIONS];
  }
  return rows as Invitation[];
}

/* ---------------------------------------------------------- supabase rows */

interface RsvpRow {
  code: string;
  name: string;
  email: string;
  attending: "yes" | "no";
  events: string[] | null;
  guests: number;
  plus_one_name?: string | null;
  meal?: string | null;
  dietary?: string | null;
  allergies?: string | null;
  accessibility?: string | null;
  song_request?: string | null;
  message?: string | null;
  submitted_at: string;
  update_token: string;
}

function rowToRecord(row: RsvpRow): RsvpRecord {
  return {
    code: row.code,
    name: row.name,
    email: row.email,
    attending: row.attending,
    events: Array.isArray(row.events) ? row.events : [],
    guests: row.guests,
    plusOneName: row.plus_one_name ?? undefined,
    meal: row.meal ?? undefined,
    dietary: row.dietary ?? undefined,
    allergies: row.allergies ?? undefined,
    accessibility: row.accessibility ?? undefined,
    songRequest: row.song_request ?? undefined,
    message: row.message ?? undefined,
    submittedAt: row.submitted_at,
    updateToken: row.update_token,
  };
}

function recordToRow(r: RsvpRecord): RsvpRow {
  return {
    code: r.code,
    name: r.name,
    email: r.email,
    attending: r.attending,
    events: r.events,
    guests: r.guests,
    plus_one_name: r.plusOneName ?? null,
    meal: r.meal ?? null,
    dietary: r.dietary ?? null,
    allergies: r.allergies ?? null,
    accessibility: r.accessibility ?? null,
    song_request: r.songRequest ?? null,
    message: r.message ?? null,
    submitted_at: r.submittedAt,
    update_token: r.updateToken,
  };
}

async function listSupabaseInvitations(): Promise<Invitation[]> {
  const admin = getSupabaseAdmin();
  if (!admin) return [];
  const { data, error } = await admin
    .from("invitations")
    .select("code, status, created_at, households(display_name, party_size, contact_email)")
    .order("code", { ascending: true });
  if (error || !data) throw new Error(`Supabase invitations query failed: ${error?.message ?? "unknown error"}`);
  return (data as unknown as {
    code: string;
    status: InvitationStatus;
    created_at: string;
    households: { display_name: string; party_size: number; contact_email?: string | null } | null;
  }[]).map((row) => ({
    code: row.code,
    name: row.households?.display_name ?? row.code,
    partySize: row.households?.party_size ?? 1,
    email: row.households?.contact_email ?? undefined,
    status: row.status,
    createdAt: row.created_at,
  }));
}

async function listSupabaseRsvps(): Promise<RsvpRecord[]> {
  const admin = getSupabaseAdmin();
  if (!admin) return [];
  const { data, error } = await admin
    .from("rsvp_responses")
    .select("*")
    .order("submitted_at", { ascending: false });
  if (error || !data) throw new Error(`Supabase RSVP query failed: ${error?.message ?? "unknown error"}`);
  return (data as RsvpRow[]).map(rowToRecord);
}

/* ------------------------------------------------------- public data API */

/** Invited households, newest code last. Seeds the demo list when empty. */
export async function listInvitations(): Promise<{ invitations: Invitation[]; backend: "supabase" | "local"; demoInMemory: boolean }> {
  const admin = getSupabaseAdmin();
  if (admin) {
    const rows = await listSupabaseInvitations();
    if (rows.length === 0) {
      // Migration not run / no rows yet: show the demo list from memory and
      // say so in the UI. The migration (supabase/migrations/0001_forever.sql)
      // is the proper seed path — do not silently write demo data to a real DB.
      return { invitations: [...DEMO_INVITATIONS], backend: "supabase", demoInMemory: true };
    }
    return { invitations: rows, backend: "supabase", demoInMemory: false };
  }
  return { invitations: readLocalInvitations(), backend: "local", demoInMemory: false };
}

export async function listRsvps(): Promise<RsvpRecord[]> {
  const admin = getSupabaseAdmin();
  if (admin) return listSupabaseRsvps();
  return readLocalRsvps();
}

export async function getRsvpByCode(code: string): Promise<RsvpRecord | null> {
  const rows = await listRsvps();
  return rows.find((r) => r.code === code) ?? null;
}

/** Add an invitation code. Throws on duplicate code. */
export async function addInvitation(input: {
  code: string;
  name: string;
  partySize: number;
  email?: string;
}): Promise<Invitation> {
  const code = input.code.trim().toUpperCase();
  const name = input.name.trim();
  const invitation: Invitation = {
    code,
    name,
    partySize: input.partySize,
    email: input.email?.trim() || undefined,
    status: "sent",
    createdAt: new Date().toISOString(),
  };
  const admin = getSupabaseAdmin();
  if (admin) {
    const existing = await listSupabaseInvitations();
    if (existing.some((i) => i.code === code)) throw new Error(`Code ${code} already exists.`);
    const { data: household, error: hErr } = await admin
      .from("households")
      .insert({ display_name: name, party_size: input.partySize, contact_email: invitation.email ?? null })
      .select("id")
      .single();
    if (hErr || !household) throw new Error(`Could not create household: ${hErr?.message ?? "unknown error"}`);
    const { error } = await admin
      .from("invitations")
      .insert({ code, household_id: (household as { id: string }).id, status: "sent" });
    if (error) throw new Error(`Could not create invitation: ${error.message}`);
    return invitation;
  }
  const rows = readLocalInvitations();
  if (rows.some((i) => i.code === code)) throw new Error(`Code ${code} already exists.`);
  rows.push(invitation);
  writeLocalJson(INVITATIONS_FILE, rows);
  return invitation;
}

/**
 * Create or replace the RSVP for a code (admin correction path).
 * Server-validated by the caller (see actions.ts); here we enforce that the
 * code belongs to an invited household and guests fit the party size.
 * Generates submittedAt/updateToken when the caller did not supply them.
 */
export async function upsertRsvp(input: RsvpPayload & { submittedAt?: string; updateToken?: string }): Promise<RsvpRecord> {
  const { invitations } = await listInvitations();
  const invitation = invitations.find((i) => i.code === input.code);
  if (!invitation) throw new Error(`No invitation exists for code ${input.code}.`);
  if (input.guests < 1 || input.guests > invitation.partySize) {
    throw new Error(`Guests must be between 1 and ${invitation.partySize} for ${input.code}.`);
  }
  const record: RsvpRecord = {
    ...input,
    submittedAt: input.submittedAt ?? new Date().toISOString(),
    updateToken: input.updateToken ?? cryptoRandomToken(),
  };
  const admin = getSupabaseAdmin();
  if (admin) {
    const { error } = await admin
      .from("rsvp_responses")
      .upsert(recordToRow(record), { onConflict: "code" });
    if (error) throw new Error(`Could not save RSVP: ${error.message}`);
    return record;
  }
  const rows = readLocalRsvps();
  const idx = rows.findIndex((r) => r.code === record.code);
  if (idx >= 0) rows[idx] = record;
  else rows.push(record);
  writeLocalRsvpsAtomic(rows);
  // Confirm by read-back — never claim success on a write alone.
  const check = readLocalRsvps();
  if (!check.some((r) => r.code === record.code)) {
    throw new Error("Local RSVP store write could not be confirmed.");
  }
  return record;
}

function cryptoRandomToken(): string {
  return createHash("sha256")
    .update(`${Date.now()}-${Math.random().toString(36).slice(2)}-${process.hrtime.bigint()}`)
    .digest("hex")
    .slice(0, 32);
}

/* ------------------------------------------------------------------ stats */

function countBy<T>(items: T[], key: (t: T) => string | null | undefined): { value: string; count: number }[] {
  const map = new Map<string, number>();
  for (const item of items) {
    const k = (key(item) ?? "").trim();
    if (!k) continue;
    map.set(k, (map.get(k) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}

export function computeStats(invitations: Invitation[], rsvps: RsvpRecord[]): AdminStats {
  const byCode = new Map(rsvps.map((r) => [r.code, r]));
  const attending = rsvps.filter((r) => r.attending === "yes");
  const declined = rsvps.filter((r) => r.attending === "no");
  const awaiting = invitations.filter((i) => !byCode.has(i.code));

  const mealCounts = new Map<string, number>();
  for (const r of attending) {
    const meal = (r.meal ?? "").trim() || "Not chosen yet";
    mealCounts.set(meal, (mealCounts.get(meal) ?? 0) + r.guests);
  }

  return {
    totalHouseholds: invitations.length,
    totalInvited: invitations.reduce((sum, i) => sum + i.partySize, 0),
    attendingGuests: attending.reduce((sum, r) => sum + r.guests, 0),
    attendingHouseholds: attending.length,
    declinedHouseholds: declined.length,
    awaitingHouseholds: awaiting.length,
    mealCounts: [...mealCounts.entries()]
      .map(([meal, count]) => ({ meal, count }))
      .sort((a, b) => b.count - a.count),
    dietary: countBy(attending, (r) => r.dietary),
    allergies: countBy(attending, (r) => r.allergies),
    accessibilityNotes: attending
      .filter((r) => (r.accessibility ?? "").trim())
      .map((r) => ({ code: r.code, name: r.name, note: (r.accessibility ?? "").trim() })),
    eventAttendance: WEDDING.events.map((e) => ({
      id: e.id,
      name: e.name,
      count: attending.reduce((sum, r) => sum + (r.events.includes(e.id) ? r.guests : 0), 0),
    })),
  };
}

export async function loadAdminData(): Promise<AdminData> {
  try {
    const [{ invitations, backend, demoInMemory }, rsvps] = await Promise.all([
      listInvitations(),
      listRsvps(),
    ]);
    const byCode = new Map(rsvps.map((r) => [r.code, r]));
    return {
      backend,
      demoInvitationsInMemory: demoInMemory,
      invitations,
      rsvps,
      guests: invitations.map((invitation) => ({
        invitation,
        rsvp: byCode.get(invitation.code) ?? null,
      })),
      stats: computeStats(invitations, rsvps),
    };
  } catch (err) {
    // Configured backend unreadable (e.g. migration not run): show the demo
    // list so the page still renders, and surface the real error honestly.
    const invitations = readLocalInvitations();
    const rsvps = readLocalRsvps();
    const byCode = new Map(rsvps.map((r) => [r.code, r]));
    return {
      backend: "local",
      demoInvitationsInMemory: false,
      invitations,
      rsvps,
      guests: invitations.map((invitation) => ({
        invitation,
        rsvp: byCode.get(invitation.code) ?? null,
      })),
      stats: computeStats(invitations, rsvps),
      error: err instanceof Error ? err.message : "Could not load the configured backend.",
    };
  }
}

/* -------------------------------------------------------------------- CSV */

const CSV_COLUMNS: (keyof RsvpRecord | "eventsJoined")[] = [
  "code",
  "name",
  "email",
  "attending",
  "guests",
  "plusOneName",
  "meal",
  "dietary",
  "allergies",
  "accessibility",
  "eventsJoined",
  "songRequest",
  "message",
  "submittedAt",
  "updateToken",
];

function csvCell(value: unknown): string {
  const s = value === undefined || value === null ? "" : String(value);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function buildCsv(rsvps: RsvpRecord[]): string {
  const header = CSV_COLUMNS.join(",");
  const lines = rsvps.map((r) =>
    CSV_COLUMNS.map((col) => {
      if (col === "eventsJoined") return csvCell(r.events.join("; "));
      return csvCell(r[col]);
    }).join(","),
  );
  return [header, ...lines].join("\r\n") + "\r\n";
}

/* ------------------------------------------------------------------- auth */

export const ADMIN_COOKIE = "fe_admin_session";

export function isAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

function sessionToken(): string {
  const secret = process.env.ADMIN_PASSWORD ?? "";
  return createHmac("sha256", secret).update("forever-admin:v1").digest("hex");
}

function hashEquals(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

/** Constant-time password check against env ADMIN_PASSWORD. */
export function verifyAdminPassword(input: string): boolean {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || !input) return false;
  const a = createHash("sha256").update(input).digest("hex");
  const b = createHash("sha256").update(password).digest("hex");
  return hashEquals(a, b);
}

export async function isAdminAuthed(): Promise<boolean> {
  if (!isAdminConfigured()) return false;
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  return hashEquals(token, sessionToken());
}

/** Sets the 1-day admin session cookie. Call from the login server action. */
export async function setAdminSession(): Promise<void> {
  const store = await cookies();
  store.set(ADMIN_COOKIE, sessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function clearAdminSession(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}
