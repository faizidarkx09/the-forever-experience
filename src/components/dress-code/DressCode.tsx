"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Check, CloudSun, Palette, Shirt, TriangleAlert } from "lucide-react";
import { WEDDING } from "@/config/wedding";
import {
  EDITORIAL_REVEAL,
  STAGGER,
  usePrefersReducedMotion,
} from "@/animations/presets";
import { ImageReveal } from "@/components/venue/Venue";

const INSPIRATION = [
  {
    src: "/images/dress-code/black-tie.jpg",
    alt: "Guest in black tie — dark suit and bow tie",
    label: "Black tie",
    caption: "Ceremony & reception — dark suit, bow tie, evening dress.",
  },
  {
    src: "/images/dress-code/evening.jpg",
    alt: "Guest in an elegant evening gown",
    label: "Evening",
    caption: "Floor-length or cocktail-length gowns in the palette below.",
  },
  {
    src: "/images/dress-code/smart-casual.jpg",
    alt: "Guest in smart casual attire",
    label: "Smart casual",
    caption: "Welcome drinks & farewell brunch — relaxed, polished, warm.",
  },
] as const;

const PAIRINGS: Record<string, string> = {
  Champagne: "Pairs beautifully with espresso and ivory.",
  Sage: "Pairs beautifully with ivory and champagne.",
  Ivory: "Pairs beautifully with sage and espresso.",
  Espresso: "Pairs beautifully with champagne and ivory.",
};

