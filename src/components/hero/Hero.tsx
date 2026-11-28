"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { WEDDING } from "@/config/wedding";
import {
  EASE_REFINED,
  registerGsap,
  usePrefersReducedMotion,
} from "@/animations/presets";

// GSAP accepts a cubic-bezier array as an ease at runtime, but its types
// only list string | function — so the shared preset tuple needs a cast.
const GSAP_EASE = EASE_REFINED as unknown as gsap.EaseFunction;

export default function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    let cancelled = false;
    let ctx: { revert: () => void } | null = null;
    let skipOnScroll: (() => void) | null = null;

    registerGsap().then((gsap) => {
      if (!gsap || cancelled || !rootRef.current) return;
      const q = gsap.utils.selector(rootRef.current);
      // Initial states are set in JS only — if GSAP never loads, the
      // content stays visible. Scrolling jumps the timeline to its end
      // so the intro is always skippable.
      ctx = gsap.context(() => {
        gsap.set(q(".hero-image"), { clipPath: "inset(0% 0% 100% 0%)" });
        gsap.set(q(".hero-eyebrow"), { opacity: 0, y: 16 });
        gsap.set(q(".hero-name-word"), { opacity: 0, y: 44 });
        gsap.set(q(".hero-fade"), { opacity: 0, y: 12 });
        gsap.set(q(".hero-divider-line"), { strokeDashoffset: 1 });
        gsap.set(q(".hero-cta"), { opacity: 0, y: 12 });
        gsap.set(q(".hero-arrow"), { x: -6, opacity: 0 });
        gsap.set(q(".hero-cue"), { opacity: 0 });

        const tl = gsap.timeline({ defaults: { ease: GSAP_EASE } });
        tl.to(q(".hero-image"), {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.1,
        })
          .to(q(".hero-eyebrow"), { opacity: 1, y: 0, duration: 0.7 }, "-=0.75")
          .to(
            q(".hero-name-word"),
            { opacity: 1, y: 0, duration: 0.8, stagger: 0.12 },
            "-=0.45",
          )
          .to(
            q(".hero-fade"),
            { opacity: 1, y: 0, duration: 0.7, stagger: 0.1 },
            "-=0.5",
          )
          .to(
            q(".hero-divider-line"),
            { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" },
            "-=0.4",
          )
          .to(q(".hero-cta"), { opacity: 1, y: 0, duration: 0.7 }, "-=0.55")
          .to(q(".hero-arrow"), { x: 0, opacity: 1, duration: 0.5 }, "-=0.4")
          .to(q(".hero-cue"), { opacity: 1, duration: 0.6 }, "-=0.3");

        // Gentle scroll-cue loop.
        gsap.to(q(".hero-cue-line"), {
          y: 6,
          opacity: 0.5,
          duration: 1.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: 1.6,
        });

        const skip = () => {
          if (window.scrollY > 80 && tl.progress() < 1) tl.progress(1);
        };
        skipOnScroll = skip;
        window.addEventListener("scroll", skip, { passive: true });
        tl.eventCallback("onComplete", () => {
          if (skipOnScroll) window.removeEventListener("scroll", skipOnScroll);
        });
      }, rootRef);
    });

    return () => {
      cancelled = true;
      if (skipOnScroll) window.removeEventListener("scroll", skipOnScroll);
      ctx?.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      id="home"
      ref={rootRef}
      aria-label="Maher and Elara — wedding invitation"
      className="relative overflow-hidden bg-paper"
    >
      <div className="mx-auto grid min-h-svh max-w-7xl lg:grid-cols-[45%_55%]">
        {/* Image — first on mobile, right on desktop. */}
        <div className="hero-image order-1 relative aspect-[3/4] max-h-[68svh] w-full overflow-hidden lg:order-2 lg:aspect-auto lg:max-h-none lg:min-h-svh">
          <Image
            src="/images/hero/hero-portrait.jpg"
            alt="Maher and Elara holding hands on their wedding day"
            fill
            priority
            sizes="(max-width: 1023px) 100vw, 55vw"
            className="object-cover object-center"
          />
        </div>

        {/* Text — below the image on mobile, left on desktop. */}
        <div className="order-2 flex flex-col justify-center px-6 py-14 sm:px-10 lg:order-1 lg:px-14 lg:py-24 xl:px-20">
          <p className="hero-eyebrow font-mono text-[11px] uppercase tracking-[0.32em] text-muted sm:text-xs">
            Together with their families
          </p>

          <h1 className="mt-6 font-display text-[clamp(3.2rem,11vw,6.5rem)] leading-[0.95] font-medium tracking-[0.01em] text-ink">
            <span className="hero-name-word inline-block">Maher</span>{" "}
            <span className="hero-name-word inline-block text-champagne">&amp;</span>{" "}
            <span className="hero-name-word inline-block">Elara</span>
          </h1>

          <p className="hero-fade mt-6 max-w-md font-display text-xl italic leading-snug text-muted sm:text-2xl">
            {WEDDING.tagline}
          </p>

          <p className="hero-fade mt-8 font-mono text-xs uppercase tracking-[0.28em] text-ink sm:text-sm">
            {WEDDING.dateLabel}
          </p>
          <p className="hero-fade mt-2 font-mono text-[11px] uppercase tracking-[0.28em] text-muted sm:text-xs">
            {WEDDING.city}
          </p>

          <svg
            aria-hidden="true"
            className="hero-divider mt-8 h-px w-24 text-champagne"
            viewBox="0 0 96 1"
            preserveAspectRatio="none"
          >
            <line
              className="hero-divider-line"
              x1="0"
              y1="0.5"
              x2="96"
              y2="0.5"
              stroke="currentColor"
              strokeWidth="1"
              pathLength={1}
              strokeDasharray={1}
            />
          </svg>

          <div className="hero-cta mt-8">
            <a
              href="#story"
              className="group inline-flex items-center gap-3 border border-ink px-6 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-ink transition-colors hover:bg-ink hover:text-paper sm:text-xs"
            >
              Discover the celebration
              <svg
                aria-hidden="true"
                className="hero-arrow h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <line x1="1" y1="8" x2="14" y2="8" />
                <polyline points="9 3.5 13.5 8 9 12.5" />
              </svg>
            </a>
          </div>

          <div className="hero-cue mt-14 flex items-center gap-3 lg:mt-20">
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
              Scroll
            </span>
            <span className="hero-cue-line block h-8 w-px bg-champagne" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
