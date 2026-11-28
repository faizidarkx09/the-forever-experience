/**
 * ICS calendar-file generation (RFC 5545). Times are emitted with the
 * wedding timezone (TZID) — never the visitor's local timezone.
 */

export interface IcsEvent {
  title: string;
  startISO: string; // local time in the wedding timezone, e.g. 2026-12-18T15:00:00
  endISO: string;
  location: string;
  description: string;
  timezone: string;
}

function icsLocal(iso: string): string {
  // 2026-12-18T15:00:00 -> 20261218T150000
  return iso.replace(/[-:]/g, "").slice(0, 15);
}

function escapeText(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

export function buildICS(e: IcsEvent): string {
  const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}@the-forever-experience`;
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//The Forever Experience//Wedding//EN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=${e.timezone}:${icsLocal(e.startISO)}`,
    `DTEND;TZID=${e.timezone}:${icsLocal(e.endISO)}`,
    `SUMMARY:${escapeText(e.title)}`,
    `LOCATION:${escapeText(e.location)}`,
    `DESCRIPTION:${escapeText(e.description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n");
}
