"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { track } from "@/lib/analytics/track";
import { useI18n } from "@/lib/i18n";
import { alternatePathname } from "@/lib/i18n/routes";
import { cn } from "@/lib/utils";

/** EN/ES switch: navigates to the current page's sibling-language URL
 * (path-based i18n), so each language stays a distinct, indexable URL. The
 * query string travels along, so a calculator keeps the values the reader
 * typed (they live in the URL) instead of resetting to the defaults. The
 * `href` stays bare for crawlers; the click adds the live search. */
export const LocaleToggle = ({ className }: { className?: string }) => {
  const { locale, t } = useI18n();
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const target = locale === "en" ? "es" : "en";
  const href = alternatePathname(pathname, target);

  return (
    <Link
      href={href}
      hrefLang={target}
      onClick={(e) => {
        track("locale_changed", { from: locale, to: target });
        const search = window.location.search;
        if (!search) return;
        e.preventDefault();
        router.push(`${href}${search}`);
      }}
      // Names the target in its own language, and keeps the visible "EN"/"ES"
      // inside the name so voice control can say what it sees.
      aria-label={t("nav.switchLanguage", {
        language: target === "en" ? "English" : "Español",
        code: target.toUpperCase(),
      })}
      className={cn(
        // 32 px like the header's Sign in button, a 44 px tap area around it.
        "relative inline-flex h-8 min-w-8 items-center justify-center rounded-field border border-ink-600 bg-ink-800 px-2 font-mono text-xs font-semibold text-ink-200 uppercase transition-colors before:absolute before:-inset-1.5 hover:bg-ink-700 hover:text-ink-50",
        className,
      )}
    >
      {target}
    </Link>
  );
};
