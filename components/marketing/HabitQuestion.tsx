"use client";

import { CheckIcon } from "@/components/icons";
import {
  HABIT_QUESTIONS,
  type HabitAnswers,
  type HabitId,
} from "@/components/marketing/evidence";
import { ScrollHint } from "@/components/ui/ScrollHint";
import { useI18n } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

/**
 * One habit question as a row of the check's list: its number (a check once
 * answered) and the question, then its choices as radio chips on one line
 * that scrolls sideways when it doesn't fit. Side by side from `md`.
 */
export const HabitQuestion = <Q extends HabitId>({
  id,
  index,
  name,
  value,
  onChange,
}: {
  id: Q;
  index: number;
  name: string;
  value: HabitAnswers[Q];
  onChange: (value: (typeof HABIT_QUESTIONS)[Q][number]) => void;
}) => {
  const { t } = useI18n();
  const labelId = `${name}-label`;
  const answered = value !== undefined;
  return (
    <li className="grid gap-3 py-4 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] md:items-center md:gap-8">
      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden
          className={cn(
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-xs transition-colors",
            answered
              ? "border-brand/50 bg-brand/15 text-brand"
              : "border-ink-600 text-ink-400",
          )}
        >
          {answered ? <CheckIcon size={14} /> : index}
        </span>
        <p id={labelId} className="font-medium text-ink-100 sm:text-sm">
          {t(`habits.q.${id as HabitId}`)}
        </p>
      </div>
      <div role="radiogroup" aria-labelledby={labelId} className="min-w-0">
        <ScrollHint className="grid grid-cols-1">
          <div className="relative -m-1 flex scrollbar-none gap-2 overflow-x-auto p-1">
            {HABIT_QUESTIONS[id].map((choice) => (
              <label
                key={choice}
                className="shrink-0 cursor-pointer rounded-full border border-ink-600 bg-ink-900 px-3.5 py-2 text-sm font-medium whitespace-nowrap text-ink-200 transition-colors hover:border-ink-500 has-[:checked]:border-brand/60 has-[:checked]:bg-brand/10 has-[:checked]:text-ink-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/50"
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
      </div>
    </li>
  );
};
