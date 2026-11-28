"use client";

import { motion } from "framer-motion";
import { ExternalLink, Gift, Plane } from "lucide-react";
import { WEDDING } from "@/config/wedding";
import { EDITORIAL_REVEAL } from "@/animations/presets";

/**
 * Registry — external links only, all configurable from WEDDING.registry.
 * The registry list is currently empty, so the no-gifts message from config
 * is shown and the honeymoon-fund link appears ONLY when configured.
 * Never implies a gift is required; never collects payment-card details.
 */
export default function Registry() {
  const { message, links, honeymoonFundUrl } = WEDDING.registry;

  return (
    <section id="registry" aria-labelledby="registry-heading" className="bg-paper-deep px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <motion.div {...EDITORIAL_REVEAL} className="mx-auto max-w-3xl text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-line bg-paper text-champagne">
            <Gift className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.3em] text-champagne">
            Gifts
          </p>
          <h2
            id="registry-heading"
            className="mt-4 font-display text-4xl leading-[1.1] text-ink sm:text-5xl"
          >
            Your Presence Is the Gift
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-ink">{message}</p>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Gifts are entirely optional — being there with us is what matters
            most.
          </p>
        </motion.div>

        {links.length > 0 && (
          <motion.ul
            {...EDITORIAL_REVEAL}
            className="mx-auto mt-12 grid max-w-3xl gap-4 sm:grid-cols-2"
          >
            {links.map((link) => (
              <li key={link.url}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 border border-line bg-paper px-6 py-5 text-left transition-colors hover:border-champagne focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne"
                >
                  <span className="font-display text-xl text-ink">{link.label}</span>
                  <ExternalLink
                    className="h-5 w-5 shrink-0 text-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-champagne"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </motion.ul>
        )}

        {honeymoonFundUrl ? (
          <motion.div {...EDITORIAL_REVEAL} className="mt-10 text-center">
            <a
              href={honeymoonFundUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-ink bg-ink px-8 py-3.5 font-mono text-[12px] uppercase tracking-[0.2em] text-paper transition-colors hover:bg-champagne hover:border-champagne focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne"
            >
              <Plane className="h-4 w-4" aria-hidden="true" />
              Contribute to our honeymoon
            </a>
          </motion.div>
        ) : (
          links.length === 0 && (
            <p className="mt-10 text-center text-sm italic text-muted">
              Registry links will appear here once the couple adds them.
            </p>
          )
        )}
      </div>
    </section>
  );
}
