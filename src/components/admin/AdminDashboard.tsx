"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { WEDDING } from "@/config/wedding";
import type { AdminData, GuestView } from "@/lib/admin";
import {
  addInvitationAction,
  exportCsvAction,
  logoutAction,
  updateRsvpAction,
} from "./actions";

function statusOf(g: GuestView): "attending" | "declined" | "awaiting" {
  if (!g.rsvp) return "awaiting";
  return g.rsvp.attending === "yes" ? "attending" : "declined";
}

const STATUS_LABEL: Record<string, string> = {
  attending: "Attending",
  declined: "Declined",
  awaiting: "Awaiting response",
};

const STATUS_CLASS: Record<string, string> = {
  attending: "bg-sage/20 text-dark",
  declined: "bg-[#f3e2de] text-[#7a2e22]",
  awaiting: "bg-paper-deep text-muted",
};

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white px-4 py-4 shadow-sm">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">{label}</p>
      <p className="mt-1 font-display text-4xl leading-none text-ink">{value}</p>
      {sub ? <p className="mt-2 text-xs leading-relaxed text-muted">{sub}</p> : null}
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-display text-xl text-ink sm:text-2xl">{children}</h2>
  );
}

export default function AdminDashboard({ data }: { data: AdminData }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [csvError, setCsvError] = useState("");
  const [editState, editAction, editPending] = useActionState(updateRsvpAction, { ok: false });
  const [addState, addAction, addPending] = useActionState(addInvitationAction, { ok: false });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data.guests;
    return data.guests.filter((g) => {
      const hay = `${g.invitation.name} ${g.invitation.code} ${g.rsvp?.email ?? ""} ${g.rsvp?.name ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [data.guests, query]);

  const selected = selectedCode
    ? data.guests.find((g) => g.invitation.code === selectedCode) ?? null
    : null;

  useEffect(() => {
    if (editState.ok) {
      setEditing(false);
      router.refresh();
    }
  }, [editState.ok, router]);

  useEffect(() => {
    if (addState.ok) router.refresh();
  }, [addState.ok, router]);

  const downloadCsv = async () => {
    setCsvError("");
    const res = await exportCsvAction();
    if (!res.ok || !res.csv) {
      setCsvError(res.error ?? "CSV export failed.");
      return;
    }
    const blob = new Blob([res.csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = res.filename ?? "rsvp-responses.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const { stats } = data;

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* Header */}
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-y-3 px-4 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-2 sm:px-6">
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-champagne">
              The Forever Experience
            </p>
            <h1 className="font-display text-2xl leading-tight sm:text-3xl">
              Admin — {WEDDING.couple.full}
            </h1>
            <p className="mt-0.5 text-sm text-muted">
              {WEDDING.dateLabel} · {WEDDING.city}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-line bg-paper px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-muted">
              {data.backend === "supabase" ? "Supabase" : "Local JSON store"}
            </span>
            <a
              href="/"
              className="rounded-full border border-line px-4 py-2 text-sm text-ink transition-colors hover:border-champagne"
            >
              View site
            </a>
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-full bg-dark px-4 py-2 text-sm text-white transition-opacity hover:opacity-85"
              >
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
        {data.error ? (
          <div role="alert" className="rounded-2xl border border-[#c98a7d] bg-[#fdf3f1] px-4 py-3 text-sm leading-relaxed text-[#7a2e22]">
            <strong>Backend error:</strong> {data.error} The dashboard is showing the
            local store instead. Run the migration in Supabase (see docs/SETUP.md)
            and check the Supabase keys in .env.local.
          </div>
        ) : null}

        {data.demoInvitationsInMemory ? (
          <div className="rounded-2xl border border-line bg-white px-4 py-3 text-sm leading-relaxed text-muted">
            Demo invitations are shown from memory — Supabase has no invitation
            rows yet. Run <code className="font-mono text-xs">supabase/migrations/0001_forever.sql</code> to
            persist them.
          </div>
        ) : null}

        {/* Stats */}
        <section aria-label="RSVP overview">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <StatCard label="Invited" value={stats.totalInvited} sub={`${stats.totalHouseholds} households`} />
            <StatCard label="Attending" value={stats.attendingGuests} sub={`${stats.attendingHouseholds} household${stats.attendingHouseholds === 1 ? "" : "s"} confirmed`} />
            <StatCard label="Declined" value={stats.declinedHouseholds} sub="households not coming" />
            <StatCard label="Awaiting" value={stats.awaitingHouseholds} sub="households yet to reply" />
          </div>
        </section>

        {/* Events + meals */}
        <section className="grid gap-6 md:grid-cols-2" aria-label="Event and meal summary">
          <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <SectionTitle>Attendance by event</SectionTitle>
            <ul className="mt-4 space-y-3">
              {stats.eventAttendance.map((e) => (
                <li key={e.id} className="flex items-baseline justify-between gap-3 border-b border-line pb-3 last:border-0 last:pb-0">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{e.name}</span>
                    <span className="block text-xs text-muted">
                      {WEDDING.events.find((w) => w.id === e.id)?.date ?? ""}
                    </span>
                  </span>
                  <span className="shrink-0 font-display text-2xl">{e.count}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <SectionTitle>Meal choices</SectionTitle>
            {stats.mealCounts.length === 0 ? (
              <p className="mt-4 text-sm text-muted">No meal choices yet — they appear here once guests reply.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {stats.mealCounts.map((m) => (
                  <li key={m.meal} className="flex items-baseline justify-between gap-3 border-b border-line pb-3 last:border-0 last:pb-0">
                    <span className="min-w-0 truncate font-medium">{m.meal}</span>
                    <span className="shrink-0 font-display text-2xl">{m.count}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Dietary / allergies / accessibility */}
        <section className="grid gap-6 md:grid-cols-3" aria-label="Dietary and accessibility summary">
          <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <SectionTitle>Dietary requirements</SectionTitle>
            {stats.dietary.length === 0 ? (
              <p className="mt-4 text-sm text-muted">None reported yet.</p>
            ) : (
              <ul className="mt-4 space-y-2 text-sm">
                {stats.dietary.map((d) => (
                  <li key={d.value} className="flex justify-between gap-3">
                    <span className="min-w-0 break-words">{d.value}</span>
                    <span className="shrink-0 font-medium">× {d.count}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <SectionTitle>Allergies</SectionTitle>
            {stats.allergies.length === 0 ? (
              <p className="mt-4 text-sm text-muted">None reported yet.</p>
            ) : (
              <ul className="mt-4 space-y-2 text-sm">
                {stats.allergies.map((a) => (
                  <li key={a.value} className="flex justify-between gap-3">
                    <span className="min-w-0 break-words">{a.value}</span>
                    <span className="shrink-0 font-medium">× {a.count}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <SectionTitle>Accessibility notes</SectionTitle>
            {stats.accessibilityNotes.length === 0 ? (
              <p className="mt-4 text-sm text-muted">No accessibility requests yet.</p>
            ) : (
              <ul className="mt-4 space-y-3 text-sm">
                {stats.accessibilityNotes.map((n) => (
                  <li key={n.code}>
                    <span className="block font-medium">{n.name}</span>
                    <span className="block break-words text-muted">{n.note}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-xs leading-relaxed text-muted">
              Allergy and accessibility details are only shown to a logged-in admin.
            </p>
          </div>
        </section>

        {/* Guests */}
        <section aria-label="Guest list">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <SectionTitle>Guests ({filtered.length} of {data.guests.length})</SectionTitle>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={downloadCsv}
                className="rounded-full bg-dark px-4 py-2 text-sm text-white transition-opacity hover:opacity-85"
              >
                Export CSV
              </button>
            </div>
          </div>
          {csvError ? <p role="alert" className="mt-2 text-sm text-[#7a2e22]">{csvError}</p> : null}
          <label className="mt-4 block">
            <span className="sr-only">Search guests</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, code or email…"
              className="w-full rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none placeholder:text-muted focus:border-champagne"
            />
          </label>

          {/* Desktop table */}
          <div className="mt-4 hidden overflow-x-auto rounded-2xl border border-line bg-white shadow-sm md:block">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-line font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  <th className="px-4 py-3 font-medium">Household</th>
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Party</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Meal</th>
                  <th className="px-4 py-3 font-medium">Reply</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((g) => {
                  const s = statusOf(g);
                  return (
                    <tr
                      key={g.invitation.code}
                      onClick={() => { setSelectedCode(g.invitation.code); setEditing(false); }}
                      className="cursor-pointer border-b border-line last:border-0 hover:bg-paper"
                    >
                      <td className="px-4 py-3 font-medium">{g.invitation.name}</td>
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs">{g.invitation.code}</td>
                      <td className="px-4 py-3">{g.rsvp?.guests ?? g.invitation.partySize}</td>
                      <td className="px-4 py-3">
                        <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs ${STATUS_CLASS[s]}`}>{STATUS_LABEL[s]}</span>
                      </td>
                      <td className="px-4 py-3 text-muted">{g.rsvp?.meal ?? "—"}</td>
                      <td className="px-4 py-3 text-muted">
                        {g.rsvp ? new Date(g.rsvp.submittedAt).toLocaleDateString("en-GB") : "—"}
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center text-muted">
                      No guests match “{query}”.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="mt-4 space-y-3 md:hidden">
            {filtered.map((g) => {
              const s = statusOf(g);
              return (
                <li key={g.invitation.code}>
                  <button
                    type="button"
                    onClick={() => { setSelectedCode(g.invitation.code); setEditing(false); }}
                    className="w-full rounded-2xl border border-line bg-white p-4 text-left shadow-sm"
                  >
                    <span className="flex items-start justify-between gap-3">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{g.invitation.name}</span>
                        <span className="mt-0.5 block font-mono text-xs text-muted">{g.invitation.code}</span>
                      </span>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs ${STATUS_CLASS[s]}`}>{STATUS_LABEL[s]}</span>
                    </span>
                    <span className="mt-2 block text-sm text-muted">
                      Party of {g.rsvp?.guests ?? g.invitation.partySize}
                      {g.rsvp?.meal ? ` · ${g.rsvp.meal}` : ""}
                    </span>
                  </button>
                </li>
              );
            })}
            {filtered.length === 0 ? (
              <li className="rounded-2xl border border-line bg-white p-4 text-center text-sm text-muted">
                No guests match “{query}”.
              </li>
            ) : null}
          </ul>
        </section>

        {/* Guest detail + edit */}
        {selected ? (
          <section aria-label="Guest details" className="rounded-2xl border border-line bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-display text-2xl">{selected.invitation.name}</h2>
                <p className="mt-0.5 font-mono text-xs text-muted">
                  {selected.invitation.code} · Party of {selected.invitation.partySize}
                  {selected.invitation.email ? ` · ${selected.invitation.email}` : ""}
                </p>
              </div>
              <div className="flex gap-2">
                {!editing && selected.rsvp ? (
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="rounded-full border border-line px-4 py-2 text-sm transition-colors hover:border-champagne"
                  >
                    Correct RSVP
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => { setSelectedCode(null); setEditing(false); }}
                  className="rounded-full border border-line px-4 py-2 text-sm transition-colors hover:border-champagne"
                >
                  Close
                </button>
              </div>
            </div>

            {!selected.rsvp ? (
              <p className="mt-4 text-sm text-muted">
                No reply yet. Use “Correct RSVP” below to record a reply on their behalf once you hear from them.
              </p>
            ) : null}

            {selected.rsvp && !editing ? (
              <dl className="mt-5 grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
                <Detail label="Status" value={selected.rsvp.attending === "yes" ? "Attending" : "Not attending"} />
                <Detail label="Guests" value={String(selected.rsvp.guests)} />
                <Detail label="Email" value={selected.rsvp.email} />
                <Detail label="Plus-one" value={selected.rsvp.plusOneName ?? "—"} />
                <Detail label="Meal" value={selected.rsvp.meal ?? "—"} />
                <Detail label="Events" value={selected.rsvp.events.length ? selected.rsvp.events.map((id) => WEDDING.events.find((e) => e.id === id)?.name ?? id).join(", ") : "—"} />
                <Detail label="Dietary" value={selected.rsvp.dietary ?? "—"} />
                <Detail label="Allergies" value={selected.rsvp.allergies ?? "—"} />
                <Detail label="Accessibility" value={selected.rsvp.accessibility ?? "—"} />
                <Detail label="Song request" value={selected.rsvp.songRequest ?? "—"} />
                <Detail label="Message" value={selected.rsvp.message ?? "—"} />
                <Detail label="Submitted" value={new Date(selected.rsvp.submittedAt).toLocaleString("en-GB")} />
                <Detail label="Update token" value={selected.rsvp.updateToken} mono />
              </dl>
            ) : null}

            {editing || !selected.rsvp ? (
              <EditForm
                guest={selected}
                action={editAction}
                pending={editPending}
                error={editState.error}
                onCancel={() => setEditing(false)}
              />
            ) : null}
          </section>
        ) : null}

        {/* Invitation codes */}
        <section aria-label="Invitation codes">
          <SectionTitle>Invitation codes</SectionTitle>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white shadow-sm">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead>
                <tr className="border-b border-line font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Household</th>
                  <th className="px-4 py-3 font-medium">Party</th>
                  <th className="hidden px-4 py-3 font-medium md:table-cell">Status</th>
                </tr>
              </thead>
              <tbody>
                {data.invitations.map((inv) => (
                  <tr key={inv.code} className="border-b border-line last:border-0">
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs">{inv.code}</td>
                    <td className="px-4 py-3 font-medium">{inv.name}</td>
                    <td className="px-4 py-3">{inv.partySize}</td>
                    <td className="hidden px-4 py-3 text-muted md:table-cell">{inv.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form action={addAction} className="mt-4 rounded-2xl border border-line bg-white p-5 shadow-sm">
            <h3 className="font-display text-lg">Add an invitation code</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block">
                <span className="text-xs font-medium uppercase tracking-wider text-muted">Code</span>
                <input name="code" required placeholder="ME-2026-004" className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2 font-mono text-sm outline-none focus:border-champagne" />
              </label>
              <label className="block">
                <span className="text-xs font-medium uppercase tracking-wider text-muted">Household name</span>
                <input name="name" required placeholder="The Smith Family" className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-champagne" />
              </label>
              <label className="block">
                <span className="text-xs font-medium uppercase tracking-wider text-muted">Party size</span>
                <input name="partySize" type="number" min={1} max={20} defaultValue={2} required className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-champagne" />
              </label>
              <label className="block">
                <span className="text-xs font-medium uppercase tracking-wider text-muted">Email (optional)</span>
                <input name="email" type="email" placeholder="household@example.com" className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-champagne" />
              </label>
            </div>
            {addState.error ? <p role="alert" className="mt-3 text-sm text-[#7a2e22]">{addState.error}</p> : null}
            {addState.ok ? <p className="mt-3 text-sm text-dark">Invitation code added.</p> : null}
            <button
              type="submit"
              disabled={addPending}
              className="mt-4 rounded-full bg-dark px-5 py-2.5 text-sm text-white transition-opacity hover:opacity-85 disabled:opacity-50"
            >
              {addPending ? "Adding…" : "Add code"}
            </button>
          </form>
        </section>

        <p className="pb-4 text-center text-xs leading-relaxed text-muted">
          Admin access is a demo-grade password gate (see README.md) — not
          production authentication. Never share the admin password, and never
          put the Supabase service-role key in browser code.
        </p>
      </main>
    </div>
  );
}

function Detail({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">{label}</dt>
      <dd className={`mt-1 break-words ${mono ? "font-mono text-xs" : ""}`}>{value}</dd>
    </div>
  );
}

function EditForm({
  guest,
  action,
  pending,
  error,
  onCancel,
}: {
  guest: GuestView;
  action: (formData: FormData) => void;
  pending: boolean;
  error?: string;
  onCancel: () => void;
}) {
  const r = guest.rsvp;
  const inputCls =
    "mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-champagne";
  return (
    <form action={action} className="mt-5 border-t border-line pt-5">
      <h3 className="font-display text-lg">
        {r ? "Correct RSVP" : "Record a reply"}
      </h3>
      <input type="hidden" name="code" value={guest.invitation.code} />
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-medium uppercase tracking-wider text-muted">Name</span>
          <input name="name" required defaultValue={r?.name ?? guest.invitation.name} className={inputCls} />
        </label>
        <label className="block">
          <span className="text-xs font-medium uppercase tracking-wider text-muted">Email</span>
          <input name="email" type="email" required defaultValue={r?.email ?? guest.invitation.email ?? ""} className={inputCls} />
        </label>
        <label className="block">
          <span className="text-xs font-medium uppercase tracking-wider text-muted">Attending</span>
          <select name="attending" defaultValue={r?.attending ?? "yes"} className={inputCls}>
            <option value="yes">Yes, attending</option>
            <option value="no">No, cannot attend</option>
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-medium uppercase tracking-wider text-muted">Guests (max {guest.invitation.partySize})</span>
          <input name="guests" type="number" min={1} max={guest.invitation.partySize} defaultValue={r?.guests ?? guest.invitation.partySize} required className={inputCls} />
        </label>
        <label className="block">
          <span className="text-xs font-medium uppercase tracking-wider text-muted">Plus-one name</span>
          <input name="plusOneName" defaultValue={r?.plusOneName ?? ""} className={inputCls} />
        </label>
        <label className="block">
          <span className="text-xs font-medium uppercase tracking-wider text-muted">Meal choice</span>
          <input name="meal" defaultValue={r?.meal ?? ""} placeholder="e.g. Beef Wellington" className={inputCls} />
        </label>
        <label className="block sm:col-span-2">
          <span className="text-xs font-medium uppercase tracking-wider text-muted">Events attending</span>
          <span className="mt-2 flex flex-wrap gap-2">
            {WEDDING.events.map((e) => (
              <label key={e.id} className="flex cursor-pointer items-center gap-2 rounded-full border border-line bg-paper px-3 py-1.5 text-sm">
                <input
                  type="checkbox"
                  name="events"
                  value={e.id}
                  defaultChecked={r?.events.includes(e.id)}
                  className="accent-[#b59a75]"
                />
                {e.name}
              </label>
            ))}
          </span>
        </label>
        <label className="block">
          <span className="text-xs font-medium uppercase tracking-wider text-muted">Dietary requirements</span>
          <input name="dietary" defaultValue={r?.dietary ?? ""} className={inputCls} />
        </label>
        <label className="block">
          <span className="text-xs font-medium uppercase tracking-wider text-muted">Allergies</span>
          <input name="allergies" defaultValue={r?.allergies ?? ""} className={inputCls} />
        </label>
        <label className="block sm:col-span-2">
          <span className="text-xs font-medium uppercase tracking-wider text-muted">Accessibility needs</span>
          <input name="accessibility" defaultValue={r?.accessibility ?? ""} className={inputCls} />
        </label>
        <label className="block">
          <span className="text-xs font-medium uppercase tracking-wider text-muted">Song request</span>
          <input name="songRequest" defaultValue={r?.songRequest ?? ""} className={inputCls} />
        </label>
        <label className="block">
          <span className="text-xs font-medium uppercase tracking-wider text-muted">Message</span>
          <input name="message" defaultValue={r?.message ?? ""} className={inputCls} />
        </label>
      </div>
      {error ? <p role="alert" className="mt-3 text-sm text-[#7a2e22]">{error}</p> : null}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-dark px-5 py-2.5 text-sm text-white transition-opacity hover:opacity-85 disabled:opacity-50"
        >
          {pending ? "Saving…" : "Save RSVP"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-line px-5 py-2.5 text-sm transition-colors hover:border-champagne"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
