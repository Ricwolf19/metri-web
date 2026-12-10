"use client";

import Link from "next/link";
import { useId, useState } from "react";

import { ArrowRightIcon, CheckIcon, HeartIcon } from "@/components/icons";
import { CardHead } from "@/components/marketing/CardHead";
import {
  WHY_TRAIN_SLUG,
  HABIT_IDS,
  HABIT_QUESTIONS,
  HABIT_SECTIONS,
  type HabitAnswers,
  type HabitId,
  habitFindings,
  habitsComplete,
} from "@/components/marketing/evidence";
import { Button } from "@/components/ui/button";
import { ScrollHint } from "@/components/ui/ScrollHint";
import { useI18n } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { routePath } from "@/lib/i18n/routes";

/** One question as a row of radio chips on one line, scrolling sideways
 * when it doesn't fit. */
const HabitQuestion = <Q extends HabitId>({
  id,
  name,
  value,
  onChange,
}: {
  id: Q;
  name: string;
  value: HabitAnswers[Q];
  onChange: (value: (typeof HABIT_QUESTIONS)[Q][number]) => void;
}) => {
  const { t } = useI18n();
  return (
    <fieldset className="min-w-0">
      <legend className="font-medium text-ink-100 sm:text-sm">
        {t(`habits.q.${id as HabitId}`)}
      </legend>
      <ScrollHint className="mt-2 grid grid-cols-1">
        <div className="relative flex scrollbar-none gap-2 overflow-x-auto py-0.5">
          {HABIT_QUESTIONS[id].map((choice) => (
            <label
              key={choice}
              className="shrink-0 cursor-pointer rounded-full border border-ink-600 bg-ink-900 px-3.5 py-2 text-sm font-medium whitespace-nowrap text-ink-200 transition-colors hover:border-ink-500 has-[:checked]:border-brand/60 has-[:checked]:bg-brand/10 has-[:checked]:text-ink-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/50 has-[:focus-visible]:ring-inset"
            >
              <input
                type="radio"
                name={name}
                value={choice}
                checked={value === choice}
                onChange={() => onChange(choice)}
                className="sr-only"
              />
              {/* An id × choice key no template type narrows: each one
                  is held to the dictionary by `evidence.test.ts`. */}
              {t(`habits.q.${id}.${choice}` as TranslationKey)}
            </label>
          ))}
        </div>
      </ScrollHint>
    </fieldset>
  );
};

/**
 * Five questions on the habits the why-training guide weighs most, and the
 * parts of it worth a read (`habitFindings`). Nothing leaves the page: no
 * storage, no event with the answers, no score.
 */
export const HabitCheck = () => {
  const { t, locale } = useI18n();
  const uid = useId();
  const [answers, setAnswers] = useState<HabitAnswers>({});
  const answered = HABIT_IDS.filter((id) => answers[id] !== undefined).length;
  const complete = habitsComplete(answers);
  const findings = habitFindings(answers);
  const guide = `${routePath("docs", locale)}/${WHY_TRAIN_SLUG}`;

  return (
    <div className="rounded-card border border-ink-600 bg-ink-800 p-6 sm:p-7">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          <CardHead
            icon={HeartIcon}
            eyebrow={t("habits.kicker")}
            title={t("habits.title")}
            body={t("habits.body")}
            size="md"
          />
          <div className="mt-6 grid gap-5">
            {HABIT_IDS.map((id) => (
              <HabitQuestion
                key={id}
                id={id}
                name={`${uid}-${id}`}
                value={answers[id]}
                onChange={(value) =>
                  setAnswers((prev) => ({ ...prev, [id]: value }))
                }
              />
            ))}
          </div>
        </div>

        <div
          aria-live="polite"
          className="min-w-0 rounded-field border border-ink-600/70 bg-ink-900/60 p-5 lg:self-start"
        >
          {!complete ? (
            <>
              <p className="font-mono text-[11px] tracking-wide text-ink-400 uppercase">
                {t("habits.progress", {
                  n: answered,
                  total: HABIT_IDS.length,
                })}
              </p>
              <div
                aria-hidden
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-700"
              >
                <div
                  className="h-full rounded-full bg-brand transition-[width] duration-300"
                  style={{ width: `${(answered / HABIT_IDS.length) * 100}%` }}
                />
              </div>
              <p className="mt-4 text-pretty text-ink-300 sm:text-sm">
                {t("habits.waiting")}
              </p>
            </>
          ) : findings.length > 0 ? (
            <>
              <p className="font-mono text-[11px] tracking-wide text-brand uppercase">
                {t("habits.found")}
              </p>
              <ul className="mt-3 space-y-4">
                {findings.map((section) => (
                  <li key={section}>
                    <p className="text-pretty text-ink-100 sm:text-sm">
                      {t(`habits.result.${section}`)}
                    </p>
                    <Link
                      href={`${guide}#${HABIT_SECTIONS[section][locale]}`}
                      className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
                    >
                      {t("habits.read")}
                      <ArrowRightIcon size={14} />
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <p className="flex items-center gap-2 font-mono text-[11px] tracking-wide text-brand uppercase">
                <CheckIcon size={14} />
                {t("habits.progress", {
                  n: answered,
                  total: HABIT_IDS.length,
                })}
              </p>
              <p className="mt-3 text-pretty text-ink-100 sm:text-sm">
                {t("habits.clear")}
              </p>
              <Link
                href={guide}
                className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
              >
                {t("habits.readAll")}
                <ArrowRightIcon size={14} />
              </Link>
            </>
          )}
          {answered > 0 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-5"
              onClick={() => setAnswers({})}
            >
              {t("habits.reset")}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
};
