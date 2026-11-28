"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { WEDDING } from "@/config/wedding";
import { EDITORIAL_REVEAL, MODAL, EASE_REFINED } from "@/animations/presets";

/**
 * Gallery — editorial asymmetric grid from WEDDING.gallery (local images in
 * public/images/gallery/). Full-screen lightbox with prev/next, keyboard
 * navigation, touch swipe, counter, lazy loading. Focus moves into the
 * lightbox on open, Escape closes, focus returns to the trigger.
 *
 * NOTE: IMAGE_REVEAL (clip-path) is deliberately NOT used here — a
 * clip-path of inset(0 0 100%) on a whileInView element makes its
 * IntersectionObserver ratio 0, so the reveal can never fire.
 */

// Tile spans: base = 2-col mobile, md = 4-col editorial grid (20 cells).
const TILE_SPANS = [
  "col-span-2 row-span-2 md:col-span-2 md:row-span-2",
  "col-span-1 md:col-span-2",
  "col-span-1 md:col-span-1",
  "col-span-2 md:col-span-1",
  "col-span-1 md:col-span-2",
  "col-span-1 md:col-span-2 md:row-span-2",
  "col-span-2 md:col-span-2",
  "col-span-2 md:col-span-4",
];

export default function Gallery() {
  const gallery = WEDDING.gallery;
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const reduce = useReducedMotion();

  const open = useCallback((index: number, trigger: HTMLElement) => {
    triggerRef.current = trigger;
    setOpenIndex(index);
  }, []);

  const close = useCallback(() => {
    setOpenIndex(null);
    triggerRef.current?.focus();
    triggerRef.current = null;
  }, []);

  const step = useCallback(
    (dir: 1 | -1) => {
      setOpenIndex((i) =>
        i === null ? i : (i + dir + gallery.length) % gallery.length,
      );
    },
    [gallery.length],
  );

  // Focus into the dialog on open + lock body scroll.
  useEffect(() => {
    if (openIndex === null) return;
    dialogRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [openIndex]);

  // Keyboard: Escape / arrows / simple focus trap while open.
  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button, [href], [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => !el.hasAttribute("disabled"));
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIndex, close, step]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  };

  const current = openIndex !== null ? gallery[openIndex] : null;
  const instant = { duration: 0 };

  return (
    <section id="gallery" aria-labelledby="gallery-heading" className="bg-paper px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl">
        <motion.div {...EDITORIAL_REVEAL} className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-champagne">
            Gallery
          </p>
          <h2
            id="gallery-heading"
            className="mt-4 font-display text-4xl leading-[1.1] text-ink sm:text-5xl"
          >
            Moments Worth Keeping
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted">
            A few frames from the story so far. Tap any photo to view it
            full screen.
          </p>
        </motion.div>

        <div className="mt-12 grid auto-rows-[160px] grid-flow-dense grid-cols-2 gap-3 sm:auto-rows-[200px] sm:gap-4 md:grid-cols-4 lg:auto-rows-[230px]">
          {gallery.map((photo, i) => (
            <motion.button
              key={photo.id}
              type="button"
              data-gallery-index={i}
              onClick={(e) => open(i, e.currentTarget)}
              aria-label={`Open photo: ${photo.caption}`}
              {...EDITORIAL_REVEAL}
              transition={{
                ...EDITORIAL_REVEAL.transition,
                delay: (i % 4) * 0.08,
              }}
              className={`group relative block overflow-hidden bg-paper-deep text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne ${TILE_SPANS[i]}`}
            >
              <Image
                src={`/images/gallery/${photo.id}.jpg`}
                alt={photo.alt}
                width={1600}
                height={1067}
                sizes="(max-width: 768px) 50vw, 25vw"
                className="h-full w-full object-cover transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-[1.03]"
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent px-4 pb-3 pt-10 text-left font-display text-lg leading-tight text-white">
                {photo.caption}
              </span>
            </motion.button>
          ))}
        </div>
        <p className="mt-4 text-center text-sm italic text-muted">
          Demo photography — the couple can replace every image with their own.
        </p>
      </div>

      <AnimatePresence>
        {current !== null && openIndex !== null && (
          <motion.div
            key="lightbox-overlay"
            {...MODAL.overlay}
            transition={reduce ? instant : { duration: 0.3, ease: EASE_REFINED }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
            onClick={close}
          >
            <motion.div
              key="lightbox-content"
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label={`Photo viewer — ${current.caption}`}
              tabIndex={-1}
              {...MODAL.content}
              transition={
                reduce
                  ? instant
                  : MODAL.content.transition
              }
              className="relative w-full max-w-5xl outline-none"
              onClick={(e) => e.stopPropagation()}
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              <div className="relative flex max-h-[78vh] items-center justify-center">
                <Image
                  src={`/images/gallery/${current.id}.jpg`}
                  alt={current.alt}
                  width={1600}
                  height={1067}
                  priority
                  sizes="100vw"
                  className="max-h-[78vh] w-auto max-w-full object-contain"
                />
              </div>

              <div className="mt-4 flex items-center justify-between gap-4 text-white">
                <p className="font-display text-lg leading-tight sm:text-xl">
                  {current.caption}
                </p>
                <p className="shrink-0 font-mono text-xs tracking-[0.2em] text-white/70">
                  {openIndex + 1} / {gallery.length}
                </p>
              </div>

              <button
                type="button"
                onClick={close}
                aria-label="Close photo viewer"
                className="absolute -top-2 right-0 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:-right-2 sm:-top-3"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous photo"
                className="absolute left-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-2"
              >
                <ChevronLeft className="h-6 w-6" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next photo"
                className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-2"
              >
                <ChevronRight className="h-6 w-6" aria-hidden="true" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
