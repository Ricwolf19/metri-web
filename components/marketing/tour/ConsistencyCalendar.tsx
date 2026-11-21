"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { DEMO, NOVEMBER, type DemoDay } from "@/components/marketing/tour/demo";
import { MockCard, MockTap } from "@/components/marketing/tour/mock-ui";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * The Consistency section's month (`TrainingCalendar`): ‹ November 2026 ›,
 * Monday-first letters and a 32 dp rounded square per date, painted as
 * `adherenceCell` does. Colour is never the only cue: trained is a lime fill
 * with dark digits, missed a red fill with its digits struck through, other
 * activity a mid-grey fill, rest a raised grey inside an outline, today a lime
 * ring until it is answered; days ahead are bare.
 */

/** A cell's fill and outline, and its digits' colour. The weight and the
 * strike are the mark's own (`markText`), so a fill only moves colours. */
type Paint = { box: string; ink: string };

const PAINT: Record<Exclude<DemoDay, null>, Paint> = {
  trained: { box: "border-transparent bg-brand", ink: "text-brand-contrast" },
  missed: {
    box: "border-transparent bg-red-500",
    ink: "text-brand-contrast decoration-brand-contrast",
  },
  active: { box: "border-transparent bg-ink-500", ink: "text-brand-contrast" },
  rest: { box: "border-ink-500 bg-ink-700", ink: "text-ink-300" },
};

/** A past day nothing has painted yet: the sunken grey of an unlogged day. */
const UNPAINTED: Paint = {
  box: "border-transparent bg-ink-750",
  ink: "text-ink-400 decoration-transparent",
};
const TODAY_OPEN: Paint = { box: "border-brand bg-ink-750", ink: "text-brand" };
const AHEAD: Paint = { box: "border-transparent", ink: "text-ink-500" };

/** Logged days are semibold; a missed one is struck through (its line takes
 * the digits' colour once painted, so it fades in with the fill). */
const markText = (mark: DemoDay) =>
  cn(mark && "font-semibold", mark === "missed" && "line-through");

const LEGEND = [
  { mark: "trained", key: "tour.mock.metrics.trained" },
  { mark: "rest", key: "tour.mock.metrics.rest" },
  { mark: "active", key: "tour.mock.metrics.active" },
  { mark: "missed", key: "tour.mock.metrics.missed" },
] as const;

/** November 2026 opens on a Sunday: six blanks before the 1st. */
const LEAD =
  (new Date(Date.UTC(DEMO.today.year, DEMO.today.month - 1, 1)).getUTCDay() +
    6) %
  7;
const DAYS_IN_MONTH = new Date(
  Date.UTC(DEMO.today.year, DEMO.today.month, 0),
).getUTCDate();
const CELLS: (number | null)[] = [
  ...Array<null>(LEAD).fill(null),
  ...Array.from({ length: DAYS_IN_MONTH }, (_, i) => i + 1),
];

/** What a date shows: its paint, and the mark its digits carry. */
const cellOf = (
  date: number,
  painted: boolean,
  todayDone: boolean,
): { paint: Paint; mark: DemoDay } => {
  if (date > DEMO.today.date) return { paint: AHEAD, mark: null };
  if (date === DEMO.today.date)
    return todayDone
      ? { paint: PAINT.trained, mark: "trained" }
      : { paint: TODAY_OPEN, mark: null };
  const mark = NOVEMBER[date - 1];
  return { paint: mark && painted ? PAINT[mark] : UNPAINTED, mark };
};

/** Stagger of the day-by-day fill, per date. */
const FILL_STEP_MS = 35;

type ConsistencyCalendarProps = {
  /** The month's marks are painted (they fill in date order when this turns on). */
  painted: boolean;
  /** Today's session is done: its square turns lime. */
  todayDone: boolean;
  /** The beat today's square lands (its pop and ripple). */
  landing: boolean;
  /** The seam: no transitions. */
  instant: boolean;
};

export const ConsistencyCalendar = ({
  painted,
  todayDone,
  landing,
  instant,
}: ConsistencyCalendarProps) => {
  const t = useT();
  const letters = t("tour.mock.weekdays").split(",");

  return (
    <MockCard>
      <div className="flex items-center justify-between">
        <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-ink-800 text-ink-300">
          <ChevronLeftIcon size={13} />
        </span>
        <span className="text-[10px] font-semibold text-ink-100">
          {t("tour.mock.metrics.november")} {DEMO.today.year}
        </span>
        {/* Already on the current month: the next arrow is disabled. */}
        <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-ink-800 text-ink-300 opacity-30">
          <ChevronRightIcon size={13} />
        </span>
      </div>

      <div className="mt-2 flex">
        {letters.map((l, i) => (
          <span
            key={i}
            className="w-[calc(100%/7)] text-center font-mono text-[7px] leading-[9px] font-medium text-ink-500 uppercase"
          >
            {l}
          </span>
        ))}
      </div>

      <div className="mt-1 flex flex-wrap">
        {CELLS.map((date, i) => {
          if (date === null)
            return <span key={i} className="h-[25px] w-[calc(100%/7)]" />;
          const { paint, mark } = cellOf(date, painted, todayDone);
          const isToday = date === DEMO.today.date;
          return (
            <span
              key={i}
              className="relative flex h-[25px] w-[calc(100%/7)] items-center justify-center"
            >
              <span
                className={cn(
                  "flex h-[22px] w-[22px] items-center justify-center rounded-[6px] border text-[8px]",
                  paint.box,
                  paint.ink,
                  markText(mark),
                  !instant &&
                    "transition-[background-color,border-color,color,text-decoration-color] duration-200",
                  isToday && landing && "animate-check-in",
                )}
                style={
                  painted && !instant && !isToday
                    ? { transitionDelay: `${(date - 1) * FILL_STEP_MS}ms` }
                    : undefined
                }
              >
                {date}
              </span>
              {isToday && landing && (
                <MockTap className="-mt-4 -ml-4 h-8 w-8 bg-brand/40" />
              )}
            </span>
          );
        })}
      </div>

      <div className="mt-2 flex flex-wrap gap-x-2.5 gap-y-1">
        {LEGEND.map(({ mark, key }) => (
          <span
            key={mark}
            className="flex items-center gap-1 text-[8px] leading-[10px] text-ink-400"
          >
            <span
              className={cn(
                "flex h-2.5 w-2.5 items-center justify-center rounded-[2px] border",
                PAINT[mark].box,
              )}
            >
              {mark === "missed" && (
                <span className="h-px w-1.5 rounded-full bg-brand-contrast" />
              )}
            </span>
            {t(key)}
          </span>
        ))}
      </div>
    </MockCard>
  );
};
