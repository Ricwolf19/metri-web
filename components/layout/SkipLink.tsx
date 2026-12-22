"use client";

import { CONTENT_ID, MAIN_ID } from "@/components/layout/skip-targets";
import { useT } from "@/lib/i18n";

/**
 * "Skip to content": the first stop for a keyboard, hidden until it takes
 * focus, so Tab does not walk the whole header on every page. It lands on
 * `<main>` (focusable with `tabIndex={-1}` in the root layout), or on the
 * page column past a navigation inside `<main>` when there is one
 * (`CONTENT_ID`, the admin shell's), so Tab doesn't walk the sidebar either.
 */
export const SkipLink = () => {
  const t = useT();
  return (
    <a
      href={`#${MAIN_ID}`}
      onClick={(e) => {
        const content = document.getElementById(CONTENT_ID);
        if (!content) return;
        e.preventDefault();
        content.focus();
      }}
      className="sr-only rounded-field bg-brand px-4 py-2.5 text-sm font-semibold text-brand-contrast focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-900 focus-visible:outline-none"
    >
      {t("nav.skipToContent")}
    </a>
  );
};
