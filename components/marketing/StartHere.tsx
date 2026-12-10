"use client";

import Link from "next/link";

import { ArrowRightIcon, CompassIcon } from "@/components/icons";
import { CardHead } from "@/components/marketing/CardHead";
import { LiveCalculator } from "@/components/marketing/LiveCalculator";
import { Reveal } from "@/components/motion/Reveal";
import { GlowCard } from "@/components/shared/GlowCard";
import { Section, SectionHeading } from "@/components/shared/Section";
import { useI18n } from "@/lib/i18n";
import { routePath } from "@/lib/i18n/routes";
import { GOAL_PARAM, GOALS, QUESTIONS } from "@/lib/roadmap/diagnostic";

/** The roadmap's goals, each a link that opens its diagnostic answered. */
const GoalPicker = () => {
  const { t, locale } = useI18n();
  const roadmap = routePath("roadmap", locale);
  return (
    <GlowCard className="p-6 sm:p-7">
      <div className="max-w-2xl">
        <CardHead
          icon={CompassIcon}
          eyebrow={t("start.goal.kicker")}
          title={t("start.goal.title")}
          body={t("start.goal.body", { n: QUESTIONS.length - 1 })}
        />
      </div>
      {/* A row per goal on phones, tiles from `sm`; the odd last one spans
          the two-column row. */}
      <ul className="mt-6 grid gap-2 sm:grid-cols-2 sm:gap-3 lg:grid-cols-5 sm:[&>li:last-child:nth-child(odd)]:col-span-2 lg:[&>li:last-child:nth-child(odd)]:col-span-1">
        {GOALS.map((goal) => (
          <li key={goal} className="flex">
            <Link
              href={`${roadmap}?${GOAL_PARAM}=${goal}`}
              className="group flex w-full items-center gap-3 rounded-field border border-ink-600/70 bg-ink-900/60 px-4 py-3 transition-colors hover:border-brand/40 hover:bg-ink-900 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none lg:flex-col lg:items-start lg:py-4"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-semibold [overflow-wrap:anywhere] text-ink-50">
                  {t(`roadmap.q.goal.${goal}`)}
                </span>
                <span className="mt-0.5 block text-sm [overflow-wrap:anywhere] text-ink-300">
                  {t(`roadmap.q.goal.${goal}.desc`)}
                </span>
              </span>
              <ArrowRightIcon
                size={16}
                className="shrink-0 text-ink-500 transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
              />
            </Link>
          </li>
        ))}
      </ul>
    </GlowCard>
  );
};

/** The landing's first beat after the link strips: a goal that opens the
 * roadmap answered, then the most used calculators, live right here. */
export const StartHere = () => {
  const { t } = useI18n();
  return (
    <Section id="start" className="border-t border-ink-600/40">
      <SectionHeading
        eyebrow={t("start.eyebrow")}
        title={t("start.title")}
        highlight={t("start.highlight")}
        subtitle={t("start.subtitle")}
      />
      <div className="mt-12 grid gap-6">
        <Reveal>
          <GoalPicker />
        </Reveal>
        <Reveal delay={0.08}>
          <LiveCalculator />
        </Reveal>
      </div>
    </Section>
  );
};
