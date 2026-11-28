"use client";

/**
 * RSVP — elegant, mobile-friendly multi-step form.
 *
 * Flow: invitation code → verify → guest name + party size → attending →
 * event choices → meal → dietary / allergies / accessibility / song /
 * message → review → submit → confirmation ONLY after the API confirms
 * the write. Update flow via ?token= (prefills the stored response).
 *
 * No envelope, no wax seal, no invitation intro — the form is the section.
 * Party size is enforced in the UI and re-enforced on the server.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Copy, Loader2 } from "lucide-react";
import { WEDDING } from "@/config/wedding";
import {
  EASE_REFINED,
  EDITORIAL_REVEAL,
  usePrefersReducedMotion,
} from "@/animations/presets";
import type { RsvpPayload } from "@/types";

const MEAL_OPTIONS = [
  { id: "beef", label: "Beef" },
  { id: "chicken", label: "Chicken" },
  { id: "fish", label: "Fish" },
  { id: "vegetarian", label: "Vegetarian" },
  { id: "vegan", label: "Vegan" },
] as const;

type Step = "code" | "details" | "events" | "meal" | "extras" | "review" | "success";

interface FormState {
  code: string;
  name: string;
  email: string;
  attending: "yes" | "no" | "";
  events: string[];
  guests: number;
  plusOneName: string;
  meal: string;
  dietary: string;
  allergies: string;
  accessibility: string;
  songRequest: string;
  message: string;
}

interface GuestInfo {
  name: string;
  partySize: number;
}

interface SuccessInfo {
  updateToken: string;
  submittedAt: string;
  isUpdate: boolean;
}

const EMPTY_FORM: FormState = {
  code: "",
  name: "",
  email: "",
  attending: "",
  events: [],
  guests: 1,
  plusOneName: "",
  meal: "",
  dietary: "",
  allergies: "",
  accessibility: "",
  songRequest: "",
  message: "",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Rsvp({ initialToken }: { initialToken?: string }) {
  const reduced = usePrefersReducedMotion();
  const [step, setStep] = useState<Step>("code");
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [guest, setGuest] = useState<GuestInfo | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [codeChecking, setCodeChecking] = useState(false);
  const [tokenLoading, setTokenLoading] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [isUpdate, setIsUpdate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SuccessInfo | null>(null);
  const [copied, setCopied] = useState(false);
  const tokenLoaded = useRef(false);

  // Update flow: ?token= in the URL (or the initialToken prop from the
  // standalone /rsvp page) loads the stored response and skips the code step.
  useEffect(() => {
    if (tokenLoaded.current) return;
    tokenLoaded.current = true;
    const token =
      initialToken ??
      (typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("token") ?? undefined
        : undefined);
    if (!token) return;
    setTokenLoading(true);
    fetch(`/api/rsvp?token=${encodeURIComponent(token)}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.ok) throw new Error(data?.error ?? "Invalid update link.");
        const r = data.response as RsvpPayload & { updateToken: string };
        setForm({
          code: r.code,
          name: r.name,
          email: r.email,
          attending: r.attending,
          events: r.events ?? [],
          guests: Math.max(1, r.guests ?? 1),
          plusOneName: r.plusOneName ?? "",
          meal: r.meal ?? "",
          dietary: r.dietary ?? "",
          allergies: r.allergies ?? "",
          accessibility: r.accessibility ?? "",
          songRequest: r.songRequest ?? "",
          message: r.message ?? "",
        });
        setGuest(
          data.guest ?? { name: r.name, partySize: Math.max(1, r.guests ?? 1) },
        );
        setIsUpdate(true);
        setStep("details");
      })
      .catch((err: Error) => {
        setTokenError(err.message || "That update link didn't work — please enter your invitation code instead.");
        setStep("code");
      })
      .finally(() => setTokenLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visibleSteps = useMemo(() => {
    const base: { id: Step; label: string }[] = [
      { id: "code", label: "Invitation" },
      { id: "details", label: "Your details" },
    ];
    if (form.attending === "yes") {
      base.push({ id: "events", label: "Events" }, { id: "meal", label: "Meal" });
    }
    base.push({ id: "extras", label: "Extra details" }, { id: "review", label: "Review" });
    return base;
  }, [form.attending]);

  const stepIndex = visibleSteps.findIndex((s) => s.id === step);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
  }

  function focusFirstError(errs: Record<string, string>) {
    const first = Object.keys(errs)[0];
    if (!first) return;
    const el = document.getElementById(`rsvp-${first}`);
    el?.focus();
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    const code = form.code.trim();
    if (!code) {
      const errs = { code: "Please enter your invitation code." };
      setErrors(errs);
      focusFirstError(errs);
      return;
    }
    setCodeChecking(true);
    setErrors({});
    try {
      const res = await fetch(`/api/rsvp?code=${encodeURIComponent(code)}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        const errs = {
          code:
            data?.error ??
            "We couldn't find that invitation code. Please check it and try again.",
        };
        setErrors(errs);
        focusFirstError(errs);
        return;
      }
      setGuest({ name: data.name, partySize: data.partySize });
      setForm((f) => ({ ...f, code: code.toUpperCase(), name: f.name || data.name }));
      setStep("details");
    } catch {
      const errs = { code: "We couldn't check that code just now. Please try again." };
      setErrors(errs);
      focusFirstError(errs);
    } finally {
      setCodeChecking(false);
    }
  }

  function validateDetails(): boolean {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Your name is required.";
    if (!form.email.trim()) errs.email = "Your email is required.";
    else if (!EMAIL_RE.test(form.email.trim()))
      errs.email = "Enter a valid email address.";
    if (!form.attending) errs.attending = "Please tell us whether you can come.";
    if (!guest) errs.code = "Please verify your invitation code first.";
    else if (form.guests > guest.partySize)
      errs.guests = `Your invitation covers ${guest.partySize} ${guest.partySize === 1 ? "guest" : "guests"}.`;
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      focusFirstError(errs);
      return false;
    }
    return true;
  }

  function goFromDetails() {
    if (!validateDetails()) return;
    setStep(form.attending === "yes" ? "events" : "extras");
  }

  function validateEvents(): boolean {
    if (form.events.length === 0) {
      const errs = { events: "Please choose at least one event you'd like to join." };
      setErrors(errs);
      focusFirstError(errs);
      return false;
    }
    return true;
  }

  function validateMeal(): boolean {
    if (!form.meal) {
      const errs = { meal: "Please choose a meal option." };
      setErrors(errs);
      focusFirstError(errs);
      return false;
    }
    return true;
  }

  function buildPayload(): RsvpPayload {
    return {
      code: form.code.trim().toUpperCase(),
      name: form.name.trim(),
      email: form.email.trim(),
      attending: form.attending as "yes" | "no",
      events: form.attending === "yes" ? form.events : [],
      guests: form.attending === "yes" ? form.guests : 1,
      plusOneName:
        form.attending === "yes" && form.guests > 1 && form.plusOneName.trim()
          ? form.plusOneName.trim()
          : undefined,
      meal: form.attending === "yes" ? form.meal : undefined,
      dietary: form.dietary.trim() || undefined,
      allergies: form.allergies.trim() || undefined,
      accessibility: form.accessibility.trim() || undefined,
      songRequest: form.songRequest.trim() || undefined,
      message: form.message.trim() || undefined,
    };
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        if (data?.errors && typeof data.errors === "object") {
          const errs = data.errors as Record<string, string>;
          setErrors(errs);
          if (errs.code) setStep("code");
          else if (errs.name || errs.email || errs.attending || errs.guests) setStep("details");
          else if (errs.events) setStep("events");
          else if (errs.meal) setStep("meal");
          focusFirstError(errs);
        } else {
          setSubmitError(
            data?.error ??
              "We couldn't save your RSVP just now. Please try again — your answers are still here.",
          );
        }
        return;
      }
      setSuccess({
        updateToken: data.updateToken,
        submittedAt: data.submittedAt,
        isUpdate: Boolean(data.isUpdate),
      });
      setStep("success");
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    } catch {
      setSubmitError(
        "We couldn't reach the server. Please check your connection and try again — your answers are still here.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function toggleEvent(id: string) {
    set(
      "events",
      form.events.includes(id)
        ? form.events.filter((x) => x !== id)
        : [...form.events, id],
    );
  }

  function changeAttending(value: "yes" | "no") {
    setForm((f) => ({
      ...f,
      attending: value,
      events: value === "no" ? [] : f.events,
      meal: value === "no" ? "" : f.meal,
    }));
    setErrors((e) => {
      const next = { ...e };
      delete next.attending;
      return next;
    });
  }

  const updateUrl =
    typeof window !== "undefined" && success
      ? `${window.location.origin}/rsvp?token=${success.updateToken}`
      : "";

  async function copyUpdateLink() {
    try {
      await navigator.clipboard.writeText(updateUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard unavailable — the link is selectable text */
    }
  }

  const panel = (children: React.ReactNode, key: string) =>
    reduced ? (
      <div key={key}>{children}</div>
    ) : (
      <motion.div
        key={key}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: EASE_REFINED }}
      >
        {children}
      </motion.div>
    );

  const inputCls =
    "mt-2 w-full min-h-12 rounded-none border border-line bg-white px-4 py-3 text-base text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink";
  const labelCls = "block text-xs font-semibold uppercase tracking-[0.18em] text-muted";
  const errorCls = "mt-1.5 text-sm font-medium text-red-700";
  const btnPrimary =
    "inline-flex min-h-12 items-center justify-center gap-2 bg-ink px-8 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-paper transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";
  const btnGhost =
    "inline-flex min-h-12 items-center justify-center gap-2 border border-line bg-transparent px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <section id="rsvp" aria-labelledby="rsvp-heading" className="mx-auto w-full max-w-3xl px-5 py-16 sm:py-24">
      <motion.div {...(reduced ? {} : EDITORIAL_REVEAL)} className="text-center">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-champagne">RSVP</p>
        <h2 id="rsvp-heading" className="mt-3 font-display text-4xl leading-tight text-ink sm:text-5xl">
          Will you be there?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted">
          {WEDDING.couple.full} would love to celebrate with you in London on{" "}
          {WEDDING.dateLabel}. Kindly reply with your invitation code below.
        </p>
      </motion.div>

      {step !== "success" && stepIndex >= 0 && (
        <div className="mt-10" aria-label="RSVP progress">
          <p className="text-center font-mono text-xs uppercase tracking-[0.2em] text-muted">
            Step {stepIndex + 1} of {visibleSteps.length} — {visibleSteps[stepIndex]?.label}
          </p>
          <div className="mt-3 flex gap-1.5" aria-hidden="true">
            {visibleSteps.map((s, i) => (
              <div
                key={s.id}
                className={`h-1 flex-1 rounded-full ${i <= stepIndex ? "bg-champagne" : "bg-line"}`}
              />
            ))}
          </div>
        </div>
      )}

      <div className="mt-10">
        {tokenLoading && (
          <div className="flex items-center justify-center gap-3 py-16 text-muted">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            <p>Loading your RSVP…</p>
          </div>
        )}

        {!tokenLoading && step === "code" && panel(
          <form onSubmit={verifyCode} noValidate className="mx-auto max-w-lg">
            {tokenError && (
              <p role="alert" className="mb-6 border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-700">
                {tokenError}
              </p>
            )}
            <label htmlFor="rsvp-code" className={labelCls}>
              Invitation code
            </label>
            <input
              id="rsvp-code"
              type="text"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="ME-2026-001"
              value={form.code}
              onChange={(e) => set("code", e.target.value.toUpperCase())}
              aria-invalid={Boolean(errors.code)}
              aria-describedby={errors.code ? "rsvp-code-error" : undefined}
              className={`${inputCls} font-mono uppercase tracking-[0.12em]`}
            />
            {errors.code && (
              <p id="rsvp-code-error" role="alert" className={errorCls}>
                {errors.code}
              </p>
            )}
            <p className="mt-2 text-sm text-muted">
              You&apos;ll find the code on your invitation.
            </p>
            <button type="submit" disabled={codeChecking} className={`${btnPrimary} mt-6 w-full sm:w-auto`}>
              {codeChecking ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking…
                </>
              ) : (
                <>
                  Continue <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>,
          "code",
        )}

        {!tokenLoading && step === "details" && guest && panel(
          <form
            onSubmit={(e) => {
              e.preventDefault();
              goFromDetails();
            }}
            noValidate
            className="mx-auto max-w-lg"
          >
            <p className="border border-line bg-paper-deep/60 px-4 py-3 text-center text-sm text-ink">
              Welcome, <span className="font-semibold">{guest.name}</span> — your
              invitation covers {guest.partySize}{" "}
              {guest.partySize === 1 ? "guest" : "guests"}.
              {isUpdate && " You're updating an earlier reply."}
            </p>

            <div className="mt-6">
              <label htmlFor="rsvp-name" className={labelCls}>
                Your name *
              </label>
              <input
                id="rsvp-name"
                type="text"
                autoComplete="name"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "rsvp-name-error" : undefined}
                className={inputCls}
              />
              {errors.name && (
                <p id="rsvp-name-error" role="alert" className={errorCls}>{errors.name}</p>
              )}
            </div>

            <div className="mt-6">
              <label htmlFor="rsvp-email" className={labelCls}>
                Email *
              </label>
              <input
                id="rsvp-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "rsvp-email-error" : undefined}
                className={inputCls}
              />
              {errors.email && (
                <p id="rsvp-email-error" role="alert" className={errorCls}>{errors.email}</p>
              )}
              <p className="mt-2 text-sm text-muted">
                We&apos;ll only use this for your RSVP — nothing else.
              </p>
            </div>

            <fieldset className="mt-8">
              <legend className={labelCls}>Will you be attending? *</legend>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Attendance">
                {(
                  [
                    { value: "yes", title: "Joyfully accepts", sub: "We can't wait to see you." },
                    { value: "no", title: "Regretfully declines", sub: "You'll be missed." },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={form.attending === opt.value}
                    onClick={() => changeAttending(opt.value)}
                    className={`min-h-16 rounded-none border px-4 py-4 text-left transition-colors ${
                      form.attending === opt.value
                        ? "border-ink bg-ink text-paper"
                        : "border-line bg-white text-ink hover:border-ink"
                    }`}
                  >
                    <span className="block font-display text-lg leading-snug">{opt.title}</span>
                    <span className={`mt-1 block text-sm ${form.attending === opt.value ? "text-paper/80" : "text-muted"}`}>
                      {opt.sub}
                    </span>
                  </button>
                ))}
              </div>
              {errors.attending && (
                <p id="rsvp-attending-error" role="alert" className={errorCls}>{errors.attending}</p>
              )}
            </fieldset>

            {form.attending === "yes" && guest.partySize > 1 && (
              <div className="mt-8">
                <span className={labelCls} id="rsvp-guests-label">
                  Guests attending
                </span>
                <div className="mt-3 flex items-center gap-4" role="group" aria-labelledby="rsvp-guests-label">
                  <button
                    type="button"
                    aria-label="One fewer guest"
                    disabled={form.guests <= 1}
                    onClick={() => set("guests", Math.max(1, form.guests - 1))}
                    className="flex min-h-12 min-w-12 items-center justify-center border border-line bg-white text-xl text-ink disabled:opacity-40"
                  >
                    −
                  </button>
                  <span className="min-w-24 text-center font-display text-xl text-ink" aria-live="polite">
                    {form.guests} {form.guests === 1 ? "guest" : "guests"}
                  </span>
                  <button
                    type="button"
                    aria-label="One more guest"
                    disabled={form.guests >= guest.partySize}
                    onClick={() => set("guests", Math.min(guest.partySize, form.guests + 1))}
                    className="flex min-h-12 min-w-12 items-center justify-center border border-line bg-white text-xl text-ink disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
                <p className="mt-2 text-sm text-muted">
                  Your invitation covers up to {guest.partySize} guests.
                </p>
                {errors.guests && (
                  <p id="rsvp-guests-error" role="alert" className={errorCls}>{errors.guests}</p>
                )}
                {form.guests > 1 && (
                  <div className="mt-5">
                    <label htmlFor="rsvp-plusOneName" className={labelCls}>
                      Name of your plus-one
                    </label>
                    <input
                      id="rsvp-plusOneName"
                      type="text"
                      autoComplete="off"
                      value={form.plusOneName}
                      onChange={(e) => set("plusOneName", e.target.value)}
                      aria-invalid={Boolean(errors.plusOneName)}
                      aria-describedby={errors.plusOneName ? "rsvp-plusOneName-error" : undefined}
                      className={inputCls}
                    />
                    {errors.plusOneName && (
                      <p id="rsvp-plusOneName-error" role="alert" className={errorCls}>{errors.plusOneName}</p>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <button type="button" onClick={() => setStep("code")} className={btnGhost}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Back
              </button>
              <button type="submit" className={btnPrimary}>
                Continue <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>,
          "details",
        )}

        {!tokenLoading && step === "events" && panel(
          <div className="mx-auto max-w-lg">
            <h3 className="font-display text-2xl text-ink">Which events will you join?</h3>
            <p className="mt-2 text-sm text-muted">
              Tick every part of the weekend you&apos;d like to attend.
            </p>
            <div className="mt-6 space-y-3" role="group" aria-label="Events">
              {WEDDING.events.map((ev) => {
                const checked = form.events.includes(ev.id);
                return (
                  <button
                    key={ev.id}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => toggleEvent(ev.id)}
                    className={`flex min-h-16 w-full items-start gap-3 border px-4 py-3 text-left transition-colors ${
                      checked ? "border-ink bg-paper-deep/70" : "border-line bg-white hover:border-ink"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center border ${
                        checked ? "border-ink bg-ink text-paper" : "border-line bg-white"
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <span>
                      <span className="block font-display text-lg leading-snug text-ink">{ev.name}</span>
                      <span className="mt-0.5 block text-sm text-muted">
                        {ev.day}, {ev.date} · {ev.venue}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            {errors.events && (
              <p id="rsvp-events-error" role="alert" className={errorCls}>{errors.events}</p>
            )}
            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <button type="button" onClick={() => setStep("details")} className={btnGhost}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Back
              </button>
              <button
                type="button"
                onClick={() => {
                  if (validateEvents()) setStep("meal");
                }}
                className={btnPrimary}
              >
                Continue <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>,
          "events",
        )}

        {!tokenLoading && step === "meal" && panel(
          <div className="mx-auto max-w-lg">
            <h3 className="font-display text-2xl text-ink">Your meal choice</h3>
            <p className="mt-2 text-sm text-muted">
              One choice per guest, please — tell us about dietary needs on the next step.
            </p>
            <div className="mt-6 space-y-3" role="radiogroup" aria-label="Meal choice">
              {MEAL_OPTIONS.map((opt) => {
                const checked = form.meal === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={checked}
                    onClick={() => set("meal", opt.id)}
                    className={`flex min-h-14 w-full items-center gap-3 border px-4 py-3 text-left transition-colors ${
                      checked ? "border-ink bg-paper-deep/70" : "border-line bg-white hover:border-ink"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        checked ? "border-ink" : "border-line"
                      }`}
                    >
                      {checked && <span className="h-2.5 w-2.5 rounded-full bg-ink" />}
                    </span>
                    <span className="font-display text-lg text-ink">{opt.label}</span>
                  </button>
                );
              })}
            </div>
            {errors.meal && (
              <p id="rsvp-meal-error" role="alert" className={errorCls}>{errors.meal}</p>
            )}
            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <button type="button" onClick={() => setStep("events")} className={btnGhost}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Back
              </button>
              <button
                type="button"
                onClick={() => {
                  if (validateMeal()) setStep("extras");
                }}
                className={btnPrimary}
              >
                Continue <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>,
          "meal",
        )}

        {!tokenLoading && step === "extras" && panel(
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setStep("review");
            }}
            noValidate
            className="mx-auto max-w-lg"
          >
            <h3 className="font-display text-2xl text-ink">A few more details</h3>
            <p className="mt-2 text-sm text-muted">
              All optional — but please do tell us about allergies and access needs so we can look after you.
            </p>

            {form.attending === "yes" && (
              <>
                <div className="mt-6">
                  <label htmlFor="rsvp-dietary" className={labelCls}>
                    Dietary restrictions
                  </label>
                  <input
                    id="rsvp-dietary"
                    type="text"
                    placeholder="e.g. Vegetarian, halal, gluten-free"
                    value={form.dietary}
                    onChange={(e) => set("dietary", e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="mt-6">
                  <label htmlFor="rsvp-allergies" className={labelCls}>
                    Allergies
                  </label>
                  <input
                    id="rsvp-allergies"
                    type="text"
                    placeholder="e.g. Nuts, dairy"
                    value={form.allergies}
                    onChange={(e) => set("allergies", e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="mt-6">
                  <label htmlFor="rsvp-accessibility" className={labelCls}>
                    Accessibility needs
                  </label>
                  <input
                    id="rsvp-accessibility"
                    type="text"
                    placeholder="e.g. Step-free seating, hearing loop"
                    value={form.accessibility}
                    onChange={(e) => set("accessibility", e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="mt-6">
                  <label htmlFor="rsvp-songRequest" className={labelCls}>
                    Song request
                  </label>
                  <input
                    id="rsvp-songRequest"
                    type="text"
                    placeholder="A song that will get you dancing"
                    value={form.songRequest}
                    onChange={(e) => set("songRequest", e.target.value)}
                    className={inputCls}
                  />
                </div>
              </>
            )}

            <div className="mt-6">
              <label htmlFor="rsvp-message" className={labelCls}>
                {form.attending === "yes" ? "A message for the couple (optional)" : "A message for the couple"}
              </label>
              <textarea
                id="rsvp-message"
                rows={4}
                placeholder={
                  form.attending === "yes"
                    ? "Anything you'd like Maher & Elara to know…"
                    : "Send your love and best wishes…"
                }
                value={form.message}
                onChange={(e) => set("message", e.target.value)}
                className={`${inputCls} resize-y`}
              />
            </div>

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => setStep(form.attending === "yes" ? "meal" : "details")}
                className={btnGhost}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Back
              </button>
              <button type="submit" className={btnPrimary}>
                Review your reply <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>,
          "extras",
        )}

        {!tokenLoading && step === "review" && guest && panel(
          <form onSubmit={submit} noValidate className="mx-auto max-w-lg">
            <h3 className="font-display text-2xl text-ink">Please check your reply</h3>
            <p className="mt-2 text-sm text-muted">
              Make sure everything is right — you can change anything before sending.
            </p>

            <dl className="mt-6 divide-y divide-line border-y border-line">
              <div className="flex items-start justify-between gap-4 py-4">
                <div>
                  <dt className={labelCls}>Guest</dt>
                  <dd className="mt-1 text-base text-ink">
                    {form.name} · {form.email}
                  </dd>
                  <dd className="mt-0.5 text-sm text-muted">
                    Invitation {form.code} — {guest.partySize} {guest.partySize === 1 ? "guest" : "guests"} invited
                  </dd>
                </div>
                <button type="button" onClick={() => setStep("details")} className="shrink-0 text-sm font-semibold text-champagne underline underline-offset-4">
                  Change
                </button>
              </div>
              <div className="flex items-start justify-between gap-4 py-4">
                <div>
                  <dt className={labelCls}>Attending</dt>
                  <dd className="mt-1 text-base text-ink">
                    {form.attending === "yes"
                      ? `Yes — ${form.guests} ${form.guests === 1 ? "guest" : "guests"}${form.plusOneName ? ` (with ${form.plusOneName})` : ""}`
                      : "Unable to attend"}
                  </dd>
                </div>
                <button type="button" onClick={() => setStep("details")} className="shrink-0 text-sm font-semibold text-champagne underline underline-offset-4">
                  Change
                </button>
              </div>
              {form.attending === "yes" && (
                <>
                  <div className="flex items-start justify-between gap-4 py-4">
                    <div>
                      <dt className={labelCls}>Events</dt>
                      <dd className="mt-1 text-base text-ink">
                        {form.events
                          .map((id) => WEDDING.events.find((e) => e.id === id)?.name ?? id)
                          .join(", ")}
                      </dd>
                    </div>
                    <button type="button" onClick={() => setStep("events")} className="shrink-0 text-sm font-semibold text-champagne underline underline-offset-4">
                      Change
                    </button>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-4">
                    <div>
                      <dt className={labelCls}>Meal</dt>
                      <dd className="mt-1 text-base text-ink">
                        {MEAL_OPTIONS.find((m) => m.id === form.meal)?.label ?? form.meal}
                      </dd>
                    </div>
                    <button type="button" onClick={() => setStep("meal")} className="shrink-0 text-sm font-semibold text-champagne underline underline-offset-4">
                      Change
                    </button>
                  </div>
                </>
              )}
              {(form.dietary || form.allergies || form.accessibility || form.songRequest || form.message) && (
                <div className="flex items-start justify-between gap-4 py-4">
                  <div>
                    <dt className={labelCls}>Extra details</dt>
                    <dd className="mt-1 space-y-1 text-base text-ink">
                      {form.dietary && <p>Dietary: {form.dietary}</p>}
                      {form.allergies && <p>Allergies: {form.allergies}</p>}
                      {form.accessibility && <p>Accessibility: {form.accessibility}</p>}
                      {form.songRequest && <p>Song request: {form.songRequest}</p>}
                      {form.message && <p>Message: {form.message}</p>}
                    </dd>
                  </div>
                  <button type="button" onClick={() => setStep("extras")} className="shrink-0 text-sm font-semibold text-champagne underline underline-offset-4">
                    Change
                  </button>
                </div>
              )}
            </dl>

            {submitError && (
              <p role="alert" className="mt-6 border border-red-700/30 bg-red-50 px-4 py-3 text-sm text-red-700">
                {submitError}
              </p>
            )}

            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <button type="button" onClick={() => setStep("extras")} className={btnGhost}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Back
              </button>
              <button type="submit" disabled={submitting} className={btnPrimary}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Sending…
                  </>
                ) : isUpdate ? (
                  "Update my RSVP"
                ) : (
                  "Send my RSVP"
                )}
              </button>
            </div>
          </form>,
          "review",
        )}

        {step === "success" && success && panel(
          <div className="mx-auto max-w-lg text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-champagne bg-paper-deep/60 text-champagne">
              <Check className="h-7 w-7" aria-hidden="true" />
            </span>
            <h3 className="mt-6 font-display text-3xl text-ink sm:text-4xl">
              Thank you, {form.name.split(" ")[0]}!
            </h3>
            <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted">
              {success.isUpdate
                ? "Your RSVP has been updated — thank you for letting us know."
                : form.attending === "yes"
                  ? "Your RSVP has been received. We can't wait to celebrate with you in London."
                  : "Your reply has been received. You'll be missed — thank you for letting us know."}
            </p>

            {form.attending === "yes" && form.events.length > 0 && (
              <div className="mt-8 border border-line bg-white px-5 py-5 text-left">
                <p className={labelCls}>Add to your calendar</p>
                <ul className="mt-3 space-y-2">
                  {form.events.map((id) => {
                    const ev = WEDDING.events.find((e) => e.id === id);
                    if (!ev) return null;
                    return (
                      <li key={id} className="flex items-center justify-between gap-3 text-sm">
                        <span className="text-ink">
                          {ev.name} — {ev.day}, {ev.date}
                        </span>
                        <a
                          href={`/api/ics?event=${ev.id}`}
                          className="shrink-0 font-semibold text-champagne underline underline-offset-4"
                        >
                          Add (.ics)
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <div className="mt-8 border border-line bg-paper-deep/60 px-5 py-5 text-left">
              <p className={labelCls}>Need to change anything?</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Save this link — it lets you update your reply any time.
              </p>
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={updateUrl}
                  aria-label="Your personal RSVP update link"
                  onFocus={(e) => e.target.select()}
                  className="min-w-0 flex-1 border border-line bg-white px-3 py-2.5 font-mono text-xs text-ink"
                />
                <button
                  type="button"
                  onClick={copyUpdateLink}
                  className="inline-flex min-h-11 shrink-0 items-center gap-1.5 border border-ink px-3 py-2 text-xs font-semibold uppercase tracking-wider text-ink"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          </div>,
          "success",
        )}
      </div>
    </section>
  );
}
