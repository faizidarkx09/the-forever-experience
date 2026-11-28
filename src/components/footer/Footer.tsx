"use client";

/**
 * Footer — monogram, date, a short thank-you, back-to-top and a privacy
 * notice. Elegant and compact; the only interactive element is the
 * back-to-top button (smooth scroll, instant when reduced motion is set).
 */
import { ArrowUp } from "lucide-react";
import { WEDDING } from "@/config/wedding";
import { usePrefersReducedMotion } from "@/animations/presets";

export default function Footer() {
  const reduced = usePrefersReducedMotion();

  function backToTop() {
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <footer className="border-t border-line bg-paper-deep/50 px-5 py-12">
      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
        <p className="font-display text-3xl tracking-wide text-ink" aria-label={WEDDING.couple.full}>
          {WEDDING.couple.monogram}
        </p>
        <p className="mt-3 font-mono text-xs uppercase tracking-[0.25em] text-muted">
          {WEDDING.dateLabel} · {WEDDING.city}
        </p>
        <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
          Thank you for being part of our story. We cannot wait to celebrate
          forever with you.
        </p>
        <button
          type="button"
          onClick={backToTop}
          className="mt-7 inline-flex min-h-11 items-center gap-2 border border-line bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:border-ink"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
          Back to top
        </button>
        <p className="mt-8 max-w-md text-xs leading-relaxed text-muted">
          Your details are only used for this wedding — to manage RSVPs and
          answer your questions. We never share them with anyone else.
        </p>
      </div>
    </footer>
  );
}
