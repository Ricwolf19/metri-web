"use client";

import Link from "next/link";
import { useId, useState } from "react";

import { ArrowRightIcon } from "@/components/icons";
import { FocusLinks } from "@/components/programs/FocusLinks";
import { useI18n, useT } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import {
  FIT_ORDER,
  FIT_QUESTIONS,
  isAnswered,
  programFit,
  type FitAnswers,
  type FitQuestion,
  type FitTip,
} from "@/lib/programs/data/program-fit";

/** Typed by hand: a template over both unions would name pairs that don't exist (`q.days` with
 * "home"). `library.test.ts` holds every pair to both dictionaries. */
const answerKey = (question: FitQuestion, option: string): TranslationKey =>
  `programs.fit.a.${question}.${option}` as TranslationKey;

type FitLink = { href: string; label: string };

type Props = {
  /** Every program's page by its id: the programs themselves never reach the browser. */
  plans: Record<string, FitLink>;
  /** The guide for each thing worth working on, where there is one. */
  guides: Partial<Record<FitTip, FitLink>>;
};

/**
 * "Find your plan", as the app asks it (the same rules: `program-fit.ts` is its copy): six
 * questions, each a row of pills, then the level, why, the program that fits and what to work on
 * first. Nothing is stored or sent. The result is announced as it appears and as it changes.
 */
export const ProgramFit = ({ plans, guides }: Props) => {
  const { t, locale } = useI18n();
  const [answers, setAnswers] = useState<Partial<FitAnswers>>({});
  const fit = isAnswered(answers) ? programFit(answers) : null;
  const plan = fit && plans[fit.programId];
  return (
    <section
      id="fit"
      className="scroll-mt-24 rounded-card border border-ink-600 bg-ink-850 p-5 sm:p-7"
    >
      <h2 className="text-2xl font-bold tracking-tight text-ink-50">
        {t("programs.fit.title")}
      </h2>
      <p className="mt-1 text-base text-ink-300">{t("programs.fit.lead")}</p>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {FIT_ORDER.map((question) => (
          <Question
            key={question}
            question={question}
            value={answers[question]}
            onChange={(value) =>
              setAnswers((held) => ({ ...held, [question]: value }))
            }
          />
        ))}
      </div>
      <div role="status">
        {fit && plan ? (
          <div className="mt-8 border-t border-ink-600 pt-6">
            <p className="text-sm text-ink-300">
              {t("programs.fit.yourLevel")}
            </p>
            <p className="text-3xl font-bold text-accent">
              {t(`programs.fit.level.${fit.level}`)}
            </p>
            <p className="mt-1 text-base text-ink-200">
              {t(`programs.fit.why.${fit.levelReason}`)}
            </p>
            <Link
              href={plan.href}
              className="group mt-5 flex items-center justify-between gap-3 rounded-card border border-brand/40 bg-ink-800 p-4 transition-colors hover:border-brand focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none"
            >
              <span>
                <span className="block text-sm text-ink-300">
                  {t("programs.fit.yourPlan")}
                </span>
                <span className="block text-lg font-semibold text-ink-50">
                  {plan.label}
                </span>
              </span>
              <ArrowRightIcon
                size={18}
                className="shrink-0 text-accent transition-transform group-hover:translate-x-0.5"
              />
            </Link>
            <FocusLinks
              programId={fit.programId}
              hint
              t={t}
              locale={locale}
              className="mt-4"
            />
            <p className="mt-3 text-base text-ink-200">
              {t(`programs.fit.plan.${fit.planReason}`)}
            </p>
            {fit.needsDays ? (
              <p className="mt-2 text-base text-ink-200">
                {t("programs.fit.needsDays", { n: fit.needsDays })}
              </p>
            ) : null}
            {fit.tips.length ? (
              <>
                <h3 className="mt-6 text-lg font-semibold text-ink-50">
                  {t("programs.fit.first")}
                </h3>
                <ul className="mt-3 space-y-4">
                  {fit.tips.map((tip) => (
                    <Tip key={tip} tip={tip} guide={guides[tip]} />
                  ))}
                </ul>
              </>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
};

/** One question: native radios drawn as pills that wrap, none chosen until the reader does. */
const Question = ({
  question,
  value,
  onChange,
}: {
  question: FitQuestion;
  value: string | undefined;
  onChange: (value: string) => void;
}) => {
  const t = useT();
  const name = useId();
  return (
    <fieldset>
      <legend className="text-base font-medium text-ink-100">
        {t(`programs.fit.q.${question}`)}
      </legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {FIT_QUESTIONS[question].map((option) => (
          <label
            key={option}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-ink-600 bg-ink-900 px-4 text-base text-ink-200 transition-colors hover:border-ink-500 has-checked:border-ink-50 has-checked:bg-ink-50 has-checked:font-medium has-checked:text-ink-900 has-focus-visible:ring-2 has-focus-visible:ring-brand/40"
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            {t(answerKey(question, option))}
          </label>
        ))}
      </div>
    </fieldset>
  );
};

const Tip = ({ tip, guide }: { tip: FitTip; guide?: FitLink }) => {
  const t = useT();
  return (
    <li>
      <p className="font-medium text-ink-50">{t(`programs.fit.tip.${tip}`)}</p>
      <p className="text-base text-ink-300">
        {t(`programs.fit.tipBody.${tip}`)}
      </p>
      {guide ? (
        <Link
          href={guide.href}
          className="mt-1 inline-block text-sm font-semibold text-accent hover:underline"
        >
          {guide.label}
        </Link>
      ) : null}
    </li>
  );
};
