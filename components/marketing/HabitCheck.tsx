"use client";

import { useId, useState } from "react";

import { HeartIcon } from "@/components/icons";
import { CardHead } from "@/components/marketing/CardHead";
import {
  HABIT_IDS,
  type HabitAnswers,
  habitFindings,
  habitsComplete,
} from "@/components/marketing/evidence";
import { HabitQuestion } from "@/components/marketing/HabitQuestion";
import { HabitResult } from "@/components/marketing/HabitResult";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Five questions on the habits the why-training guide weighs most, and the
 * parts of it worth a read (`habitFindings`). The head carries the progress
 * (a segment per question) and Start over, disabled until there is something
 * to clear; the questions run as full-width rows; the result sits under them.
 * Nothing leaves the page: no storage, no event with the answers, no score.
 */
export const HabitCheck = () => {
  const { t } = useI18n();
  const uid = useId();
  const [answers, setAnswers] = useState<HabitAnswers>({});
  const answered = HABIT_IDS.filter((id) => answers[id] !== undefined).length;

  return (
    <div className="rounded-card border border-ink-600 bg-ink-800 p-6 sm:p-7">
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between md:gap-10">
        <div className="max-w-2xl min-w-0">
          <CardHead
            icon={HeartIcon}
            eyebrow={t("habits.kicker")}
            title={t("habits.title")}
            body={t("habits.body")}
            size="md"
          />
        </div>
        <div className="w-full md:w-64 md:shrink-0">
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[11px] tracking-wide text-ink-400 uppercase">
              {t("habits.progress", { n: answered, total: HABIT_IDS.length })}
            </p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={answered === 0}
              onClick={() => setAnswers({})}
              className="-mr-2"
            >
              {t("habits.reset")}
            </Button>
          </div>
          <div aria-hidden className="mt-2 grid grid-cols-5 gap-1.5">
            {HABIT_IDS.map((id) => (
              <span
                key={id}
                className={cn(
                  "h-1.5 rounded-full transition-colors duration-300",
                  answers[id] !== undefined ? "bg-brand" : "bg-ink-700",
                )}
              />
            ))}
          </div>
        </div>
      </div>

      <ol className="mt-6 divide-y divide-ink-700 border-y border-ink-700">
        {HABIT_IDS.map((id, i) => (
          <HabitQuestion
            key={id}
            id={id}
            index={i + 1}
            name={`${uid}-${id}`}
            value={answers[id]}
            onChange={(value) =>
              setAnswers((prev) => ({ ...prev, [id]: value }))
            }
          />
        ))}
      </ol>

      <div aria-live="polite" className="mt-6">
        <HabitResult
          complete={habitsComplete(answers)}
          findings={habitFindings(answers)}
        />
      </div>
    </div>
  );
};
