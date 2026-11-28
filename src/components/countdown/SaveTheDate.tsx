"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { WEDDING } from "@/config/wedding";
import {
  countdownParts,
  formatDateLong,
  formatTime,
  type CountdownParts,
} from "@/lib/format";
import { EASE_REFINED } from "@/animations/presets";

/**
 * Convert a wall-clock ISO in a named timezone ("2026-12-18T15:00:00" in
 * Europe/London) to a UTC ISO string, so the countdown is anchored to the
 * wedding timezone and never to the visitor's local timezone.
 */
function wallTimeToUtcISO(wallISO: string, timeZone: string): string {
  const [datePart, timePart = "00:00:00"] = wallISO.split("T");
  const [y, m, d] = datePart.split("-").map(Number);
  const [hh, mm, ss] = timePart.split(":").map(Number);
  const wallAsUTC = Date.UTC(y, m - 1, d, hh, mm, ss);
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts = fmt.formatToParts(new Date(wallAsUTC));
  const get = (type: string) => {
    const v = Number(parts.find((p) => p.type === type)?.value ?? 0);
    // en-GB hour12:false can report midnight as hour 24.
    return type === "hour" && v === 24 ? 0 : v;
  };
  const zoneAsUTC = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second"),
  );
  const utcMs = wallAsUTC - (zoneAsUTC - wallAsUTC);
  return new Date(utcMs).toISOString();
}

const TARGET_ISO = wallTimeToUtcISO(WEDDING.dateISO, WEDDING.timezone);

const UNITS: { key: keyof CountdownParts; label: string }[] = [
  { key: "days", label: "Days" },
  { key: "hours", label: "Hours" },
  { key: "minutes", label: "Minutes" },
  { key: "seconds", label: "Seconds" },
];

function CountdownUnit({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  return (
    <div className="flex min-w-[4.25rem] flex-col items-center px-2 sm:min-w-[5.5rem] sm:px-3">
      {/* suppressHydrationWarning: the proven React #418 fix for ticking
          numbers — server and first client render both show 0, then the
          live value takes over after mount. */}
      <motion.span
        key={value}
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, ease: EASE_REFINED }}
        suppressHydrationWarning
        className="font-display text-4xl font-medium tabular-nums text-ink sm:text-5xl"
      >
        {String(value).padStart(2, "0")}
      </motion.span>
      <span className="mt-2 font-mono text-[10px] uppercase tracking-[0.24em] text-muted sm:text-[11px]">
        {label}
      </span>
    </div>
  );
}

export default function SaveTheDate() {
  // null until mount: server and hydration both render zeros, so there is
  // no SSR/client text mismatch. The live tick starts in the effect.
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const parts = countdownParts(TARGET_ISO, nowMs ?? Date.parse(TARGET_ISO));

  return (
    <section
      id="save-the-date"
      aria-label="Save the date"
      className="border-y border-line bg-paper-deep"
    >
      <div className="mx-auto max-w-4xl px-6 py-16 text-center sm:px-10 sm:py-20">
        <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted sm:text-xs">
          Save the date
        </p>

        <h2 className="mt-5 font-display text-5xl leading-none font-medium text-ink sm:text-6xl">
          {WEDDING.dateLabel}
        </h2>

        <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
          {formatDateLong(WEDDING.dateISO, WEDDING.timezone)} ·{" "}
          {formatTime(WEDDING.dateISO, WEDDING.timezone)} · {WEDDING.city}
        </p>
        <p className="mt-1 text-base leading-relaxed text-muted sm:text-lg">
          {WEDDING.venue.name}
        </p>

        <div
          role="timer"
          aria-label="Countdown to the ceremony"
          className="mx-auto mt-10 flex max-w-xl items-start justify-center divide-x divide-line"
        >
          {UNITS.map((unit) => (
            <CountdownUnit
              key={unit.key}
              value={parts[unit.key]}
              label={unit.label}
            />
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center gap-4">
          <a
            href="/api/ics?event=ceremony"
            className="inline-flex items-center gap-3 border border-ink px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-ink transition-colors hover:bg-ink hover:text-paper sm:text-xs"
          >
            <svg
              aria-hidden="true"
              className="h-4 w-4"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="2" y="2.5" width="12" height="12" />
              <line x1="2" y1="6" x2="14" y2="6" />
              <line x1="5.5" y1="1" x2="5.5" y2="4" />
              <line x1="10.5" y1="1" x2="10.5" y2="4" />
            </svg>
            Add to calendar
          </a>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted sm:text-[11px]">
            All times {WEDDING.timezone}
          </p>
        </div>
      </div>
    </section>
  );
}
