"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Accessibility,
  Car,
  Mail,
  MapPin,
  Navigation,
  TrainFront,
} from "lucide-react";
import { WEDDING } from "@/config/wedding";
import {
  EDITORIAL_REVEAL,
  IMAGE_REVEAL,
  STAGGER,
  usePrefersReducedMotion,
} from "@/animations/presets";

/**
 * Image reveal (Preset B) done safely: the clip-path lives on a CHILD
 * element while the observed parent stays unclipped, so the scroll
 * observer and the image's lazy loading can both fire. A clip-path on
 * the observed element itself can deadlock both (proven on Éternel).
 */
export function ImageReveal({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = usePrefersReducedMotion();
  if (reduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      variants={STAGGER.container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      className={className}
    >
      <motion.div
        variants={{
          hidden: IMAGE_REVEAL.initial,
          show: {
            ...IMAGE_REVEAL.whileInView,
            transition: IMAGE_REVEAL.transition,
          },
        }}
        className="h-full w-full"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export default function Venue() {
  const reduced = usePrefersReducedMotion();
  const v = WEDDING.venue;

  return (
    <section
      id="venue"
      aria-labelledby="venue-heading"
      className="bg-paper-deep px-5 py-20 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-12 md:grid-cols-2 md:gap-16">
          <motion.div {...(reduced ? {} : EDITORIAL_REVEAL)}>
            <p className="font-mono text-xs tracking-[0.22em] text-champagne uppercase">
              The Venue
            </p>
            <h2
              id="venue-heading"
              className="mt-4 font-display text-4xl leading-[1.05] font-medium text-ink sm:text-5xl"
            >
              {v.name}
            </h2>
            <p className="mt-4 flex items-start gap-2 text-base leading-relaxed text-muted sm:text-lg">
              <MapPin
                aria-hidden="true"
                className="mt-1 h-5 w-5 shrink-0 text-champagne"
              />
              <span>{v.address}</span>
            </p>
            <p className="mt-4 text-base leading-relaxed text-muted">
              {v.description}
            </p>

            <a
              href={v.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full border border-ink bg-ink px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <Navigation aria-hidden="true" className="h-4 w-4" />
              Get directions on Google Maps
            </a>

            <dl className="mt-10 space-y-6 border-t border-line pt-8">
              <div className="flex items-start gap-4">
                <TrainFront
                  aria-hidden="true"
                  className="mt-0.5 h-6 w-6 shrink-0 text-champagne"
                />
                <div>
                  <dt className="font-display text-lg font-medium text-ink">
                    Getting here
                  </dt>
                  <dd className="mt-1 text-[0.95rem] leading-relaxed text-muted">
                    Fly into Heathrow, Gatwick or London City, then take the
                    train or Tube into central London. The nearest Tube
                    station is a five-minute walk from the venue, and the
                    venue is easy to reach by taxi from any central station.
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Car
                  aria-hidden="true"
                  className="mt-0.5 h-6 w-6 shrink-0 text-champagne"
                />
                <div>
                  <dt className="font-display text-lg font-medium text-ink">
                    Parking
                  </dt>
                  <dd className="mt-1 text-[0.95rem] leading-relaxed text-muted">
                    The venue has limited valet parking. We recommend public
                    transport or a taxi — please allow extra time on Saturday
                    evening.
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Accessibility
                  aria-hidden="true"
                  className="mt-0.5 h-6 w-6 shrink-0 text-champagne"
                />
                <div>
                  <dt className="font-display text-lg font-medium text-ink">
                    Accessibility
                  </dt>
                  <dd className="mt-1 text-[0.95rem] leading-relaxed text-muted">
                    Step-free access throughout the venue, with an accessible
                    toilet on the ground floor. A hearing loop is available
                    on request for the ceremony — please tell us in your RSVP
                    if you need anything arranged.
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Mail
                  aria-hidden="true"
                  className="mt-0.5 h-6 w-6 shrink-0 text-champagne"
                />
                <div>
                  <dt className="font-display text-lg font-medium text-ink">
                    Questions about the venue?
                  </dt>
                  <dd className="mt-1 text-[0.95rem] leading-relaxed text-muted">
                    Write to us at{" "}
                    <a
                      href={`mailto:${WEDDING.contact.coupleEmail}`}
                      className="font-semibold text-ink underline underline-offset-2"
                    >
                      {WEDDING.contact.coupleEmail}
                    </a>{" "}
                    and we will help.
                  </dd>
                </div>
              </div>
            </dl>
          </motion.div>

          <div className="space-y-6">
            <ImageReveal className="overflow-hidden rounded-2xl">
              <Image
                src="/images/venue/ballroom.jpg"
                alt="The grand ballroom set for a wedding reception"
                width={1600}
                height={1067}
                loading="eager"
                className="aspect-[4/3] h-auto w-full object-cover"
              />
            </ImageReveal>
            <ImageReveal className="overflow-hidden rounded-2xl">
              <Image
                src="/images/venue/table.jpg"
                alt="Reception table dressed with flowers and candles"
                width={1600}
                height={1067}
                className="aspect-[16/10] h-auto w-full object-cover"
              />
            </ImageReveal>
            <p className="text-sm leading-relaxed text-muted">
              Photography is illustrative of the venue style — the room will
              be dressed for our day.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
