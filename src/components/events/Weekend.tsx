"use client";

import { motion } from "framer-motion";
import {
  Accessibility,
  CalendarPlus,
  Clock,
  MapPin,
  Navigation,
  Shirt,
  Sun,
} from "lucide-react";
import { WEDDING } from "@/config/wedding";
import { formatTime } from "@/lib/format";
import {
  CARD_HOVER,
  EASE_REFINED,
  EDITORIAL_REVEAL,
  LINE_DRAW,
  STAGGER,
  usePrefersReducedMotion,
} from "@/animations/presets";

const DAY_ORDER = ["Friday", "Saturday", "Sunday"] as const;

export default function Weekend() {
  const reduced = usePrefersReducedMotion();
  const days = DAY_ORDER.map((day) => ({
    day,
    events: WEDDING.events.filter((e) => e.day === day),
  })).filter((g) => g.events.length > 0);

  return (
    <section
      id="weekend"
      aria-labelledby="weekend-heading"
      className="bg-paper px-5 py-20 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          {...(reduced ? {} : EDITORIAL_REVEAL)}
          className="max-w-2xl"
        >
          <p className="font-mono text-xs tracking-[0.22em] text-champagne uppercase">
            The Weekend
          </p>
          <h2
            id="weekend-heading"
            className="mt-4 font-display text-4xl leading-[1.05] font-medium text-ink sm:text-5xl"
          >
            Three days, four moments
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            Everything happens at the venue, so there is no travelling between
            events. Arrive when you like — the details for each moment are
            below.
          </p>
        </motion.div>

        <div className="relative mt-14 sm:mt-16">
          {/* Timeline spine — draws as the section enters view. */}
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-[19px] w-px md:left-1/2 md:-translate-x-1/2"
          >
            <svg
              className="h-full w-px overflow-visible"
              viewBox="0 0 1 1"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <motion.path
                d="M 0.5 0 V 1"
                vectorEffect="non-scaling-stroke"
                stroke="var(--champagne)"
                strokeWidth={2}
                fill="none"
                {...(reduced ? {} : LINE_DRAW)}
              />
            </svg>
          </div>

          <motion.div
            variants={STAGGER.container}
            initial={reduced ? "show" : "hidden"}
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            className="space-y-14"
          >
            {days.map((group) => (
              <div key={group.day}>
                {/* Day marker */}
                <motion.div
                  variants={STAGGER.item}
                  className="relative mb-10 pl-12 md:pl-0 md:text-center"
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-1/2 left-[13px] h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-champagne ring-4 ring-paper md:left-1/2 md:-translate-x-1/2"
                  />
                  <span className="relative inline-flex items-center gap-3 rounded-full border border-line bg-paper-deep px-4 py-2 font-mono text-xs tracking-[0.18em] text-ink uppercase">
                    {group.day}
                    <span aria-hidden="true" className="text-champagne">
                      ·
                    </span>
                    <span className="text-muted normal-case">
                      {group.events[0].date}
                    </span>
                  </span>
                </motion.div>

                <div className="space-y-10 md:grid md:grid-cols-2 md:gap-x-20 md:space-y-0">
                  {group.events.map((event, i) => (
                    <motion.article
                      key={event.id}
                      variants={STAGGER.item}
                      {...(reduced ? {} : CARD_HOVER)}
                      className={`relative pl-12 md:pl-0 ${
                        i % 2 === 0
                          ? "md:col-start-1 md:pr-2"
                          : "md:col-start-2 md:pl-2"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute top-9 left-[13px] h-3.5 w-3.5 rounded-full border-2 border-champagne bg-paper ${
                          i % 2 === 0
                            ? "md:left-[calc(100%+2.5rem)] md:-translate-x-1/2"
                            : "md:left-[-2.5rem] md:-translate-x-1/2"
                        }`}
                      />
                      <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
                        <h3 className="font-display text-2xl leading-tight font-medium text-ink sm:text-3xl">
                          {event.name}
                        </h3>

                        <dl className="mt-5 space-y-3 text-[0.95rem] leading-relaxed">
                          <div className="flex items-start gap-3">
                            <Clock
                              aria-hidden="true"
                              className="mt-0.5 h-5 w-5 shrink-0 text-champagne"
                            />
                            <div>
                              <dt className="sr-only">Time</dt>
                              <dd className="font-semibold text-ink">
                                {formatTime(event.startISO, WEDDING.timezone)}
                                {" – "}
                                {formatTime(event.endISO, WEDDING.timezone)}
                              </dd>
                              <dd className="text-muted">{event.date}</dd>
                            </div>
                          </div>
                          <div className="flex items-start gap-3">
                            <MapPin
                              aria-hidden="true"
                              className="mt-0.5 h-5 w-5 shrink-0 text-champagne"
                            />
                            <div>
                              <dt className="sr-only">Venue</dt>
                              <dd className="font-semibold text-ink">
                                {event.venue}
                              </dd>
                              <dd className="text-muted">{event.address}</dd>
                            </div>
                          </div>
                          <div className="flex items-start gap-3">
                            <Shirt
                              aria-hidden="true"
                              className="mt-0.5 h-5 w-5 shrink-0 text-champagne"
                            />
                            <div>
                              <dt className="sr-only">Dress code</dt>
                              <dd className="text-ink">
                                Dress code:{" "}
                                <span className="font-semibold">
                                  {event.dressCode}
                                </span>
                              </dd>
                            </div>
                          </div>
                          <div className="flex items-start gap-3">
                            <Sun
                              aria-hidden="true"
                              className="mt-0.5 h-5 w-5 shrink-0 text-champagne"
                            />
                            <div>
                              <dt className="sr-only">Setting</dt>
                              <dd className="text-ink">
                                {event.indoor ? "Indoors" : "Outdoors"}
                              </dd>
                            </div>
                          </div>
                          <div className="flex items-start gap-3">
                            <Accessibility
                              aria-hidden="true"
                              className="mt-0.5 h-5 w-5 shrink-0 text-champagne"
                            />
                            <div>
                              <dt className="sr-only">Accessibility</dt>
                              <dd className="text-muted">
                                {event.accessibility}
                              </dd>
                            </div>
                          </div>
                        </dl>

                        <p className="mt-5 text-[0.95rem] leading-relaxed text-muted">
                          {event.description}
                        </p>

                        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                          <a
                            href={`/api/ics?event=${event.id}`}
                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-ink bg-ink px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                          >
                            <CalendarPlus
                              aria-hidden="true"
                              className="h-4 w-4"
                            />
                            Add to Calendar
                          </a>
                          <a
                            href={WEDDING.venue.mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line bg-transparent px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-champagne focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                          >
                            <Navigation
                              aria-hidden="true"
                              className="h-4 w-4"
                            />
                            Directions
                          </a>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
