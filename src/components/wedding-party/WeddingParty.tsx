"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { WEDDING } from "@/config/wedding";
import { EDITORIAL_REVEAL } from "@/animations/presets";

/**
 * Wedding party — optional section: renders ONLY when WEDDING.party has
 * entries. Demo entries are flagged demo:true in config and rendered
 * as-is; the intro line marks them as replaceable placeholders.
 */
export default function WeddingParty() {
  const party = WEDDING.party;
  // WEDDING is `as const`, so party.length is the literal 2 here — the
  // truthiness check keeps the section optional if the config is emptied.
  if (!party.length) return null;

  return (
    <section id="party" aria-labelledby="party-heading" className="bg-paper px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <motion.div {...EDITORIAL_REVEAL} className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-champagne">
            The Wedding Party
          </p>
          <h2
            id="party-heading"
            className="mt-4 font-display text-4xl leading-[1.1] text-ink sm:text-5xl"
          >
            The People We Love
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted">
            The two people standing beside us on the day — and the reason we
            met in the first place.
          </p>
          <p className="mt-3 text-sm italic text-muted">
            Placeholder profiles — the couple can replace them with their own
            wedding party.
          </p>
        </motion.div>

        <div className="mx-auto mt-12 grid max-w-4xl gap-10 sm:grid-cols-2 sm:gap-8">
          {party.map((member, i) => (
            <motion.article
              key={member.name}
              {...EDITORIAL_REVEAL}
              transition={{
                ...EDITORIAL_REVEAL.transition,
                delay: i * 0.12,
              }}
              whileHover={{ y: -4 }}
              className="group text-center"
            >
              <div className="relative mx-auto aspect-[3/4] w-full max-w-[420px] overflow-hidden bg-paper-deep">
                <Image
                  src={`/images/party/${member.image}.jpg`}
                  alt={`Portrait of ${member.name}`}
                  width={900}
                  height={1350}
                  sizes="(max-width: 640px) 100vw, 420px"
                  className="h-full w-full object-cover transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-[1.03]"
                />
              </div>
              <h3 className="mt-6 font-display text-2xl leading-tight text-ink sm:text-[1.75rem]">
                {member.name}
              </h3>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.25em] text-champagne">
                {member.role}
              </p>
              <p className="mx-auto mt-3 max-w-[340px] text-[15px] leading-relaxed text-muted">
                {member.intro}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
