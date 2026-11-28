/**
 * Reusable motion presets (spec §8). One source of truth — do not invent
 * unrelated animations per component. GSAP for coordinated timelines and
 * scroll choreography; Motion for local UI interactions. Never run two
 * engines on the same property. Always respect prefers-reduced-motion.
 */
import { useEffect, useState } from "react";

export const EASE_REFINED = [0.22, 1, 0.36, 1] as const;

/** Preset A — Editorial reveal */
export const EDITORIAL_REVEAL = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.8, ease: EASE_REFINED },
} as const;

/** Preset B — Image reveal (clip-path, no distortion, focal point kept) */
export const IMAGE_REVEAL = {
  initial: { clipPath: "inset(0 0 100% 0)" },
  whileInView: { clipPath: "inset(0 0 0% 0)" },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 1.1, ease: EASE_REFINED },
} as const;

/** Preset C — Staggered text (by line/word, 0.06–0.12s, never per-letter for long copy) */
export const STAGGER = {
  container: { hidden: {}, show: { transition: { staggerChildren: 0.09 } } },
  item: {
    hidden: { opacity: 0, y: 18 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_REFINED } },
  },
} as const;

/** Preset D — Fine-line drawing (SVG stroke) */
export const LINE_DRAW = {
  initial: { pathLength: 0, opacity: 0 },
  whileInView: { pathLength: 1, opacity: 1 },
  viewport: { once: true },
  transition: { duration: 1.2, ease: "easeInOut" },
} as const;

/** Preset E — Card interaction (0.25–0.4s, no bounce) */
export const CARD_HOVER = {
  whileHover: { y: -4 },
  transition: { duration: 0.3, ease: EASE_REFINED },
} as const;

/** Preset F — Modal / lightbox */
export const MODAL = {
  overlay: { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } },
  content: {
    initial: { opacity: 0, scale: 0.98 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.98 },
    transition: { duration: 0.3, ease: EASE_REFINED },
  },
} as const;

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

let gsapRegistered = false;

/** Register GSAP + ScrollTrigger once, client-only. Safe to call repeatedly.
 * Return type is the default export (the gsap core) — NOT the module
 * namespace, which under gsap 3.15 types also carries the plugin/ease named
 * exports the core itself does not have. */
export async function registerGsap(): Promise<
  typeof import("gsap")["default"] | null
> {
  if (typeof window === "undefined") return null;
  if (gsapRegistered) {
    const { default: gsap } = await import("gsap");
    return gsap;
  }
  const { default: gsap } = await import("gsap");
  const { ScrollTrigger } = await import("gsap/ScrollTrigger");
  gsap.registerPlugin(ScrollTrigger);
  gsapRegistered = true;
  return gsap;
}
