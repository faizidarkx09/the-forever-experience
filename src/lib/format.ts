/** Date/time formatting — always in the WEDDING timezone, never the visitor's. */

export function formatDateLong(iso: string, timezone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: timezone,
  }).format(new Date(iso));
}

export function formatTime(iso: string, timezone: string, hour12 = true): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "numeric",
    minute: "2-digit",
    hour12,
    timeZone: timezone,
  }).format(new Date(iso));
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalSeconds: number;
}

export function countdownParts(targetISO: string, nowMs: number): CountdownParts {
  const totalSeconds = Math.max(0, Math.floor((new Date(targetISO).getTime() - nowMs) / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, totalSeconds };
}

export function daysUntil(targetISO: string, nowMs: number): number {
  return Math.ceil((new Date(targetISO).getTime() - nowMs) / 86400000);
}

export function plural(n: number, one: string, many: string): string {
  return n === 1 ? one : many;
}
