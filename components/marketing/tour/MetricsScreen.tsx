"use client";

import type { Format } from "@number-flow/react";
import type { ComponentType } from "react";

import {
  ActivityIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  FlameIcon,
  HistoryIcon,
  type IconProps,
  ShareIcon,
} from "@/components/icons";
import { BodyDueCard } from "@/components/marketing/tour/BodyDueCard";
import { BodyTrend } from "@/components/marketing/tour/BodyTrend";
import { DEMO, type DemoBalance } from "@/components/marketing/tour/demo";
import { GROW, Rise, TAB_POP, useBeat } from "@/components/marketing/tour/live";
import {
  ADVANCE,
  FIT_BOX,
  fillSlots,
  fitFont,
  MockCard,
  MockChip,
  MockIconBox,
  MockLabel,
  MockSection,
  MockSectionAction,
  MockSegmented,
  MockScrollRow,
  MockStat,
  MockStatRow,
  MockTap,
} from "@/components/marketing/tour/mock-ui";
import { MockRoll, ONE_DECIMAL } from "@/components/marketing/tour/MockRoll";
import {
  BALANCE_SWATCH,
  type MockMapView,
  MuscleMap,
} from "@/components/marketing/tour/MuscleMap";
import {
  type MockScroll,
  PhoneChrome,
} from "@/components/marketing/tour/PhoneChrome";
import { MockWeekStrip } from "@/components/marketing/tour/WeekStrip";
import { useT } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/en";
import { WEEKLY_SET_TARGET } from "@/lib/training/muscle-load";
import { muscleHeadKey, type MuscleHead } from "@/lib/training/muscles";
import { cn } from "@/lib/utils";

/**
 * Metrics' loop, 7.5 s in all (the download phone's dwell per tab):
 * 0. The top of the tab: the calendar on last week, the way into the
 *    timeline under it, the body map on Balance. The seam: everything snaps
 *    here.
 * 1. The strip glides to this week, today ringed and trained; the timeline's
 *    glyph pops.
 * 2. The content glides down to the body map, the jump row pinning over it
 *    with its chip lit.
 * 3. A tap on the Fatigue card; 4. the figure repaints (today's Side B, the
 *    chest, shoulders, triceps and abs, the reddest), its hint and legend
 *    with it.
 * 5. On to this week's sets per muscle: the bars grow to Wednesday's count
 *    against the 10–20 band.
 * 6. On to the exercise trends: the gains roll up.
 * 7. On to the body: the weigh-in up to date, the check-in due today, and the
 *    weekly-average line draws in against the plan.
 * 8. On to Activity & sleep, its chip glided into view: steps and active
 *    energy roll in.
 * 9. Back to the top on Balance: the still frame, complete on its own.
 */
const BEATS = [400, 700, 700, 400, 900, 1000, 800, 1000, 800, 800];

const THIS_WEEK = 1;
const MAP = 2;
const TAP_FATIGUE = 3;
const FATIGUE = 4;
const WEEK = 5;
const TRENDS = 6;
const BODY = 7;
const HEALTH = 8;
const TOP = 9;

/** Where each glide lands: a section under the pinned jump row, then the
 * end of the tab. */
const SCROLL: Record<number, MockScroll> = {
  [MAP]: { to: "map" },
  [TAP_FATIGUE]: { to: "map" },
  [FATIGUE]: { to: "map" },
  [WEEK]: { to: "week" },
  [TRENDS]: { to: "trends" },
  [BODY]: { to: "body" },
  [HEALTH]: { to: "health", align: "end" },
};

/** The jump row's stops, in page order (`METRICS_JUMPS`): the calendar first. */
const JUMPS: TranslationKey[] = [
  "tour.mock.home.calendar",
  "tour.mock.metrics.bodyMap",
  "tour.mock.jump.weekSets",
  "tour.mock.metrics.trends",
  "tour.mock.metrics.body",
  "tour.mock.metrics.health",
];

/** The jump row's chip lit on each glide: the section being read. */
const LIT: Record<number, number> = {
  [MAP]: 1,
  [TAP_FATIGUE]: 1,
  [FATIGUE]: 1,
  [WEEK]: 2,
  [TRENDS]: 3,
  [BODY]: 4,
  [HEALTH]: 5,
};

