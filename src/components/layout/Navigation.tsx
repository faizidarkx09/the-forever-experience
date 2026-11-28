"use client";

import { useEffect, useRef, useState } from "react";
import { WEDDING } from "@/config/wedding";
import { ACTIVE_THEME } from "@/config/themes";

const LINKS = [
  { id: "home", label: "Home", href: "#home" },
  { id: "story", label: "Our Story", href: "#story" },
  { id: "weekend", label: "Weekend", href: "#weekend" },
  { id: "travel", label: "Travel", href: "#travel" },
  { id: "gallery", label: "Gallery", href: "#gallery" },
  { id: "faq", label: "FAQ", href: "#faq" },
] as const;

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("home");
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Transparent -> paper once the page scrolls.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Active-section indicator. Sections that do not exist yet (other
  // agents' sections) are skipped — the observer only watches what is
  // actually in the DOM.
  useEffect(() => {
    const targets = LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (targets.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        }
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Mobile menu: focus the close control on open, return focus to the
  // menu button on close, Escape closes, Tab cycles inside the menu.
  // No history manipulation — back/forward behaviour is never hijacked.
  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !menuRef.current) return;
      const focusables = Array.from(
        menuRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])',
        ),
      );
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
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const closeMenu = (returnFocus = true) => {
    setMenuOpen(false);
    if (returnFocus) menuButtonRef.current?.focus();
  };

  // At rest the bar is a translucent paper wash, not fully transparent:
  // fully transparent ink-on-photo is illegible where the hero image is
  // bright (sun flare) or dark (the suit) — the wash keeps every link and
  // the monogram readable at all widths while the photo still shows
  // through. On scroll it becomes solid paper.
  const solid = scrolled || menuOpen;
  const ctaOutline = ACTIVE_THEME.buttonStyle === "outline";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          solid
            ? "border-b border-line bg-paper shadow-[0_1px_12px_rgba(0,0,0,0.04)]"
            : "border-b border-line/50 bg-paper/85 backdrop-blur-md"
        }`}
      >
        <nav
          aria-label="Primary"
          className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 md:h-[72px]"
        >
          <a
            href="#home"
            className="font-display text-[1.4rem] font-semibold tracking-[0.08em] text-ink"
            aria-label="Maher and Elara — back to top"
          >
            {WEDDING.couple.monogram}
          </a>

          <ul className="hidden items-center gap-7 lg:flex">
            {LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={link.href}
                  aria-current={activeId === link.id ? "true" : undefined}
                  className={`relative py-2 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors ${
                    activeId === link.id
                      ? "text-ink"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-px bg-champagne transition-transform duration-300 ${
                      activeId === link.id ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <a
              href="#rsvp"
              className={`hidden px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors sm:inline-block ${
                ctaOutline
                  ? "border border-ink text-ink hover:bg-ink hover:text-paper"
                  : "bg-ink text-paper hover:bg-dark"
              }`}
            >
              RSVP
            </a>
            <button
              ref={menuButtonRef}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label="Open menu"
              onClick={() => setMenuOpen(true)}
              className="flex h-10 w-10 items-center justify-center text-ink lg:hidden"
            >
              <svg
                aria-hidden="true"
                width="22"
                height="22"
                viewBox="0 0 22 22"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <line x1="3" y1="6" x2="19" y2="6" />
                <line x1="3" y1="11" x2="19" y2="11" />
                <line x1="3" y1="16" x2="19" y2="16" />
              </svg>
            </button>
          </div>
        </nav>
      </header>

      {menuOpen && (
        <div
          ref={menuRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-[60] flex flex-col bg-paper lg:hidden"
        >
          <div className="flex h-16 items-center justify-between border-b border-line px-5">
            <span className="font-display text-[1.4rem] font-semibold tracking-[0.08em] text-ink">
              {WEDDING.couple.monogram}
            </span>
            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Close menu"
              onClick={() => closeMenu()}
              className="flex h-10 w-10 items-center justify-center text-ink"
            >
              <svg
                aria-hidden="true"
                width="22"
                height="22"
                viewBox="0 0 22 22"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <line x1="4" y1="4" x2="18" y2="18" />
                <line x1="18" y1="4" x2="4" y2="18" />
              </svg>
            </button>
          </div>

          <nav aria-label="Mobile" className="flex flex-1 flex-col justify-center px-8">
            <ul className="space-y-2">
              {LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    aria-current={activeId === link.id ? "true" : undefined}
                    onClick={() => closeMenu(false)}
                    className={`flex items-baseline gap-4 py-3 font-display text-4xl ${
                      activeId === link.id ? "text-ink" : "text-muted"
                    }`}
                  >
                    <span className="font-mono text-[11px] tracking-[0.2em] text-champagne">
                      {String(LINKS.findIndex((l) => l.id === link.id) + 1).padStart(2, "0")}
                    </span>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="border-t border-line px-8 py-6">
            <a
              href="#rsvp"
              onClick={() => closeMenu(false)}
              className="block w-full border border-ink py-3.5 text-center font-mono text-xs uppercase tracking-[0.2em] text-ink"
            >
              RSVP — Save your place
            </a>
            <p className="mt-4 text-center font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
              {WEDDING.dateLabel} · {WEDDING.city}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
