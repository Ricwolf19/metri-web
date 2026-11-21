"use client";

import type { Format } from "@number-flow/react";

import { CameraIcon, ChevronRightIcon, GearIcon } from "@/components/icons";
import { BodyTrend, LATEST } from "@/components/marketing/tour/BodyTrend";
import { ConsistencyCalendar } from "@/components/marketing/tour/ConsistencyCalendar";
import { DEMO } from "@/components/marketing/tour/demo";
import { Rise, TAB_POP, useBeat } from "@/components/marketing/tour/live";
import {
  MockButton,
  MockCard,
  MockIconBox,
  MockSection,
  MockStat,
} from "@/components/marketing/tour/mock-ui";
import { MockRoll, ONE_DECIMAL } from "@/components/marketing/tour/MockRoll";
import { PhoneChrome } from "@/components/marketing/tour/PhoneChrome";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Metrics' loop, 7.5 s in all (the download phone's dwell per tab):
 * 0. The seam: the chart is empty, the stats sit on week one, the month is
 *    unpainted. Everything snaps here.
 * 1. The weekly-average line draws in left to right, each dot as the stroke
 *    reaches it, while the Body stats roll from week one to this week.
 * 2. The readout reads the latest point.
 * 3. A finger lands on the chart (Week of Oct 22); 4–6. it drags right,
 *    point by point, to this week, the readout following it (1.21 scrubbing).
 * 7. The finger lifts; the Progress photos camera blinks its shutter.
 * 8. The content glides up to Consistency, the summary and Activity & sleep.
 * 9. The month paints day by day; steps, active energy and sleep roll up.
 * 10. Today's session lands: its square turns lime, the streak ticks to 12.
 * 11. Back to the top: the still frame (chart drawn, readout on the latest
 *     point, today done), complete on its own.
 */
const BEATS = [250, 1000, 500, 400, 250, 350, 400, 600, 800, 800, 700, 1450];

/** The beats the finger rests on the chart, and the weekly point under it. */
const SCRUB: Record<number, number> = {
  3: LATEST - 3,
  4: LATEST - 2,
  5: LATEST - 1,
  6: LATEST,
};

/** How far beats 8–10 scroll: the Consistency label tucks under the top pill
 * and the month, the summary and the Activity & sleep stats fill the screen,
 * above the tab bar from a 16rem phone up. */
const SCROLL = 424;

/** Week one of the chart, which the Body stats roll from. */
const WEEK_ONE = { avg: DEMO.body.pastWeekAvgKg[0], delta: 0, waist: 0 };

const SIGNED: Format = { ...ONE_DECIMAL, signDisplay: "exceptZero" };
const TWO_DIGITS: Format = { minimumIntegerDigits: 2 };

/** Sleep as the app prints it ("7:20"), from "h:mm". */
const [SLEEP_H, SLEEP_M] = DEMO.activity.sleep.split(":").map(Number);

/** The app's `fmtVol`: four digits become "8.4k". */
const kilo = (n: number) => Number((n / 1000).toFixed(1));

/** Metrics tab, in the app's default order (1.20: it leads with Body and
 * Photos): Body, Progress photos, Consistency, the summary and Activity &
 * sleep, each fading up in turn when the phone comes alive. */
