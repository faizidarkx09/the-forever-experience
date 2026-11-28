"use client";

/**
 * Contact — renders ONLY the contact details that are actually configured.
 * An entry with no email and no phone renders nothing at all; if nothing
 * is configured, the whole section renders nothing.
 */
import { motion } from "framer-motion";
import { Mail, Phone } from "lucide-react";
import { WEDDING } from "@/config/wedding";
import { EDITORIAL_REVEAL, usePrefersReducedMotion } from "@/animations/presets";

interface ContactEntry {
  name: string;
  role: string;
  email?: string;
  phone?: string;
}

function entries(): ContactEntry[] {
  const list: ContactEntry[] = [];
  const c = WEDDING.contact;
  if (c.coupleEmail) {
    list.push({
      name: `${WEDDING.couple.partnerA} & ${WEDDING.couple.partnerB}`,
      role: "The couple",
      email: c.coupleEmail,
    });
  }
  if (c.planner.email || c.planner.phone) {
    list.push({
      name: c.planner.name,
      role: "Wedding planner",
      email: c.planner.email || undefined,
      phone: c.planner.phone || undefined,
    });
  }
  if (c.coordinator.email || c.coordinator.phone) {
    list.push({
      name: c.coordinator.name,
      role: "Day-of coordinator",
      email: c.coordinator.email || undefined,
      phone: c.coordinator.phone || undefined,
    });
  }
  return list;
}

export default function Contact() {
  const reduced = usePrefersReducedMotion();
  const list = entries();
  if (list.length === 0) return null;

  return (
    <section id="contact" aria-labelledby="contact-heading" className="mx-auto w-full max-w-5xl px-5 py-16 sm:py-24">
      <motion.div {...(reduced ? {} : EDITORIAL_REVEAL)} className="text-center">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-champagne">Contact</p>
        <h2 id="contact-heading" className="mt-3 font-display text-4xl leading-tight text-ink sm:text-5xl">
          Get in touch
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted">
          Questions about the weekend, travel or your invitation? We&apos;d love to hear from you.
        </p>
      </motion.div>

      <motion.div
        {...(reduced ? {} : EDITORIAL_REVEAL)}
        className={`mt-10 grid gap-4 ${
          list.length === 1 ? "mx-auto max-w-md grid-cols-1" : "sm:grid-cols-2 lg:grid-cols-3"
        }`}
      >
        {list.map((entry) => (
          <article
            key={entry.name}
            className="border border-line bg-white px-6 py-7 text-center"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-champagne">
              {entry.role}
            </p>
            <h3 className="mt-2 font-display text-2xl text-ink">{entry.name}</h3>
            <div className="mt-4 space-y-2">
              {entry.email && (
                <p>
                  <a
                    href={`mailto:${entry.email}`}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink underline underline-offset-4 hover:text-champagne"
                  >
                    <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="break-all">{entry.email}</span>
                  </a>
                </p>
              )}
              {entry.phone && (
                <p>
                  <a
                    href={`tel:${entry.phone.replace(/[\s()]/g, "")}`}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink underline underline-offset-4 hover:text-champagne"
                  >
                    <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {entry.phone}
                  </a>
                </p>
              )}
            </div>
          </article>
        ))}
      </motion.div>
    </section>
  );
}
