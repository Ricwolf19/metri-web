"use client";

import Link from "next/link";

import { ArrowRightIcon, CheckIcon, InfoIcon } from "@/components/icons";
import {
  HABIT_SECTIONS,
  type HabitSection,
  WHY_TRAIN_SLUG,
} from "@/components/marketing/evidence";
import { useI18n } from "@/lib/i18n";
import { routePath } from "@/lib/i18n/routes";

/**
 * Under the habit check's questions: a quiet line until all five are
 * answered, then a card per part of the why-training guide worth a read, or
 * a single line when the answers meet all of its marks.
 */
export const HabitResult = ({
  complete,
  findings,
}: {
  complete: boolean;
  findings: HabitSection[];
}) => {
  const { t, locale } = useI18n();
  const guide = `${routePath("docs", locale)}/${WHY_TRAIN_SLUG}`;

  if (!complete) {
    return (
      <p className="flex items-center gap-3 rounded-field border border-dashed border-ink-600 px-4 py-3.5 text-pretty text-ink-300 sm:text-sm">
        <InfoIcon size={16} className="shrink-0 text-ink-400" />
        {t("habits.waiting")}
      </p>
    );
  }

  if (findings.length === 0) {
    return (
      <div className="flex flex-col gap-3 rounded-field border border-brand/30 bg-brand/5 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <p className="flex items-start gap-3 text-pretty text-ink-100 sm:text-sm">
          <CheckIcon size={16} className="mt-[0.2em] shrink-0 text-brand" />
          {t("habits.clear")}
        </p>
        <Link
          href={guide}
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
        >
          {t("habits.readAll")}
          <ArrowRightIcon size={14} />
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="font-mono text-[11px] tracking-widest text-brand uppercase">
        {t("habits.found")}
      </p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {findings.map((section) => (
          <li
            key={section}
            className="flex flex-col rounded-field border border-ink-600/70 bg-ink-900/60 p-4"
          >
            <p className="text-pretty text-ink-100 sm:text-sm">
              {t(`habits.result.${section}`)}
            </p>
            <Link
              href={`${guide}#${HABIT_SECTIONS[section][locale]}`}
              className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-semibold text-accent hover:underline"
            >
              {t("habits.read")}
              <ArrowRightIcon size={14} />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
};
