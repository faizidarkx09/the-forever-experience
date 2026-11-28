"use client";

import { useActionState } from "react";
import { WEDDING } from "@/config/wedding";
import { loginAction } from "./actions";

export default function LoginForm({ notConfigured }: { notConfigured: boolean }) {
  const [state, action, pending] = useActionState(loginAction, { ok: false });

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-8 text-ink">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
        <p className="text-center font-mono text-[11px] uppercase tracking-[0.22em] text-champagne">
          The Forever Experience
        </p>
        <h1 className="mt-2 text-center font-display text-3xl">Admin</h1>
        <p className="mt-1 text-center text-sm text-muted">
          {WEDDING.couple.full} · {WEDDING.dateLabel}
        </p>

        {notConfigured ? (
          <div role="alert" className="mt-6 rounded-xl border border-[#c98a7d] bg-[#fdf3f1] px-4 py-3 text-sm leading-relaxed text-[#7a2e22]">
            Admin access is not configured. Set <code className="font-mono text-xs">ADMIN_PASSWORD</code> in
            <code className="font-mono text-xs"> .env.local</code> (or in Vercel) and restart the app.
            See README.md.
          </div>
        ) : (
          <form action={action} className="mt-6">
            <label className="block">
              <span className="text-xs font-medium uppercase tracking-wider text-muted">Admin password</span>
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter the admin password"
                className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2.5 text-sm outline-none placeholder:text-muted focus:border-champagne"
              />
            </label>
            {state.error ? (
              <p role="alert" className="mt-3 text-sm text-[#7a2e22]">{state.error}</p>
            ) : null}
            <button
              type="submit"
              disabled={pending}
              className="mt-4 w-full rounded-full bg-dark px-5 py-2.5 text-sm text-white transition-opacity hover:opacity-85 disabled:opacity-50"
            >
              {pending ? "Checking…" : "Log in"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs leading-relaxed text-muted">
          Demo-grade password gate — not production authentication. The session
          lasts 1 day. Never share the admin password.
        </p>
        <p className="mt-2 text-center text-xs">
          <a href="/" className="underline underline-offset-2 hover:text-champagne">
            Back to the wedding site
          </a>
        </p>
      </div>
    </div>
  );
}
