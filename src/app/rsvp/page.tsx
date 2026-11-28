/**
 * Standalone RSVP page — for direct invitation links (/rsvp and
 * /rsvp?token=<updateToken>). Reuses the same Rsvp component as the
 * homepage section, inside the same active-theme wrapper.
 */
import type { CSSProperties } from "react";
import { ACTIVE_THEME } from "@/config/themes";
import Rsvp from "@/components/rsvp/Rsvp";

export default async function RsvpPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const sp = await searchParams;
  const token = typeof sp.token === "string" ? sp.token : undefined;
  const t = ACTIVE_THEME;
  return (
    <div style={t.vars as CSSProperties} className="min-h-screen bg-paper text-ink">
      <main>
        <Rsvp initialToken={token} />
      </main>
    </div>
  );
}
