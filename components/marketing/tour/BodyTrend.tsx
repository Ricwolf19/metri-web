"use client";

import { DEMO } from "@/components/marketing/tour/demo";
import { MockTap } from "@/components/marketing/tour/mock-ui";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * The Body section's `TrendChart` (Metrics tab), drawn as inline SVG: grey
 * daily weigh-ins, the lime weekly-average line with its ringed dots, the
 * dashed Plan line, three dashed grid lines and the axis values beside. Above
 * it the readout names the point a finger is on, or the latest one at rest
 * (1.21 chart scrubbing); the legend sits under it.
 *
 * The series are the persona's twelve weeks of cut (`DEMO`): blocks run
 * Thursday to Wednesday from the phase start, so today closes the twelfth,
 * the "Week of" a block names its first day, and each average sits mid-block
 * as the app plots it. The weekly averages are `DEMO`'s; the daily scatter
 * around them is local, since no screen quotes a single weigh-in.
 */

const DAY_MS = 86_400_000;
const WEEKS = DEMO.phase.week;
const TODAY_UTC = Date.UTC(
  DEMO.today.year,
  DEMO.today.month - 1,
  DEMO.today.date,
);

const round1 = (n: number) => Math.round(n * 10) / 10;

/** The day block `i` opens on (UTC, so server and client agree). */
const blockStart = (i: number) =>
  new Date(TODAY_UTC - (WEEKS * 7 - 1 - i * 7) * DAY_MS);

/** Weekly averages, oldest first; the last two are the stats' numbers. */
const WEEK_AVG = [
  ...DEMO.body.pastWeekAvgKg,
  round1(DEMO.body.weekAvgKg - DEMO.body.vsLastWeekKg),
  DEMO.body.weekAvgKg,
];

/** Four weigh-ins a block (Thu, Sat, Mon, Wed); each pattern sums to zero,
 * so a block's readings average to its weekly value. */
const WEIGH_DAYS = [0, 2, 4, 6];
const NOISE = [
  [0.3, -0.1, 0.1, -0.3],
  [0.2, 0.2, -0.3, -0.1],
  [-0.1, 0.3, -0.2, 0],
  [0.4, -0.2, -0.1, -0.1],
];

type Point = { x: number; y: number };

const READINGS: Point[] = WEEK_AVG.flatMap((avg, i) =>
  WEIGH_DAYS.map((d, k) => ({
    x: i * 7 + d,
    y: round1(avg + NOISE[i % 4][k]),
  })),
);
const LINE: Point[] = WEEK_AVG.map((y, i) => ({ x: i * 7 + 3, y }));
/** The plan, one week past this one (the app draws it to `currentWeek + 1`). */
const PLAN: Point[] = Array.from({ length: WEEKS + 1 }, (_, i) => ({
  x: i * 7 + 3,
  y: DEMO.body.startKg + DEMO.phase.rateKgPerWeek * i,
}));

/** Index of the latest weekly point: what the readout reads at rest. */
export const LATEST = LINE.length - 1;

// Geometry: a 180 × 80 box (about the app's 132 dp plot at mock scale), with
// victory's domain padding and an 8 % padded y domain (`paddedDomain`).
const VW = 180;
const VH = 80;
const PAD_X = 6;
const PAD_Y = 7;
const ALL = [...READINGS, ...LINE, ...PLAN];
const X0 = Math.min(...ALL.map((p) => p.x));
const X1 = Math.max(...ALL.map((p) => p.x));
const Y_LO = Math.min(...ALL.map((p) => p.y));
const Y_HI = Math.max(...ALL.map((p) => p.y));
const Y0 = Y_LO - (Y_HI - Y_LO) * 0.08;
const Y1 = Y_HI + (Y_HI - Y_LO) * 0.08;

const sx = (x: number) => PAD_X + ((x - X0) / (X1 - X0)) * (VW - 2 * PAD_X);
const sy = (y: number) => PAD_Y + ((Y1 - y) / (Y1 - Y0)) * (VH - 2 * PAD_Y);
const path = (points: Point[]) =>
  points
    .map(
      (p, i) => `${i ? "L" : "M"}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`,
    )
    .join(" ");

const LINE_PATH = path(LINE);
const PLAN_PATH = path(PLAN);
const GRID = [0.5, VH / 2, VH - 0.5];
const AXIS = [Y1, (Y0 + Y1) / 2, Y0].map((v) => v.toFixed(1));

/** The line's draw-in; every dot appears when the stroke reaches it. */
const DRAW_MS = 900;
const reach = (x: number) => `${Math.round((sx(x) / VW) * DRAW_MS)}ms`;

type BodyTrendProps = {
  /** The line has drawn in (and its dots with it). */
  drawn: boolean;
  /** The readout has data: "—" before the draw, as the app's empty readout. */
  read: boolean;
  /** The weekly point a finger is on (`null` = at rest, reads the latest). */
  pick: number | null;
  /** The finger just landed (its tap ripple). */
  touch: boolean;
  /** The pick glides to its next point (a drag), rather than jumping. */
  slide: boolean;
  /** The seam: no transitions. */
  instant: boolean;
};