const SIGNED: Format = { ...ONE_DECIMAL, signDisplay: "exceptZero" };

/** The views, as the app's `ChoiceCarousel` offers them. */
const VIEWS: {
  view: MockMapView | "strength";
  label: TranslationKey;
  caption: TranslationKey;
  icon: ComponentType<IconProps>;
}[] = [
  {
    view: "balance",
    label: "body.view.balance",
    caption: "tour.mock.metrics.balanceCaption",
    icon: ActivityIcon,
  },
  {
    view: "fatigue",
    label: "body.view.fatigue",
    caption: "tour.mock.metrics.fatigueCaption",
    icon: FlameIcon,
  },
  {
    view: "strength",
    label: "body.view.strength",
    caption: "tour.mock.metrics.strengthCaption",
    icon: HistoryIcon,
  },
];

const LEGEND: Record<MockMapView, { swatch: string; key: TranslationKey }[]> = {
  balance: [
    { swatch: BALANCE_SWATCH.untrained, key: "body.legend.untrained" },
    { swatch: BALANCE_SWATCH.low, key: "body.legend.low" },
    { swatch: BALANCE_SWATCH.optimal, key: "body.legend.optimal" },
    { swatch: BALANCE_SWATCH.high, key: "body.legend.high" },
  ],
  fatigue: [
    { swatch: BALANCE_SWATCH.untrained, key: "body.legend.fresh" },
    { swatch: "bg-red-500", key: "body.legend.fatigued" },
  ],
};

const WINDOWS: TranslationKey[] = [
  "body.window.7",
  "body.window.30",
  "body.window.90",
];

const { min: SET_MIN, max: SET_MAX } = WEEKLY_SET_TARGET;
/** The bar's scale runs to 1.5 × the target's top (`barShare`). */
const BAR_MAX = SET_MAX * 1.5;
const share = (sets: number) => `${Math.min(1, sets / BAR_MAX) * 100}%`;

/** A week's count against the target, as `muscleBalance` grades it. */
const gradeOf = (sets: number): DemoBalance =>
  sets <= 0
    ? "untrained"
    : sets < SET_MIN
      ? "low"
      : sets > SET_MAX
        ? "high"
        : "optimal";

/** This week's muscles two to a row, head to toe (`WeekSetsCard`). */
const WEEK_ROWS = (() => {
  const heads = Object.entries(DEMO.weekSets) as [MuscleHead, number][];
  const rows: [MuscleHead, number][][] = [];
  for (let i = 0; i < heads.length; i += 2) rows.push(heads.slice(i, i + 2));
  return rows;
})();

const LIFTS: TranslationKey[] = [
  "tour.mock.metrics.lift1",
  "tour.mock.metrics.lift2",
  "tour.mock.metrics.lift3",
];

const kilo = (n: number) => Math.round(n / 100) / 10;
const clock = (minutes: number) =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;

/** A section's share glyph on its title line (the app's `ShareCardButton`:
 * a ghost button), on the week's sets and the body. */
const ShareGlyph = () => (
  <span className="-my-1 flex h-[22px] w-[22px] items-center justify-center text-ink-400">
    <ShareIcon size={13} />
  </span>
);

/** Metrics tab, in the app's fixed order under its jump row: the calendar
 * with the way into the timeline, the body map with this week's sets per
 * muscle under it, the exercise trends, the body (its weigh-in and check-in
 * first), and Activity & sleep last, each heading with its manual's "?". */
