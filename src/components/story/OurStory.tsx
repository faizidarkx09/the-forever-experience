"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { WEDDING } from "@/config/wedding";
import {
  EASE_REFINED,
  EDITORIAL_REVEAL,
  STAGGER,
  usePrefersReducedMotion,
} from "@/animations/presets";

type Chapter = (typeof WEDDING.story)[number];

// Editorial variety: no two chapters share the same photo shape.
// Full class literals — Tailwind only generates classes it can see.
const ASPECTS = [
  "aspect-[4/5]",
  "aspect-[3/2]",
  "aspect-[4/5]",
  "aspect-square",
  "aspect-[3/2]",
] as const;
const IMAGE_SPAN_CLASS = [
  "lg:col-span-5",
  "lg:col-span-7",
  "lg:col-span-5",
  "lg:col-span-6",
  "lg:col-span-7",
] as const;
const TEXT_SPAN_CLASS = [
  "lg:col-span-7",
  "lg:col-span-5",
  "lg:col-span-7",
  "lg:col-span-6",
  "lg:col-span-5",
] as const;

function Chapter({ chapter, index }: { chapter: Chapter; index: number }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(outerRef, { once: true, margin: "-80px" });
  const reduced = usePrefersReducedMotion();
  const [desktop, setDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    setDesktop(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setDesktop(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Subtle parallax, desktop only. The scroll progress is read from the
  // chapter grid (never clipped), so it can never deadlock.
  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ["start end", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [26, -26]);
  const parallaxOn = desktop && !reduced;

  const imageLeft = index % 2 === 0;
  const imageSpanClass = IMAGE_SPAN_CLASS[index % IMAGE_SPAN_CLASS.length];
  const textSpanClass = TEXT_SPAN_CLASS[index % TEXT_SPAN_CLASS.length];
  const revealed = inView || reduced;

  return (
    <div
      ref={outerRef}
      className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14"
    >
      {/* Image — the clip-path reveal runs on this wrapper, driven by the
          unclipped chapter grid's in-view state (never by observing the
          clipped element itself — that pattern deadlocks lazy images). */}
      <motion.div
        initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
        animate={
          revealed
            ? { clipPath: "inset(0% 0% 0% 0%)" }
            : { clipPath: "inset(0% 0% 100% 0%)" }
        }
        transition={{ duration: 1.1, ease: EASE_REFINED }}
        className={`relative overflow-hidden ${ASPECTS[index % ASPECTS.length]} ${imageSpanClass} ${
          imageLeft ? "lg:order-1" : "lg:order-2"
        }`}
      >
        <motion.div
          style={{ y: parallaxOn ? parallaxY : 0 }}
          className="absolute inset-0"
        >
          <Image
            src={`/images/story/${chapter.id}.jpg`}
            alt={`${chapter.title} — Maher and Elara`}
            fill
            sizes="(max-width: 1023px) 100vw, 50vw"
            className={`object-cover object-center ${
              parallaxOn ? "scale-[1.12]" : ""
            }`}
          />
        </motion.div>
      </motion.div>

      <motion.div
        variants={STAGGER.container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        className={`${textSpanClass} ${
          imageLeft ? "lg:order-2" : "lg:order-1"
        }`}
      >
        <motion.p
          variants={STAGGER.item}
          className="font-mono text-[11px] uppercase tracking-[0.3em] text-champagne sm:text-xs"
        >
          Chapter {String(index + 1).padStart(2, "0")} · {chapter.year}
        </motion.p>
        <motion.h3
          variants={STAGGER.item}
          className="mt-4 font-display text-3xl leading-tight font-medium text-ink sm:text-4xl"
        >
          {chapter.title}
        </motion.h3>
        <motion.p
          variants={STAGGER.item}
          className="mt-5 max-w-prose text-base leading-relaxed text-muted sm:text-lg"
        >
          {chapter.text}
        </motion.p>
      </motion.div>
    </div>
  );
}

export default function OurStory() {
  return (
    <section id="story" aria-label="Our story" className="bg-paper">
      <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 sm:py-28">
        <motion.div
          {...EDITORIAL_REVEAL}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted sm:text-xs">
            Our story
          </p>
          <h2 className="mt-4 font-display text-4xl font-medium text-ink sm:text-5xl">
            How we got here
          </h2>
          <div
            aria-hidden="true"
            className="mx-auto mt-6 h-px w-16 bg-champagne"
          />
        </motion.div>

        <div className="mt-16 space-y-20 sm:mt-20 sm:space-y-28">
          {WEDDING.story.map((chapter, i) => (
            <Chapter key={chapter.id} chapter={chapter} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
