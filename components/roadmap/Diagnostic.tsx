"use client";

import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { ArrowLeftIcon } from "@/components/icons";
import { BodyFatQuestion } from "@/components/roadmap/BodyFatQuestion";
import { ChoiceCards } from "@/components/roadmap/ChoiceCards";
import {
  type DiagnosticValues,
  QUESTION_FIELDS,
  RADIO_QUESTIONS,
  toAnswers,
  toFormValues,
} from "@/components/roadmap/diagnostic-form";
import { QuestionError } from "@/components/roadmap/QuestionError";
import { WeightQuestion } from "@/components/roadmap/WeightQuestion";
import { FlowBar, rewindFlow } from "@/components/shared/FlowBar";
import { Button } from "@/components/ui/button";
import { StableLabel } from "@/components/ui/StableLabel";
import type { CalcFacts } from "@/lib/calculators/prefill";
import { useT } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { type Answers, type Goal, QUESTIONS } from "@/lib/roadmap/diagnostic";

/**
 * The roadmap's intake: ten questions, one per screen, each validated before
 * the next. It opens on the first question (the page's intro holds Start, see
 * `RoadmapIntro`), which takes focus on a fresh start; a retake opens without
 * moving focus. Signed-in users start with their sex, body fat, weight and
 * phase filled in from their account; a retake starts from the last answers.
 * A fresh start with a `goal` (the landing's goal picker) has that question
 * answered and opens on the next one.
 * Back, the progress and Next sit in a `FlowBar` pinned under the header,
 * Back there from the first question (disabled), so neither button moves from
 * one question to the next.
 */
export const Diagnostic = ({
  previous,
  facts,
  imperial,
  goal = null,
  onComplete,
  onCancel,
}: {
  previous: Answers | null;
  facts: CalcFacts | null;
  imperial: boolean;
  /** A goal a link chose; ignored on a retake. */
  goal?: Goal | null;
  onComplete: (answers: Answers) => void;
  onCancel?: () => void;
}) => {
  const t = useT();
  const [index, setIndex] = useState(() =>
    previous === null && goal !== null ? 1 : 0,
  );
  const heading = useRef<HTMLHeadingElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  // A fresh start came from the intro's Start or a link that chose the goal:
  // its question takes focus.
  const moved = useRef(previous === null);
  const form = useForm<DiagnosticValues>({
    defaultValues: toFormValues(previous, facts, imperial, goal),
  });
  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
  } = form;

  // Each new question takes focus, so a screen reader starts reading it. A
  // reader who had scrolled down through the last one starts it from its top.
  useEffect(() => {
    if (!moved.current) return;
    rewindFlow(bar.current);
    heading.current?.focus();
  }, [index]);

  const question = QUESTIONS[index];
  const last = index === QUESTIONS.length - 1;
  const radio = RADIO_QUESTIONS[question];
  const hintId = `roadmap-${question}-hint`;
  const prefilled =
    previous === null &&
    ((question === "sex" && facts?.sex) ||
      (question === "bodyFat" && facts?.bodyFatPct) ||
      (question === "weight" && facts?.weightKg));

  const go = (to: number) => {
    moved.current = true;
    setIndex(to);
  };
  const next = async () => {
    if (await trigger(QUESTION_FIELDS[question])) go(index + 1);
  };
  const finish = handleSubmit((values) => {
    const answers = toAnswers(values, imperial);
    if (answers) onComplete(answers);
  });

  return (
    <FormProvider {...form}>
      <form
        data-flow
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void (last ? finish() : next());
        }}
        className="mx-auto max-w-xl"
      >
        {/* Below `sm` Back is its arrow alone: "Pregunta 10 de 10" and "Ver
            mi plan" leave no room for its word at 360px. */}
        <FlowBar ref={bar}>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={index === 0}
            onClick={() => go(index - 1)}
            className="max-sm:w-9 max-sm:px-0"
          >
            <ArrowLeftIcon size={16} />
            <span className="max-sm:sr-only">{t("roadmap.q.back")}</span>
          </Button>
          <div className="min-w-0 flex-1">
            <p className="truncate font-mono text-[11px] tracking-wide text-ink-400 uppercase">
              {t("roadmap.q.progress", {
                n: String(index + 1),
                total: String(QUESTIONS.length),
              })}
            </p>
            <div
              aria-hidden
              className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink-700"
            >
              <div
                className="h-full rounded-full bg-brand transition-[width] duration-300"
                style={{ width: `${((index + 1) / QUESTIONS.length) * 100}%` }}
              />
            </div>
          </div>
          <Button type="submit" size="sm" variant={last ? "brand" : "primary"}>
            <StableLabel
              labels={[t("roadmap.q.next"), t("roadmap.q.finish")]}
              current={last ? t("roadmap.q.finish") : t("roadmap.q.next")}
            />
          </Button>
        </FlowBar>

        <div className="mt-6 rounded-card border border-ink-600 bg-ink-800 p-5 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <h2
              ref={heading}
              tabIndex={-1}
              className="text-lg font-semibold text-balance text-ink-50 focus:outline-none"
            >
              {t(`roadmap.q.${question}` as TranslationKey)}
            </h2>
            {onCancel ? (
              <button
                type="button"
                onClick={onCancel}
                className="mt-1.5 shrink-0 text-xs font-medium text-ink-400 hover:text-ink-100"
              >
                {t("roadmap.cancel")}
              </button>
            ) : null}
          </div>
          {prefilled ? (
            <p className="mt-1 text-xs text-brand">
              {t("roadmap.q.prefilled")}
            </p>
          ) : null}

          <div className="mt-5">
            {radio ? (
              <>
                {radio.hint ? (
                  <p id={hintId} className="-mt-3 mb-4 text-sm text-ink-400">
                    {t(`roadmap.q.${question}.hint` as TranslationKey)}
                  </p>
                ) : null}
                <ChoiceCards
                  legend={t(`roadmap.q.${question}` as TranslationKey)}
                  choices={radio.values.map((value) => ({
                    value,
                    label: t(
                      `roadmap.q.${question}.${value}` as TranslationKey,
                    ),
                    description: radio.described
                      ? t(
                          `roadmap.q.${question}.${value}.desc` as TranslationKey,
                        )
                      : undefined,
                  }))}
                  registration={register(radio.field, {
                    required: t("roadmap.q.required"),
                  })}
                  describedBy={radio.hint ? hintId : undefined}
                  columns={radio.columns}
                />
                <QuestionError message={errors[radio.field]?.message} />
              </>
            ) : null}
            {question === "bodyFat" ? (
              <BodyFatQuestion hintId={hintId} />
            ) : null}
            {question === "weight" ? (
              <WeightQuestion imperial={imperial} hintId={hintId} />
            ) : null}
          </div>
        </div>
      </form>
    </FormProvider>
  );
};