/** Relative luminance — pick readable text for a swatch background. */
function luminance(hex: string): number {
  const c = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(c.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function textOn(hex: string): string {
  return luminance(hex) > 0.4 ? "#242320" : "#FFFFFF";
}

export default function DressCode() {
  const reduced = usePrefersReducedMotion();
  const palette = WEDDING.dressCode.palette;
  const [selected, setSelected] = useState<(typeof palette)[number]>(palette[0]);

  return (
    <section
      id="dress-code"
      aria-labelledby="dress-code-heading"
      className="bg-paper-deep px-5 py-20 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          {...(reduced ? {} : EDITORIAL_REVEAL)}
          className="max-w-2xl"
        >
          <p className="font-mono text-xs tracking-[0.22em] text-champagne uppercase">
            Dress Code
          </p>
          <h2
            id="dress-code-heading"
            className="mt-4 font-display text-4xl leading-[1.05] font-medium text-ink sm:text-5xl"
          >
            {WEDDING.dressCode.overall} — and warm
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
            {WEDDING.dressCode.guidance}
          </p>
        </motion.div>

        {/* Per-event guidance */}
        <motion.div
          variants={STAGGER.container}
          initial={reduced ? "show" : "hidden"}
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {WEDDING.events.map((event) => (
            <motion.div
              key={event.id}
              variants={STAGGER.item}
              className="rounded-2xl border border-line bg-white p-5"
            >
              <p className="flex items-center gap-2 font-mono text-[0.7rem] tracking-[0.18em] text-muted uppercase">
                <Shirt aria-hidden="true" className="h-4 w-4 text-champagne" />
                {event.day} · {event.date.split(" ").slice(0, 2).join(" ")}
              </p>
              <p className="mt-3 font-display text-xl font-medium text-ink">
                {event.name}
              </p>
              <p className="mt-1 text-sm font-semibold text-ink">
                {event.dressCode}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Outfit inspiration */}
        <div className="mt-16">
          <h3 className="font-display text-2xl font-medium text-ink sm:text-3xl">
            Outfit inspiration
          </h3>
          <motion.div
            variants={STAGGER.container}
            initial={reduced ? "show" : "hidden"}
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            className="mt-6 grid gap-6 sm:grid-cols-3"
          >
            {INSPIRATION.map((item) => (
              <motion.figure key={item.label} variants={STAGGER.item}>
                <ImageReveal className="overflow-hidden rounded-2xl">
                  <Image
                    src={item.src}
                    alt={item.alt}
                    width={1200}
                    height={1500}
                    className="aspect-[4/5] h-auto w-full object-cover"
                  />
                </ImageReveal>
                <figcaption className="mt-3">
                  <span className="font-display text-lg font-medium text-ink">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-muted">
                    {item.caption}
                  </span>
                </figcaption>
              </motion.figure>
            ))}
          </motion.div>
        </div>

        {/* Colour palette */}
        <div className="mt-16 grid gap-8 md:grid-cols-2 md:gap-12">
          <div>
            <h3 className="flex items-center gap-3 font-display text-2xl font-medium text-ink sm:text-3xl">
              <Palette aria-hidden="true" className="h-6 w-6 text-champagne" />
              The palette
            </h3>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">
              Tap a swatch to preview it. These are the colours we love —
              wear any of them, or anything that sits happily alongside them.
            </p>
            <motion.div
              variants={STAGGER.container}
              initial={reduced ? "show" : "hidden"}
              whileInView="show"
              viewport={{ once: true, margin: "-80px" }}
              className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4"
              role="group"
              aria-label="Wedding colour palette"
            >
              {palette.map((swatch) => {
                const isSelected = selected.name === swatch.name;
                return (
                  <motion.button
                    key={swatch.name}
                    type="button"
                    variants={STAGGER.item}
                    onClick={() => setSelected(swatch)}
                    aria-pressed={isSelected}
                    aria-label={`${swatch.name}, ${swatch.hex}${
                      isSelected ? " — selected" : ""
                    }`}
                    className={`min-h-11 rounded-2xl border p-4 text-left transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                      isSelected
                        ? "border-ink shadow-[0_0_0_2px_var(--paper),0_0_0_4px_var(--ink)]"
                        : "border-line"
                    }`}
                    style={{
                      backgroundColor: swatch.hex,
                      color: textOn(swatch.hex),
                    }}
                  >
                    <span className="flex items-center justify-between gap-2 font-display text-lg leading-tight font-medium">
                      {swatch.name}
                      {isSelected && (
                        <Check aria-hidden="true" className="h-5 w-5" />
                      )}
                    </span>
                    <span className="mt-1 block font-mono text-xs tracking-wider opacity-80">
                      {swatch.hex}
                    </span>
                  </motion.button>
                );
              })}
            </motion.div>
          </div>

          {/* Preview panel — updates with the selected swatch */}
          <motion.div
            {...(reduced ? {} : EDITORIAL_REVEAL)}
            className="overflow-hidden rounded-2xl border border-line"
            aria-live="polite"
          >
            <div
              className="flex min-h-44 flex-col justify-end p-6 transition-colors duration-300 sm:min-h-52"
              style={{
                backgroundColor: selected.hex,
                color: textOn(selected.hex),
              }}
            >
              <p className="font-mono text-xs tracking-[0.2em] uppercase opacity-80">
                Selected colour
              </p>
              <p className="mt-2 font-display text-3xl font-medium sm:text-4xl">
                {selected.name}
              </p>
              <p className="mt-1 font-mono text-sm opacity-80">
                {selected.hex}
              </p>
            </div>
            <div className="bg-white p-6">
              <p className="text-[0.95rem] leading-relaxed text-muted">
                {PAIRINGS[selected.name] ??
                  "A lovely choice — it sits happily alongside the rest of the palette."}
              </p>
              <p className="mt-3 flex items-start gap-2 text-[0.95rem] leading-relaxed text-muted">
                <TriangleAlert
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-champagne"
                />
                <span>{WEDDING.dressCode.avoid}</span>
              </p>
            </div>
          </motion.div>
        </div>

        {/* Weather & footwear */}
        <motion.div
          {...(reduced ? {} : EDITORIAL_REVEAL)}
          className="mt-12 flex items-start gap-4 rounded-2xl border border-line bg-white p-6"
        >
          <CloudSun
            aria-hidden="true"
            className="mt-0.5 h-6 w-6 shrink-0 text-champagne"
          />
          <div>
            <h3 className="font-display text-xl font-medium text-ink">
              December weather &amp; footwear
            </h3>
            <p className="mt-1 text-[0.95rem] leading-relaxed text-muted">
              {WEDDING.dressCode.weather} The ceremony and reception are
              indoors, so you will only be outside briefly — but do bring a
              warm coat, and consider comfortable shoes for the walk from the
              station.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
