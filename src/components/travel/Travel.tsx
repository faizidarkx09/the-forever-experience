"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import {
  BedDouble,
  Bus,
  Car,
  ExternalLink,
  MapPin,
  Plane,
  TrainFront,
} from "lucide-react";
import { WEDDING } from "@/config/wedding";
import {
  EDITORIAL_REVEAL,
  STAGGER,
  usePrefersReducedMotion,
} from "@/animations/presets";
import { ImageReveal } from "@/components/venue/Venue";

const AIRPORTS = [
  {
    name: "London Heathrow",
    note: "The main international gateway — the most flight options, with train and Tube links into central London.",
  },
  {
    name: "London Gatwick",
    note: "South of the city, with direct trains to central London stations.",
  },
  {
    name: "London City",
    note: "The closest airport to central London, best for short European hops with hand luggage only.",
  },
] as const;

const STATIONS = [
  {
    name: "St Pancras International",
    note: "Eurostar from Paris, Brussels and Amsterdam, plus domestic trains.",
  },
  {
    name: "King's Cross, Waterloo & Victoria",
    note: "Mainline termini from across the UK — all connect directly to the Tube.",
  },
] as const;

export default function Travel() {
  const reduced = usePrefersReducedMotion();

  return (
    <section
      id="travel"
      aria-labelledby="travel-heading"
      className="bg-paper px-5 py-20 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          {...(reduced ? {} : EDITORIAL_REVEAL)}
          className="max-w-2xl"
        >
          <p className="font-mono text-xs tracking-[0.22em] text-champagne uppercase">
            Travel &amp; Stay
          </p>
          <h2
            id="travel-heading"
            className="mt-4 font-display text-4xl leading-[1.05] font-medium text-ink sm:text-5xl"
          >
            Getting to London, and staying over
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            Everything is in central London, so once you arrive you are never
            far from the venue. Book early — December weekends fill up.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-12 md:grid-cols-2 md:gap-16">
          <motion.div
            variants={STAGGER.container}
            initial={reduced ? "show" : "hidden"}
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            className="space-y-10"
          >
            <motion.div variants={STAGGER.item}>
              <h3 className="flex items-center gap-3 font-display text-2xl font-medium text-ink">
                <Plane
                  aria-hidden="true"
                  className="h-6 w-6 shrink-0 text-champagne"
                />
                Nearest airports
              </h3>
              <ul className="mt-4 space-y-4">
                {AIRPORTS.map((a) => (
                  <li key={a.name} className="border-l-2 border-champagne pl-4">
                    <p className="font-semibold text-ink">{a.name}</p>
                    <p className="mt-0.5 text-[0.95rem] leading-relaxed text-muted">
                      {a.note}
                    </p>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div variants={STAGGER.item}>
              <h3 className="flex items-center gap-3 font-display text-2xl font-medium text-ink">
                <TrainFront
                  aria-hidden="true"
                  className="h-6 w-6 shrink-0 text-champagne"
                />
                Trains
              </h3>
              <ul className="mt-4 space-y-4">
                {STATIONS.map((s) => (
                  <li key={s.name} className="border-l-2 border-champagne pl-4">
                    <p className="font-semibold text-ink">{s.name}</p>
                    <p className="mt-0.5 text-[0.95rem] leading-relaxed text-muted">
                      {s.note}
                    </p>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div variants={STAGGER.item}>
              <h3 className="flex items-center gap-3 font-display text-2xl font-medium text-ink">
                <Bus
                  aria-hidden="true"
                  className="h-6 w-6 shrink-0 text-champagne"
                />
                Getting around London
              </h3>
              <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">
                The Tube and buses cover the whole city — pay with a
                contactless bank card or phone, no ticket needed. The nearest
                Tube station is a five-minute walk from the venue. Black cabs
                can be hailed on the street or found at taxi ranks, and
                ride-hailing apps work across central London. If you hire a
                car, note the venue has limited valet parking, so public
                transport or a taxi is the easier choice.
              </p>
            </motion.div>

            <motion.div variants={STAGGER.item}>
              <h3 className="flex items-center gap-3 font-display text-2xl font-medium text-ink">
                <Car
                  aria-hidden="true"
                  className="h-6 w-6 shrink-0 text-champagne"
                />
                Car hire &amp; parking
              </h3>
              <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">
                Hire cars are available at all three airports. Central London
                has a congestion charge and parking is scarce — if you drive,
                check the venue&apos;s valet availability in advance and
                allow extra time on Saturday evening.
              </p>
            </motion.div>
          </motion.div>

          <div className="space-y-6">
            <ImageReveal className="overflow-hidden rounded-2xl">
              <Image
                src="/images/travel/london.jpg"
                alt="London skyline with the River Thames"
                width={1600}
                height={1067}
                className="aspect-[16/10] h-auto w-full object-cover"
              />
            </ImageReveal>

            <motion.div
              variants={STAGGER.container}
              initial={reduced ? "show" : "hidden"}
              whileInView="show"
              viewport={{ once: true, margin: "-80px" }}
            >
              <motion.div variants={STAGGER.item}>
                <h3 className="flex items-center gap-3 font-display text-2xl font-medium text-ink">
                  <BedDouble
                    aria-hidden="true"
                    className="h-6 w-6 shrink-0 text-champagne"
                  />
                  Where to stay
                </h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">
                  A few hotels we recommend — all a short taxi ride from the
                  venue. Please book directly; prices and availability change,
                  so check with the hotel.
                </p>
                <ul className="mt-5 space-y-4">
                  {WEDDING.hotels.map((hotel) => (
                    <li
                      key={hotel.name}
                      className="rounded-2xl border border-line bg-white p-5"
                    >
                      <p className="font-display text-xl font-medium text-ink">
                        {hotel.name}
                      </p>
                      <p className="mt-1 flex items-start gap-2 text-sm leading-relaxed text-muted">
                        <MapPin
                          aria-hidden="true"
                          className="mt-0.5 h-4 w-4 shrink-0 text-champagne"
                        />
                        {hotel.address}
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        {hotel.note}
                      </p>
                      <a
                        href={hotel.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink underline underline-offset-4 decoration-champagne hover:text-champagne focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                      >
                        Visit hotel website
                        <ExternalLink
                          aria-hidden="true"
                          className="h-4 w-4"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm leading-relaxed text-muted">
                  Check-in is usually from mid-afternoon and check-out by
                  late morning — please confirm the exact times with your
                  hotel when you book.
                </p>
              </motion.div>
            </motion.div>

            <ImageReveal className="overflow-hidden rounded-2xl">
              <Image
                src="/images/travel/tube.jpg"
                alt="A London street at dusk"
                width={1600}
                height={1067}
                className="aspect-[16/10] h-auto w-full object-cover"
              />
            </ImageReveal>

            <motion.div
              {...(reduced ? {} : EDITORIAL_REVEAL)}
              className="rounded-2xl border border-line bg-paper-deep p-6"
            >
              <h3 className="font-display text-xl font-medium text-ink">
                While you&apos;re here
              </h3>
              <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">
                If you have a spare afternoon, the West End theatres, a walk
                along the South Bank, and the free museums are all an easy
                ride from the venue — and December brings the Christmas
                markets and lights.
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
