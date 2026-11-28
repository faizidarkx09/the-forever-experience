"use client";

/**
 * Theme preview picker — lets anyone view the same wedding site in any of
 * the 10 configured themes (?theme=<id>). This is a preview tool for the
 * couple/admin; it can be removed before launch without affecting the site.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { THEME_LIST } from "@/config/themes";
import type { ThemeId } from "@/types";

export default function ThemePicker({ currentId }: { currentId: ThemeId }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const current = THEME_LIST.find((t) => t.id === currentId) ?? THEME_LIST[0];

  function pick(id: ThemeId) {
    setOpen(false);
    router.push(`/?theme=${id}`);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 hidden min-[360px]:block">
      {open && (
        <>
          <button
            aria-label="Close theme picker"
            onClick={() => setOpen(false)}
            className="fixed inset-0 cursor-default bg-transparent"
          />
          <div className="absolute bottom-14 right-0 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-paper p-3 shadow-xl">
            <p className="px-1 pb-2 text-xs font-semibold tracking-widest text-muted uppercase">
              Preview theme
            </p>
            <ul className="max-h-80 overflow-y-auto">
              {THEME_LIST.map((t) => (
                <li key={t.id}>
                  <button
                    onClick={() => pick(t.id)}
                    aria-current={t.id === currentId ? "true" : undefined}
                    className={`flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-paper-deep ${
                      t.id === currentId ? "bg-paper-deep ring-1 ring-champagne" : ""
                    }`}
                  >
                    <span className="flex shrink-0 -space-x-1">
                      <span
                        className="h-5 w-5 rounded-full border border-line"
                        style={{ background: t.tokens.paper }}
                      />
                      <span
                        className="h-5 w-5 rounded-full border border-line"
                        style={{ background: t.tokens.ink }}
                      />
                      <span
                        className="h-5 w-5 rounded-full border border-line"
                        style={{ background: t.tokens.champagne }}
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-ink">
                        {t.name}
                      </span>
                      <span className="block truncate text-xs text-muted">
                        {t.description}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="rounded-full border border-line bg-paper px-4 py-2 text-sm font-medium text-ink shadow-lg hover:bg-paper-deep"
      >
        Themes: {current.name}
      </button>
    </div>
  );
}