export const MetricsScreen = () => {
  const t = useT();
  const beat = useBeat(BEATS);

  const instant = beat === 0;
  const animated = !instant;
  const drawn = beat >= 1;
  const pick = SCRUB[beat] ?? null;
  const shutter = beat === 7;
  const scrolled = beat >= 8 && beat <= 10;
  const painted = beat >= 9;
  const todayDone = beat >= 10;
  const body = drawn
    ? {
        avg: DEMO.body.weekAvgKg,
        delta: DEMO.body.vsLastWeekKg,
        waist: DEMO.body.waistDeltaCm,
      }
    : WEEK_ONE;

  return (
    <PhoneChrome tab="metrics" scroll={scrolled ? SCROLL : 0} instant={instant}>
      <Rise order={0}>
        <MockSection
          label={t("tour.mock.metrics.body")}
          right={
            <span className="flex items-center gap-1 text-[8.5px] font-semibold text-ink-400">
              <GearIcon size={10} />
              {t("tour.mock.customize")}
            </span>
          }
        />
        <MockCard>
          <div className="flex gap-1">
            <MockStat
              fit
              label={t("tour.mock.metrics.weekAverage")}
              value={
                <MockRoll
                  value={body.avg}
                  format={ONE_DECIMAL}
                  animated={animated}
                />
              }
              unit="kg"
            />
            <MockStat
              fit
              label={t("tour.mock.metrics.vsLastWeek")}
              value={
                <MockRoll
                  value={body.delta}
                  format={SIGNED}
                  animated={animated}
                />
              }
              unit="kg"
            />
            <MockStat
              fit
              label={t("tour.mock.metrics.waist")}
              value={
                <MockRoll
                  value={body.waist}
                  format={SIGNED}
                  animated={animated}
                />
              }
              unit="cm"
            />
          </div>
          <div className="mt-3">
            <BodyTrend
              drawn={drawn}
              read={beat >= 2}
              pick={pick}
              touch={beat === 3}
              slide={beat >= 4 && beat <= 6}
              instant={instant}
            />
          </div>
          <div className="mt-3 flex gap-1.5">
            <MockButton variant="brand">
              {t("tour.mock.metrics.weighIn")}
            </MockButton>
            <MockButton>{t("tour.mock.metrics.checkin")}</MockButton>
          </div>
        </MockCard>
      </Rise>

      <Rise order={1} className="mt-5">
        <MockCard className="flex items-center">
          <MockIconBox className="relative mr-3 overflow-hidden">
            <CameraIcon size={15} className={cn(shutter && TAB_POP)} />
            {/* The shutter: one white blink over the tile. */}
            {shutter && (
              <span className="absolute inset-0 animate-[metri-screen-in_320ms_ease-out_reverse_both] bg-ink-50/70" />
            )}
          </MockIconBox>
          <span className="min-w-0 flex-1 pr-1.5">
            <span className="block truncate text-[11px] leading-[14px] font-semibold text-ink-50">
              {t("tour.mock.progressPhotos")}
            </span>
            <span className="mt-0.5 line-clamp-2 block text-[10px] leading-[13px] text-ink-400">
              {t("tour.mock.metrics.photosBody")}
            </span>
          </span>
          <ChevronRightIcon
            size={15}
            className={cn(
              "shrink-0 text-ink-400 transition-transform duration-300 ease-out",
              shutter && "translate-x-0.5",
            )}
          />
        </MockCard>
      </Rise>

      <Rise order={2} className="mt-5">
        <MockSection label={t("tour.mock.metrics.consistency")} />
        <ConsistencyCalendar
          painted={painted}
          todayDone={todayDone}
          landing={beat === 10}
          instant={instant}
        />
      </Rise>

      <Rise order={3} className="mt-5">
        <MockCard className="flex gap-2">
          <MockStat
            label={t("tour.mock.metrics.streak")}
            value={
              <MockRoll
                value={
                  todayDone
                    ? DEMO.training.streakDays
                    : DEMO.training.streakDays - 1
                }
                animated={animated}
              />
            }
            unit={t("tour.mock.metrics.days")}
          />
          <MockStat
            label={t("tour.mock.metrics.thisWeek")}
            value={`${kilo(DEMO.training.weekVolumeKg).toFixed(1)}k`}
            unit="kg"
          />
        </MockCard>
      </Rise>

      <Rise order={4} className="mt-5">
        <MockSection label={t("tour.mock.metrics.health")} />
        <MockCard>
          <div className="flex gap-1">
            <MockStat
              fit
              label={t("tour.mock.metrics.steps")}
              value={
                <MockRoll
                  value={painted ? kilo(DEMO.activity.steps) : 0}
                  format={ONE_DECIMAL}
                  suffix="k"
                  animated={animated}
                />
              }
            />
            <MockStat
              fit
              label={t("tour.mock.metrics.activeToday")}
              value={
                <MockRoll
                  value={painted ? DEMO.activity.activeKcal : 0}
                  animated={animated}
                />
              }
              unit="kcal"
            />
            <MockStat
              fit
              label={t("tour.mock.metrics.lastNight")}
              value={
                <>
                  <MockRoll value={painted ? SLEEP_H : 0} animated={animated} />
                  :
                  <MockRoll
                    value={painted ? SLEEP_M : 0}
                    format={TWO_DIGITS}
                    animated={animated}
                  />
                </>
              }
              unit="h"
            />
          </div>
        </MockCard>
      </Rise>
    </PhoneChrome>
  );
};
