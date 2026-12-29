import Link from "next/link";

import type { Locale, TFunction } from "@/lib/i18n/config";
import { focusVersions } from "@/lib/programs/data/program-fit";
import { programPath } from "@/lib/programs/library";
import { cn } from "@/lib/utils";

/**
 * The versions of a program that comes in one per focus, each its own page:
 * Balanced first, named by the muscles and never by sex (owner's call,
 * 2026-12-28). `current` is the page being read; elsewhere none is marked,
 * since nothing is chosen for the reader. Nothing for a program with one version.
 */
export const FocusLinks = ({
  programId,
  current,
  hint = false,
  t,
  locale,
  className,
}: {
  /** Any version of the program. */
  programId: string;
  current?: string;
  /** With the line that says what it changes and where a newcomer starts. */
  hint?: boolean;
  t: TFunction;
  locale: Locale;
  className?: string;
}) => {
  const versions = focusVersions(programId);
  if (!versions.length) return null;
  return (
    <div
      role="group"
      aria-label={t("programs.focus.label")}
      className={className}
    >
      <p aria-hidden className="text-sm text-ink-300">
        {t("programs.focus.label")}
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {versions.map((version) => (
          <li key={version.focus}>
            <Link
              href={programPath(version.programId, locale)}
              aria-current={version.programId === current ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center rounded-full border border-ink-600 bg-ink-900 px-4 text-base text-ink-200 transition-colors hover:border-ink-500 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none",
                "aria-[current=page]:border-ink-50 aria-[current=page]:bg-ink-50 aria-[current=page]:font-medium aria-[current=page]:text-ink-900",
              )}
            >
              {t(`programs.focus.${version.focus}`)}
            </Link>
          </li>
        ))}
      </ul>
      {hint ? (
        <p className="mt-2 text-sm text-ink-300">{t("programs.focus.hint")}</p>
      ) : null}
    </div>
  );
};
