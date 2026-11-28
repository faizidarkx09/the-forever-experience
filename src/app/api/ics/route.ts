/**
 * Calendar download: GET /api/ics?event=<eventId>
 * Returns the event as a text/calendar (.ics) attachment, built with the
 * shared buildICS() helper — times in the wedding timezone (Europe/London).
 */
import { NextResponse } from "next/server";
import { WEDDING } from "@/config/wedding";
import { buildICS } from "@/lib/ics";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const eventId = new URL(req.url).searchParams.get("event");
  const ev = WEDDING.events.find((e) => e.id === eventId);
  if (!ev) {
    return NextResponse.json(
      { ok: false, error: "Unknown event." },
      { status: 404 },
    );
  }

  const ics = buildICS({
    title: `${ev.name} — Maher & Elara`,
    startISO: ev.startISO,
    endISO: ev.endISO,
    location: `${ev.venue}, ${ev.address}`,
    description: ev.description,
    timezone: WEDDING.timezone,
  });

  return new Response(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${ev.id}.ics"`,
      "Cache-Control": "no-store",
    },
  });
}
