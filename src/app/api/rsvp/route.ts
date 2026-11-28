/**
 * RSVP API.
 *
 * POST   — validate + verify the invitation code server-side, enforce party
 *          size and no unauthorised plus-ones, then write. Same code =
 *          update the existing response, never a second row. Success is
 *          returned ONLY after the write is confirmed (Supabase read-back,
 *          or local-store read-back).
 * GET ?code=<code>   — verify a code; returns guest name + partySize ONLY.
 * GET ?token=<token> — return the stored response for the update flow.
 *
 * Storage: Supabase table `rsvp_responses` when the service-role key is
 * configured; otherwise the local JSON store (data/rsvp.json). If Supabase
 * is configured but the write fails (e.g. table not created yet), the
 * response is still saved locally and the failure is logged — the guest is
 * never told their RSVP failed when it was actually saved, and never told
 * it succeeded when it was not.
 */
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { validateRsvpSubmission } from "@/lib/rsvp-validate";
import { verifyInvitationCode } from "@/lib/guests";
import {
  findByCode,
  findByToken,
  upsertRsvp,
  type StoredRsvp,
} from "@/lib/rsvp-store";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { RsvpPayload } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type SupabaseAdmin = NonNullable<ReturnType<typeof getSupabaseAdmin>>;

/** RsvpPayload (camelCase) -> rsvp_responses row (snake_case). */
function toRow(payload: RsvpPayload, updateToken: string, submittedAt: string) {
  return {
    code: payload.code,
    name: payload.name,
    email: payload.email,
    attending: payload.attending,
    events: payload.events,
    guests: payload.guests,
    plus_one_name: payload.plusOneName ?? null,
    meal: payload.meal ?? null,
    dietary: payload.dietary ?? null,
    allergies: payload.allergies ?? null,
    accessibility: payload.accessibility ?? null,
    song_request: payload.songRequest ?? null,
    message: payload.message ?? null,
    submitted_at: submittedAt,
    update_token: updateToken,
  };
}

function fromRow(row: Record<string, unknown>): StoredRsvp {
  return {
    code: String(row.code ?? ""),
    name: String(row.name ?? ""),
    email: String(row.email ?? ""),
    attending: (row.attending === "no" ? "no" : "yes") as "yes" | "no",
    events: Array.isArray(row.events) ? (row.events as string[]) : [],
    guests: Number(row.guests ?? 1),
    plusOneName: (row.plus_one_name as string | null) ?? undefined,
    meal: (row.meal as string | null) ?? undefined,
    dietary: (row.dietary as string | null) ?? undefined,
    allergies: (row.allergies as string | null) ?? undefined,
    accessibility: (row.accessibility as string | null) ?? undefined,
    songRequest: (row.song_request as string | null) ?? undefined,
    message: (row.message as string | null) ?? undefined,
    submittedAt: String(row.submitted_at ?? ""),
    updateToken: String(row.update_token ?? ""),
  };
}

async function supabaseFindByToken(
  admin: SupabaseAdmin,
  token: string,
): Promise<StoredRsvp | null> {
  const { data, error } = await admin
    .from("rsvp_responses")
    .select("*")
    .eq("update_token", token)
    .maybeSingle();
  if (error || !data) return null;
  return fromRow(data as Record<string, unknown>);
}

async function supabaseUpsert(
  admin: SupabaseAdmin,
  payload: RsvpPayload,
): Promise<StoredRsvp> {
  const { data: existing } = await admin
    .from("rsvp_responses")
    .select("update_token")
    .eq("code", payload.code)
    .maybeSingle();
  const updateToken =
    (existing as { update_token?: string } | null)?.update_token ?? randomUUID();
  const submittedAt = new Date().toISOString();
  const { error } = await admin
    .from("rsvp_responses")
    .upsert(toRow(payload, updateToken, submittedAt), { onConflict: "code" });
  if (error) throw error;
  // Confirm by read-back — never claim success on a write alone.
  const { data, error: readError } = await admin
    .from("rsvp_responses")
    .select("*")
    .eq("code", payload.code)
    .single();
  if (readError || !data) {
    throw readError ?? new Error("Supabase RSVP write could not be confirmed.");
  }
  return fromRow(data as Record<string, unknown>);
}

async function saveRsvp(payload: RsvpPayload): Promise<StoredRsvp> {
  const admin = getSupabaseAdmin();
  if (admin) {
    try {
      return await supabaseUpsert(admin, payload);
    } catch (err) {
      // Supabase is configured but the table/write failed — save locally
      // rather than losing the guest's RSVP. The failure is logged.
      console.error("[rsvp] Supabase write failed, falling back to local store:", err);
    }
  }
  return upsertRsvp(payload);
}

async function loadByToken(token: string): Promise<StoredRsvp | null> {
  const admin = getSupabaseAdmin();
  if (admin) {
    try {
      const row = await supabaseFindByToken(admin, token);
      if (row) return row;
    } catch (err) {
      console.error("[rsvp] Supabase token lookup failed, trying local store:", err);
    }
  }
  return (await findByToken(token)) ?? null;
}

async function codeExists(code: string): Promise<boolean> {
  const admin = getSupabaseAdmin();
  if (admin) {
    try {
      const { data } = await admin
        .from("rsvp_responses")
        .select("code")
        .eq("code", code)
        .maybeSingle();
      if (data) return true;
    } catch (err) {
      console.error("[rsvp] Supabase existence check failed, trying local store:", err);
    }
  }
  return (await findByCode(code)) !== undefined;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token");
  const code = url.searchParams.get("code");

  if (token) {
    const row = await loadByToken(token);
    if (!row) {
      return NextResponse.json(
        {
          ok: false,
          error: "We couldn't find that RSVP. Your update link may be out of date.",
        },
        { status: 404 },
      );
    }
    // Include the guest's party size so the update form can enforce it.
    const guest = verifyInvitationCode(row.code);
    return NextResponse.json({
      ok: true,
      response: row,
      guest: guest ? { name: guest.name, partySize: guest.partySize } : null,
    });
  }

  if (code) {
    const guest = verifyInvitationCode(code);
    if (!guest) {
      return NextResponse.json(
        {
          ok: false,
          error: "We couldn't find that invitation code. Please check it and try again.",
        },
        { status: 404 },
      );
    }
    // Never return the guest list — only this one guest's name + party size.
    return NextResponse.json({
      ok: true,
      name: guest.name,
      partySize: guest.partySize,
    });
  }

  return NextResponse.json(
    { ok: false, error: "Provide ?code= to verify an invitation or ?token= to update an RSVP." },
    { status: 400 },
  );
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Your RSVP could not be read. Please try again." },
      { status: 400 },
    );
  }

  const check = validateRsvpSubmission(body);
  if (!check.ok) {
    return NextResponse.json({ ok: false, errors: check.errors }, { status: 422 });
  }

  try {
    // Whether this code already has a response (decides "updated" wording)
    // must be checked BEFORE the write — afterwards it always exists.
    const isUpdate = await codeExists(check.payload.code);
    const stored = await saveRsvp(check.payload);
    return NextResponse.json({
      ok: true,
      updateToken: stored.updateToken,
      submittedAt: stored.submittedAt,
      isUpdate,
    });
  } catch (err) {
    console.error("[rsvp] RSVP save failed:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          "We couldn't save your RSVP just now. Please try again in a moment — nothing was lost, your answers are still on this page.",
      },
      { status: 500 },
    );
  }
}
