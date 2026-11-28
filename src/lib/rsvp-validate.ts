/**
 * Server-side RSVP validation (pure — no Next.js imports, so it is
 * unit-testable). The API route calls validateRsvpSubmission() and trusts
 * nothing the client claims: the invitation code is re-verified here, the
 * party size is enforced here, and plus-ones are only allowed when the
 * invitation itself covers more than one guest.
 */
import { z } from "zod";
import { WEDDING } from "@/config/wedding";
import { verifyInvitationCode, type DemoGuest } from "./guests";
import type { RsvpPayload } from "@/types";

const EVENT_IDS: string[] = WEDDING.events.map((e) => e.id);

export const rsvpPayloadSchema = z.object({
  code: z.string().trim().min(1, "Invitation code is required"),
  name: z.string().trim().min(1, "Your name is required").max(120),
  email: z.string().trim().email("Enter a valid email address"),
  attending: z.enum(["yes", "no"]),
  events: z.array(z.string()).default([]),
  guests: z.number().int().min(1, "Tell us how many guests are coming"),
  plusOneName: z.string().trim().max(120).optional(),
  meal: z.string().trim().max(80).optional(),
  dietary: z.string().trim().max(500).optional(),
  allergies: z.string().trim().max(500).optional(),
  accessibility: z.string().trim().max(500).optional(),
  songRequest: z.string().trim().max(200).optional(),
  message: z.string().trim().max(1000).optional(),
});

export type RsvpValidation =
  | { ok: true; payload: RsvpPayload; guest: DemoGuest }
  | { ok: false; errors: Record<string, string> };

export function validateRsvpSubmission(input: unknown): RsvpValidation {
  const parsed = rsvpPayloadSchema.safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!errors[key]) errors[key] = issue.message;
    }
    return { ok: false, errors };
  }

  const payload = parsed.data as RsvpPayload;
  const guest = verifyInvitationCode(payload.code);
  if (!guest) {
    return {
      ok: false,
      errors: {
        code: "We couldn't find that invitation code. Please check it and try again.",
      },
    };
  }

  const errors: Record<string, string> = {};

  // Party size is enforced on the server — the UI limit is only a courtesy.
  if (payload.guests > guest.partySize) {
    errors.guests = `Your invitation covers ${guest.partySize} ${guest.partySize === 1 ? "guest" : "guests"} — please reduce the party size.`;
  }
  if (payload.guests < 1) {
    errors.guests = "Tell us how many guests are coming.";
  }
  // No unauthorised plus-ones: a named plus-one only exists when the
  // invitation itself covers more than one guest.
  if (payload.plusOneName && guest.partySize < 2) {
    errors.plusOneName =
      "Plus-ones are by invitation only — your invitation covers one guest.";
  }

  if (payload.attending === "yes") {
    const unknown = payload.events.filter((id) => !EVENT_IDS.includes(id));
    if (unknown.length > 0) {
      errors.events = "One or more of the selected events isn't recognised.";
    } else if (payload.events.length === 0) {
      errors.events = "Please choose at least one event you'd like to join.";
    }
    if (!payload.meal) {
      errors.meal = "Please choose a meal option.";
    }
  } else {
    // Not attending: events and meal are meaningless — drop them so the
    // stored response is unambiguous.
    payload.events = [];
    payload.meal = undefined;
    payload.plusOneName = undefined;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, payload, guest };
}
