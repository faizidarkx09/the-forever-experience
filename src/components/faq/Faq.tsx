"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, Search, SearchX } from "lucide-react";
import { WEDDING } from "@/config/wedding";
import { EDITORIAL_REVEAL } from "@/animations/presets";

/**
 * FAQ — searchable + categorised accordion from WEDDING.faqs.
 * Accessible: each question is a <button> with aria-expanded and
 * aria-controls pointing at its region. Multiple items may be open.
 * Smooth open/close via grid-template-rows + opacity transitions.
 */
const CATEGORIES = ["All", ...Array.from(new Set(WEDDING.faqs.map((f) => f.category)))];

export default function Faq() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [openIds, setOpenIds] = useState<number[]>([]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WEDDING.faqs
      .map((faq, index) => ({ ...faq, index }))
      .filter(
        (faq) =>
          (category === "All" || faq.category === category) &&
          (q === "" ||
            faq.q.toLowerCase().includes(q) ||
            faq.a.toLowerCase().includes(q)),
      );
  }, [query, category]);

  const toggle = (index: number) =>
    setOpenIds((prev) =>
      prev.includes(index) ? prev.filter((id) => id !== index) : [...prev, index],
    );

  return (
    <section id="faq" aria-labelledby="faq-heading" className="bg-paper-deep px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-3xl">
        <motion.div {...EDITORIAL_REVEAL} className="text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-champagne">
            Good To Know
          </p>
          <h2
            id="faq-heading"
            className="mt-4 font-display text-4xl leading-[1.1] text-ink sm:text-5xl"
          >
            Questions, Answered
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted">
            Everything guests usually ask — if anything is missing, write to
            us and we will add it here.
          </p>
        </motion.div>

        <motion.div {...EDITORIAL_REVEAL} className="mt-10">
          <label htmlFor="faq-search" className="sr-only">
            Search questions
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="faq-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search questions…"
              className="w-full border border-line bg-paper py-3.5 pl-12 pr-4 text-[15px] text-ink placeholder:text-muted/70 focus:border-champagne focus:outline-none"
            />
          </div>

          <div
            className="mt-5 flex flex-wrap gap-2"
            role="group"
            aria-label="Filter questions by category"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={category === cat}
                className={`border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.15em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne ${
                  category === cat
                    ? "border-ink bg-ink text-paper"
                    : "border-line bg-paper text-ink hover:border-champagne"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </motion.div>

        {filtered.length === 0 ? (
          <div className="mt-10 border border-line bg-paper px-6 py-12 text-center">
            <SearchX className="mx-auto h-8 w-8 text-muted" aria-hidden="true" />
            <p className="mt-4 font-display text-xl text-ink">
              No questions match your search
            </p>
            <p className="mt-2 text-[15px] text-muted">
              Try a different word, or browse all categories.
            </p>
          </div>
        ) : (
          <>
            {(query.trim() !== "" || category !== "All") && (
              <p className="mt-6 text-sm text-muted" aria-live="polite">
                Showing {filtered.length} of {WEDDING.faqs.length} questions
              </p>
            )}
            <div className="mt-4 border-t border-line">
              {filtered.map((faq) => {
                const open = openIds.includes(faq.index);
                return (
                  <div key={faq.index} className="border-b border-line">
                    <h3>
                      <button
                        type="button"
                        id={`faq-button-${faq.index}`}
                        aria-expanded={open}
                        aria-controls={`faq-panel-${faq.index}`}
                        onClick={() => toggle(faq.index)}
                        className="flex w-full items-center justify-between gap-4 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne"
                      >
                        <span className="flex flex-col gap-1">
                          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-champagne">
                            {faq.category}
                          </span>
                          <span className="font-display text-xl leading-snug text-ink sm:text-[1.35rem]">
                            {faq.q}
                          </span>
                        </span>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-muted transition-transform duration-300 ${
                            open ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>
                    <div
                      id={`faq-panel-${faq.index}`}
                      role="region"
                      aria-labelledby={`faq-button-${faq.index}`}
                      className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p
                          className={`pb-6 pr-8 text-[15px] leading-relaxed text-muted transition-opacity duration-300 ${
                            open ? "opacity-100" : "opacity-0"
                          }`}
                        >
                          {faq.a}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