export const MetricsScreen = () => {
  const t = useT();
  const beat = useBeat(BEATS);
  const instant = beat === 0;
  const animated = !instant;
  // Fatigue from the tap until the glide back up, which repaints Balance.
  const view: MockMapView =
    beat >= FATIGUE && beat < TOP ? "fatigue" : "balance";
  const tap = beat === TAP_FATIGUE ? 1 : null;
  const scroll = SCROLL[beat] ?? null;
  const weekShown = beat >= WEEK;
  const trendsShown = beat >= TRENDS;
  const bodyShown = beat >= BODY;
  const healthShown = beat >= HEALTH;
  const selected = view === "balance" ? 0 : 1;

  return (
    <PhoneChrome
      tab="metrics"
      title={t("tour.tab.metrics")}
      jump={{ items: JUMPS, active: LIT[beat] ?? null }}
      scroll={scroll}
      instant={instant}
    >
      <Rise order={0}>
        <MockSection
          className="mt-0"
          label={t("tour.mock.home.calendar")}
          info
          right={
            <MockSectionAction
              label={t("tour.mock.home.month")}
              icon={ChevronDownIcon}
            />
          }
        />
        <MockWeekStrip thisWeek={beat >= THIS_WEEK} instant={instant} />
        {/* The way into the timeline: the whole history, day by day. */}
        <MockCard className="mt-2 flex items-center">
          <MockIconBox className="mr-3">
            <HistoryIcon
              size={15}
              className={cn(beat === THIS_WEEK && TAB_POP)}
            />
          </MockIconBox>
          <span className="min-w-0 flex-1 pr-1.5">
            <span className="block truncate text-[11px] leading-[14px] font-semibold text-ink-50">
              {t("tour.mock.home.timeline")}
            </span>
            <span className="mt-0.5 block text-[10px] leading-[13px] text-ink-300">
              {t("tour.mock.metrics.timelineBody")}
            </span>
          </span>
          <ChevronRightIcon size={15} className="shrink-0 text-ink-400" />
        </MockCard>
      </Rise>

      <Rise order={1} anchor="map">
        <MockSection label={t("tour.mock.metrics.bodyMap")} info />
        <MockCard>
          {/* The views scroll sideways from the card's edge (its `bleed`), the
              far end fading while it hides the last card. */}
          <div className="-mx-3.5">
            <MockScrollRow instant={instant} className="px-3.5">
              {VIEWS.map(({ view: v, label, caption, icon: Icon }, i) => {
                const active = i === selected;
                return (
                  <span
                    key={v}
                    className={cn(
                      "relative min-h-[50px] w-[104px] shrink-0 rounded-[11px] border px-2.5 py-2",
                      active
                        ? "border-brand/50 bg-brand/15"
                        : "border-ink-700 bg-ink-800",
                      !instant && "transition-colors duration-200",
                    )}
                  >
                    <span
                      className={cn(
                        "flex items-center gap-1.5 text-[10px] leading-[13px] font-semibold",
                        active ? "text-brand" : "text-ink-100",
                      )}
                    >
                      <Icon
                        size={11}
                        strokeWidth={2.2}
                        className={active ? "text-brand" : "text-ink-400"}
                      />
                      {t(label)}
                    </span>
                    <span className="mt-1 line-clamp-2 block text-[8.5px] leading-[11px] text-ink-300">
                      {t(caption)}
                    </span>
                    {tap === i && <MockTap />}
                  </span>
                );
              })}
            </MockScrollRow>
          </div>
          {/* Two lines held, so the shorter hint never moves the figure on a
              wide phone. */}
          <p className="mt-2 line-clamp-3 min-h-[24px] text-[8.5px] leading-[12px] text-ink-300">
            {view === "balance"
              ? t("tour.mock.metrics.balanceHint", {
                  min: SET_MIN,
                  max: SET_MAX,
                })
              : t("tour.mock.metrics.fatigueHint")}
          </p>
          {/* The windows' chip row (`ChipRow`), from the card's edge too. */}
          <div className="-mx-3.5 mt-1.5">
            <MockScrollRow instant={instant} className="px-3.5">
              {WINDOWS.map((key, i) => (
                <MockChip
                  key={key}
                  label={t(key)}
                  active={i === 1}
                  instant={instant}
                />
              ))}
            </MockScrollRow>
          </div>
          <MuscleMap
            view={view}
            instant={instant}
            className="mx-auto mt-3 h-[200px]"
          />
          <MockSegmented
            size="sm"
            options={[
              t("tour.mock.metrics.front"),
              t("tour.mock.metrics.back"),
            ]}
            value={0}
            className="mx-auto mt-2 w-[146px]"
          />
          <div className="mt-3 flex min-h-[22px] flex-wrap content-start gap-x-3 gap-y-1">
            {LEGEND[view].map(({ swatch, key }) => (
              <span
                key={key}
                className="flex items-center gap-1 text-[8px] leading-[10px] text-ink-400"
              >
                <span className={cn("h-2 w-2 rounded-full", swatch)} />
                {t(key)}
              </span>
            ))}
          </div>
          <p className="mt-2 text-[8.5px] leading-[12px] text-brand">
            {t("tour.mock.metrics.tapMuscle")}
          </p>
        </MockCard>
      </Rise>

      <Rise order={2} anchor="week">
        <MockSection
          label={t("tour.mock.metrics.weekSets")}
          info
          right={<ShareGlyph />}
          hint={t("tour.mock.metrics.weekSetsHint", {
            min: SET_MIN,
            max: SET_MAX,
          })}
        />
        <MockCard className="py-2.5">
          {WEEK_ROWS.map((row) => (
            <div key={row[0][0]} className="flex gap-3">
              {row.map(([head, sets], i) => {
                const muscle = t(muscleHeadKey(head));
                return (
                  <span
                    key={head}
                    className="flex min-h-[28px] min-w-0 flex-1 flex-col justify-center"
                  >
                    <span className="flex items-baseline">
                      {/* The app fits the name to its column
                        (`adjustsFontSizeToFit`). */}
                      <span className={cn("min-w-0 flex-1", FIT_BOX)}>
                        <span
                          className="block truncate leading-[11px] text-ink-200"
                          style={{
                            fontSize: fitFont(muscle, 8.5, ADVANCE.sans),
                          }}
                        >
                          {muscle}
                        </span>
                      </span>
                      <span className="ml-1.5 shrink-0 font-mono text-[8.5px] leading-[11px] font-medium text-ink-50">
                        {sets}
                      </span>
                    </span>
                    <span className="relative mt-1 flex h-2 items-center">
                      <span className="h-1 w-full overflow-hidden rounded-full bg-ink-600">
                        <span
                          className={cn(
                            "block h-full rounded-full",
                            BALANCE_SWATCH[gradeOf(sets)],
                            !instant && GROW,
                          )}
                          style={{
                            width: weekShown ? share(sets) : 0,
                            transitionDelay: weekShown
                              ? `${i * 60}ms`
                              : undefined,
                          }}
                        />
                      </span>
                      {/* The target band, drawn over the fill. */}
                      <span
                        className="absolute inset-y-0 rounded-[2px] border border-ink-300"
                        style={{
                          left: share(SET_MIN),
                          width: `${((SET_MAX - SET_MIN) / BAR_MAX) * 100}%`,
                        }}
                      />
                    </span>
                  </span>
                );
              })}
              {row.length < 2 && <span className="flex-1" />}
            </div>
          ))}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[8px] leading-[10px] text-ink-400">
            <span className="flex items-center gap-1">
              <span className="h-[7px] w-[11px] rounded-[2px] border border-ink-300" />
              {t("tour.mock.metrics.weekSetsTarget", {
                min: SET_MIN,
                max: SET_MAX,
              })}
            </span>
            {(["low", "optimal", "high"] as const).map((grade) => (
              <span key={grade} className="flex items-center gap-1">
                <span
                  className={cn("h-2 w-2 rounded-full", BALANCE_SWATCH[grade])}
                />
                {t(`body.legend.${grade}`)}
              </span>
            ))}
          </div>
          <p className="mt-2 text-[8.5px] leading-[12px] text-brand">
            {t("tour.mock.metrics.weekSetsTap")}
          </p>
        </MockCard>
      </Rise>

      <Rise order={3} anchor="trends">
        <MockSection label={t("tour.mock.metrics.trends")} info />
        <MockCard className="py-1">
          <p className="py-2 text-[10px] leading-[13px] text-ink-200">
            {t("tour.mock.metrics.trendsActive", {
              exercises: DEMO.training.activeExercises,
              sessions: DEMO.training.sessions30d,
            })}
          </p>
          <div className="border-t border-ink-700 py-2">
            <MockLabel>{t("tour.mock.metrics.trendsImproved")}</MockLabel>
            <p className="mt-0.5 text-[8.5px] leading-[11px] text-ink-300">
              {t("tour.mock.metrics.trendsImprovedHint")}
            </p>
          </div>
          {DEMO.training.improved.map((lift, i) => (
            <div
              key={LIFTS[i]}
              className="flex items-center border-t border-ink-700 py-2"
            >
              <span className="min-w-0 flex-1 pr-1.5">
                <span className="line-clamp-2 block text-[10px] leading-[13px] font-semibold text-ink-50">
                  {t(LIFTS[i])}
                </span>
                <span className="mt-0.5 flex flex-wrap gap-x-1.5 text-[8.5px] leading-[11px]">
                  <span className="text-brand tabular-nums">
                    {fillSlots(t("tour.mock.metrics.trendsDelta"), {
                      kg: (
                        <MockRoll
                          value={trendsShown ? lift.deltaKg : 0}
                          animated={animated}
                        />
                      ),
                      pct: (
                        <MockRoll
                          value={trendsShown ? lift.pct : 0}
                          animated={animated}
                        />
                      ),
                    })}
                  </span>
                  <span className="text-ink-400">
                    {t("tour.mock.metrics.sessions", { n: lift.sessions })}
                  </span>
                </span>
              </span>
              <ChevronRightIcon size={12} className="shrink-0 text-ink-400" />
            </div>
          ))}
        </MockCard>
      </Rise>

      <Rise order={4} anchor="body">
        <MockSection
          label={t("tour.mock.metrics.body")}
          info
          right={<ShareGlyph />}
        />
        <BodyDueCard />
        <MockCard>
          <MockStatRow>
            <MockStat
              label={t("tour.mock.metrics.weekAverage")}
              value={
                <MockRoll
                  value={DEMO.body.weekAvgKg}
                  format={ONE_DECIMAL}
                  animated={animated}
                />
              }
              unit="kg"
            />
            <MockStat
              label={t("tour.mock.metrics.vsLastWeek")}
              value={
                <MockRoll
                  value={DEMO.body.vsLastWeekKg}
                  format={SIGNED}
                  animated={animated}
                />
              }
              unit="kg"
            />
            <MockStat
              label={t("tour.mock.metrics.waist")}
              value={
                <MockRoll
                  value={DEMO.body.waistDeltaCm}
                  format={SIGNED}
                  animated={animated}
                />
              }
              unit="cm"
            />
          </MockStatRow>
          <div className="mt-3">
            <BodyTrend drawn={bodyShown} instant={instant} />
          </div>
          <p className="mt-2.5 text-[10px] leading-[14px] text-brand">
            {t("tour.mock.metrics.onTrack")}
          </p>
          <p className="text-[8.5px] leading-[12px] font-medium text-brand underline">
            {t("tour.mock.metrics.howToRead")}
          </p>
        </MockCard>
      </Rise>

      <Rise order={5} anchor="health">
        <MockSection label={t("tour.mock.metrics.health")} info />
        <MockCard>
          <MockStatRow>
            <MockStat
              label={t("tour.mock.metrics.steps")}
              value={
                <MockRoll
                  value={healthShown ? kilo(DEMO.activity.steps) : 0}
                  format={ONE_DECIMAL}
                  suffix="k"
                  animated={animated}
                />
              }
            />
            <MockStat
              label={t("tour.mock.metrics.activeToday")}
              value={
                <MockRoll
                  value={healthShown ? DEMO.activity.activeKcal : 0}
                  animated={animated}
                />
              }
              unit="kcal"
            />
            <MockStat
              label={t("tour.mock.metrics.lastNight")}
              value={clock(DEMO.activity.sleepMin)}
              unit="h"
            />
          </MockStatRow>
          <p className="mt-2.5 text-[8.5px] leading-[12px] text-ink-300">
            {t("tour.mock.metrics.average", {
              steps: DEMO.activity.average.steps,
              kcal: DEMO.activity.average.activeKcal,
              sleep: clock(DEMO.activity.average.sleepMin),
            })}
          </p>
          <div className="mt-3 border-t border-ink-700 pt-2">
            <p className="text-[8.5px] leading-[12px] text-ink-300">
              {t("tour.mock.metrics.manualNote")}
            </p>
          </div>
        </MockCard>
      </Rise>
    </PhoneChrome>
  );
};
