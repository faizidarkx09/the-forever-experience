"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { WEDDING } from "@/config/wedding";
import {
  addInvitation,
  buildCsv,
  clearAdminSession,
  isAdminAuthed,
  listRsvps,
  setAdminSession,
  upsertRsvp,
  verifyAdminPassword,
} from "@/lib/admin";

const EVENT_IDS = WEDDING.events.map((e) => e.id);

export interface ActionResult {
  ok: boolean;
  error?: string;
}

/* ------------------------------------------------------------------ login */

export async function loginAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const password = String(formData.get("password") ?? "");
  if (!verifyAdminPassword(password)) {
    return { ok: false, error: "Incorrect password. Try again." };
  }
  await setAdminSession();
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await clearAdminSession();
  redirect("/admin");
}

/* ------------------------------------------------------------ RSVP update */

const rsvpEditSchema = z.object({
  code: z.string().trim().min(1, "Invitation code is required."),
  name: z.string().trim().min(1, "Guest name is required."),
  email: z.string().trim().email("Enter a valid email address."),
  attending: z.enum(["yes", "no"], { message: "Choose attending or not attending." }),
  guests: z.coerce.number().int().min(1, "Party size must be at least 1."),
  plusOneName: z.string().trim().optional(),
  meal: z.string().trim().optional(),
  dietary: z.string().trim().optional(),
  allergies: z.string().trim().optional(),
  accessibility: z.string().trim().optional(),
  songRequest: z.string().trim().optional(),
  message: z.string().trim().optional(),
});

export async function updateRsvpAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  if (!(await isAdminAuthed())) {
    return { ok: false, error: "Your admin session has expired. Log in again." };
  }
  const events = formData
    .getAll("events")
    .map(String)
    .filter((e): e is (typeof EVENT_IDS)[number] =>
      (EVENT_IDS as readonly string[]).includes(e),
    );
  const parsed = rsvpEditSchema.safeParse({
    code: formData.get("code"),
    name: formData.get("name"),
    email: formData.get("email"),
    attending: formData.get("attending"),
    guests: formData.get("guests"),
    plusOneName: formData.get("plusOneName"),
    meal: formData.get("meal"),
    dietary: formData.get("dietary"),
    allergies: formData.get("allergies"),
    accessibility: formData.get("accessibility"),
    songRequest: formData.get("songRequest"),
    message: formData.get("message"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }
  const data = parsed.data;
  try {
    const existing = (await listRsvps()).find((r) => r.code === data.code);
    await upsertRsvp({
      code: data.code,
      name: data.name,
      email: data.email,
      attending: data.attending,
      events,
      guests: data.guests,
      plusOneName: data.plusOneName || undefined,
      meal: data.meal || undefined,
      dietary: data.dietary || undefined,
      allergies: data.allergies || undefined,
      accessibility: data.accessibility || undefined,
      songRequest: data.songRequest || undefined,
      message: data.message || undefined,
      submittedAt: existing?.submittedAt,
      updateToken: existing?.updateToken,
    });
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Could not save the RSVP." };
  }
  revalidatePath("/admin");
  return { ok: true };
}

/* --------------------------------------------------------- invitation code */

const invitationSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}-\d{4}-\d{3}$/, "Code must look like ME-2026-004 (two letters, year, three digits)."),
  name: z.string().trim().min(1, "Household name is required."),
  partySize: z.coerce.number().int().min(1, "Party size must be at least 1.").max(20, "Party size is at most 20."),
  email: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Enter a valid email address."),
});

export async function addInvitationAction(
  _prev: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  if (!(await isAdminAuthed())) {
    return { ok: false, error: "Your admin session has expired. Log in again." };
  }
  const parsed = invitationSchema.safeParse({
    code: formData.get("code"),
    name: formData.get("name"),
    partySize: formData.get("partySize"),
    email: formData.get("email"),
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }
  try {
    await addInvitation({
      code: parsed.data.code,
      name: parsed.data.name,
      partySize: parsed.data.partySize,
      email: parsed.data.email || undefined,
    });
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Could not add the invitation code." };
  }
  revalidatePath("/admin");
  return { ok: true };
}

/* ------------------------------------------------------------- CSV export */

export async function exportCsvAction(): Promise<{ ok: boolean; csv?: string; filename?: string; error?: string }> {
  if (!(await isAdminAuthed())) {
    return { ok: false, error: "Your admin session has expired. Log in again." };
  }
  const rsvps = await listRsvps();
  const stamp = new Date().toISOString().slice(0, 10);
  return { ok: true, csv: buildCsv(rsvps), filename: `rsvp-responses-${stamp}.csv` };
}