export const BodyTrend = ({
  drawn,
  read,
  pick,
  touch,
  slide,
  instant,
}: BodyTrendProps) => {
  const t = useT();
  const months = t("tour.mock.metrics.months").split(",");
  const dayMonth = (d: Date) =>
    t("tour.mock.metrics.dayMonth", {
      month: months[d.getUTCMonth()],
      day: d.getUTCDate(),
    });
  const numeric = (d: Date) =>
    t("tour.mock.metrics.date", {
      d: d.getUTCDate(),
      m: d.getUTCMonth() + 1,
      y: d.getUTCFullYear(),
    });

  const at = pick ?? LATEST;
  const point = LINE[at];
  const caption = `${t("tour.mock.metrics.legendWeekly")} · ${t(
    "tour.mock.metrics.weekOf",
    { date: dayMonth(blockStart(at)) },
  )}`;
  const fade = instant ? "transition-none" : "transition-opacity duration-150";
  const mx = sx(point.x);
  const my = sy(point.y);

  return (
    <div>
      {/* ChartReadout: two lines always, so scrubbing never moves the plot. */}
      <div className="mb-1.5">
        <p className="flex min-w-0 items-baseline">
          <span className="text-[14px] leading-[18px] font-bold text-ink-50">
            {read ? point.y.toFixed(1) : "—"}
          </span>
          {read && <span className="ml-1 text-[8.5px] text-ink-400">kg</span>}
        </p>
        <p className="mt-0.5 truncate text-[8.5px] leading-[11px] text-ink-400">
          {read ? caption : " "}
        </p>
      </div>

      <div className="flex">
        <div className="relative aspect-[180/80] min-w-0 flex-1">
          <svg
            viewBox={`0 0 ${VW} ${VH}`}
            className="absolute inset-0 h-full w-full overflow-visible"
            fill="none"
          >
            {GRID.map((y) => (
              <line
                key={y}
                x1={0}
                x2={VW}
                y1={y}
                y2={y}
                strokeWidth={0.7}
                strokeDasharray="1.4 2.8"
                className="stroke-ink-700"
              />
            ))}
            <path
              d={PLAN_PATH}
              strokeWidth={1}
              strokeDasharray="3.5 3.5"
              className="stroke-ink-400"
            />
            {READINGS.map((p) => (
              <circle
                key={p.x}
                cx={sx(p.x)}
                cy={sy(p.y)}
                r={1.6}
                className={cn("fill-ink-500", fade, !drawn && "opacity-0")}
                style={drawn ? { transitionDelay: reach(p.x) } : undefined}
              />
            ))}
            <path
              d={LINE_PATH}
              pathLength={1}
              strokeDasharray="1 1"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={cn(
                "stroke-brand",
                !drawn && "opacity-0",
                !instant &&
                  "transition-[stroke-dashoffset] duration-[900ms] ease-[cubic-bezier(0.65,0,0.35,1)]",
              )}
              style={{ strokeDashoffset: drawn ? 0 : 1 }}
            />
            {LINE.map((p) => (
              <g
                key={p.x}
                className={cn(fade, !drawn && "opacity-0")}
                style={drawn ? { transitionDelay: reach(p.x) } : undefined}
              >
                {/* Surface-ringed, so a dot stays legible over a reading. */}
                <circle
                  cx={sx(p.x)}
                  cy={sy(p.y)}
                  r={3.3}
                  className="fill-ink-800"
                />
                <circle
                  cx={sx(p.x)}
                  cy={sy(p.y)}
                  r={2}
                  className="fill-brand"
                />
              </g>
            ))}
            {/* The scrub: a hairline through the pick and a ringed lime dot. */}
            <g className={cn(fade, pick === null && "opacity-0")}>
              <g
                className={cn(
                  slide && "transition-transform duration-150 ease-out",
                )}
                style={{ transform: `translate(${mx}px, 0)` }}
              >
                <line
                  x1={0}
                  x2={0}
                  y1={0}
                  y2={VH}
                  strokeWidth={0.75}
                  className="stroke-ink-500"
                />
              </g>
              <g
                className={cn(
                  slide && "transition-transform duration-150 ease-out",
                )}
                style={{ transform: `translate(${mx}px, ${my}px)` }}
              >
                <circle r={4.2} className="fill-ink-800" />
                <circle r={3.1} className="fill-brand" />
              </g>
            </g>
          </svg>
          {touch && (
            <span
              className="absolute h-0 w-0"
              style={{
                left: `${(mx / VW) * 100}%`,
                top: `${(my / VH) * 100}%`,
              }}
            >
              <MockTap className="-mt-3.5 -ml-3.5 h-7 w-7" />
            </span>
          )}
        </div>
        <div className="ml-1.5 flex w-[17px] flex-col justify-between text-right font-mono text-[7px] leading-[9px] text-ink-500">
          {AXIS.map((v, i) => (
            <span key={i}>{v}</span>
          ))}
        </div>
      </div>
      <div className="mt-1 mr-[23px] flex justify-between gap-2 text-[7px] leading-[9px] text-ink-500">
        <span className="truncate">{numeric(blockStart(0))}</span>
        <span className="truncate">{numeric(new Date(TODAY_UTC))}</span>
      </div>

      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[8px] leading-[10px] text-ink-400">
        <span className="flex items-center gap-1">
          <span className="h-[1.5px] w-3 rounded-full bg-brand" />
          {t("tour.mock.metrics.legendWeekly")}
        </span>
        <span className="flex items-center gap-1">
          <span className="h-1 w-1 rounded-full bg-ink-500" />
          {t("tour.mock.metrics.legendDaily")}
        </span>
        <span className="flex items-center gap-1">
          <span className="flex gap-px">
            <span className="h-[1.5px] w-1 bg-ink-400" />
            <span className="h-[1.5px] w-1 bg-ink-400" />
          </span>
          {t("tour.mock.metrics.legendPlan")}
        </span>
      </div>
    </div>
  );
};
