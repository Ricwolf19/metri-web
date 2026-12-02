"use client";

import { MinusIcon } from "@/components/icons";
import { DEMO } from "@/components/marketing/tour/demo";
import {
  FADE_X,
  MockButton,
  MockChip,
  MockTap,
} from "@/components/marketing/tour/mock-ui";
import { MockRoll } from "@/components/marketing/tour/MockRoll";
import { KG_PER_LB } from "@/lib/calculations";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const WORKOUT = DEMO.workout;

/** The plates' colours as the app's `BarGraphic` paints them (the Olympic
 * plate's identity: data, not theme), in Tailwind's own tones. */
const PLATE_TONE: Record<number, string> = {
  25: "bg-red-500",
  20: "bg-blue-500",
  15: "bg-yellow-500",
  10: "bg-green-500",
  5: "bg-gray-200",
  2.5: "bg-orange-500",
};
const plateHeight = (p: number) => 15 + (Math.min(p, 25) / 25) * 29;

/** The bars the sheet offers in kg (`BARS`), the last one "No bar". */
const BARS = [20, 15, 10] as const;

/** One plate on the bar, its colour and its height by weight. */
const Plate = ({ plate }: { plate: number }) => (
  <span
    className={cn(
      "w-[6px] shrink-0 rounded-[1px]",
      PLATE_TONE[plate] ?? "bg-zinc-400",
    )}
    style={{ height: plateHeight(plate) }}
  />
);

/** The loaded bar (`BarGraphic`): sleeve, the plates mirrored on both sides,
 * collars, in a box that never resizes as plates go on. */
const BarGraphic = ({ plates }: { plates: readonly number[] }) => {
  const sleeve = <span className="h-1 w-5 shrink-0 rounded-[1px] bg-ink-400" />;
  const collar = (
    <span className="h-[7px] w-1 shrink-0 rounded-[1px] bg-ink-400" />
  );
  return (
    <div className="flex h-[66px] items-center justify-center overflow-hidden rounded-[7px] border border-ink-700 bg-ink-900/40 px-1.5">
      {sleeve}
      {[...plates].reverse().map((p, i) => (
        <Plate key={`l${i}`} plate={p} />
      ))}
      {collar}
      <span className="h-1 w-[50px] shrink-0 rounded-[1px] bg-ink-400" />
      {collar}
      {plates.map((p, i) => (
        <Plate key={`r${i}`} plate={p} />
      ))}
      {sleeve}
    </div>
  );
};

/** The sheet's small mono heading over each control (`LoadSectionLabel`). */
const SheetLabel = ({ children }: { children: React.ReactNode }) => (
  <p className="mt-3 mb-1 font-mono text-[8px] leading-[11px] font-medium tracking-wider text-ink-300 uppercase">
    {children}
  </p>
);

/**
 * The load sheet the weight field opens (the app's `WeightCalculatorSheet`,
 * a barbell's): "Exact weight" above the picks, the bar, the loaded bar,
 * one side's plates as round tokens (a loaded one turns lime with its count
 * on its corner and a − under it), the total with its other-unit line, and
 * Cancel / Apply.
 *
 * `shown` slides it up over a scrim; `plates` is one side's load; `tap` is
 * the plate a finger lands on, `applying` presses Apply; `instant` drops
 * every transition (the loop's seam).
 */
export const LoadSheet = ({
  shown,
  plates,
  tap,
  applying,
  instant,
}: {
  shown: boolean;
  plates: readonly number[];
  tap: number | null;
  applying: boolean;
  instant: boolean;
}) => {
  const t = useT();
  const total = WORKOUT.barKg + 2 * plates.reduce((sum, p) => sum + p, 0);
  const pounds = Math.round((total / KG_PER_LB) * 10) / 10;
  // The seam snaps: no transition at all, not even the default one.
  const ease = "duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]";
  const fade = !instant && cn("transition-opacity", ease);
  const slide = !instant && cn("transition-transform", ease);
  return (
    <div
      className={cn(
        "absolute inset-0 z-30 flex flex-col justify-end",
        !shown && "pointer-events-none",
      )}
    >
      <div
        className={cn(
          "absolute inset-0 bg-ink-950/60",
          fade,
          shown ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        className={cn(
          "relative rounded-t-[20px] border-t border-ink-700 bg-ink-900 px-3.5 pb-5",
          slide,
          shown ? "translate-y-0" : "translate-y-full",
        )}
      >
        <div className="flex justify-center py-2">
          <span className="h-[3px] w-7 rounded-full bg-brand" />
        </div>
        <p className="text-[12.5px] leading-[16px] font-bold text-ink-50">
          {t("tour.mock.train.sheetTitle")}
        </p>
        <p className="mt-0.5 line-clamp-2 text-[9px] leading-[12px] text-ink-400">
          {t("tour.mock.train.sheetHint")}
        </p>

        <SheetLabel>{t("tour.mock.train.exactWeight")}</SheetLabel>
        <span className="flex min-h-[28px] overflow-hidden rounded-[6px] border border-ink-500 bg-ink-900">
          <span className="flex-1" />
          <span className="flex items-center px-2 font-mono text-[7.5px] font-medium tracking-wider text-ink-400 uppercase">
            kg
          </span>
        </span>

        <SheetLabel>{t("tour.mock.train.bar")}</SheetLabel>
        <div className="flex gap-1.5">
          {BARS.map((kg, i) => (
            <MockChip key={kg} label={`${kg} kg`} active={i === 0} />
          ))}
          <MockChip label={t("tour.mock.train.noBar")} active={false} />
        </div>
        <div className="mt-2.5">
          <BarGraphic plates={plates} />
        </div>

        <SheetLabel>{t("tour.mock.train.plates")} · kg</SheetLabel>
        <div
          className="-mx-3.5 flex gap-1.5 overflow-hidden px-3.5 pt-1.5"
          style={{ maskImage: FADE_X }}
        >
          {WORKOUT.rack.map((plate) => {
            const count = plates.filter((p) => p === plate).length;
            const on = count > 0;
            return (
              <span key={plate} className="flex shrink-0 flex-col items-center">
                <span
                  className={cn(
                    "relative flex h-[31px] min-w-[31px] items-center justify-center rounded-full border px-2 text-[10px] font-semibold tabular-nums",
                    on
                      ? "border-brand/50 bg-brand/15 text-brand"
                      : "border-ink-700 bg-ink-800 text-ink-200",
                    !instant && "transition-colors duration-200",
                  )}
                >
                  {plate}
                  {on && (
                    <span
                      className={cn(
                        "absolute -top-1 -right-1 flex h-[14px] min-w-[14px] items-center justify-center rounded-full bg-brand px-0.5 text-[7.5px] font-bold text-brand-contrast",
                        tap === plate && "animate-check-in",
                      )}
                    >
                      {count}
                    </span>
                  )}
                  {tap === plate && <MockTap />}
                </span>
                <span className="mt-1.5 flex h-[22px] w-[22px] items-center justify-center">
                  {on && (
                    <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full border border-brand/40 bg-ink-900 text-brand">
                      <MinusIcon size={10} />
                    </span>
                  )}
                </span>
              </span>
            );
          })}
        </div>

        <div className="mt-2 rounded-[6px] bg-ink-800 px-3 py-2">
          <div className="flex items-baseline justify-between">
            <span className="text-[10px] text-ink-400">
              {t("tour.mock.train.total")}
            </span>
            <span className="text-[17px] leading-[22px] font-bold text-ink-50 tabular-nums">
              <MockRoll value={total} animated={!instant} /> kg
            </span>
          </div>
          <p className="text-right text-[8.5px] leading-[11px] text-ink-500">
            = <MockRoll value={pounds} animated={!instant} /> lb
          </p>
        </div>

        <div className="mt-3 flex gap-2">
          <MockButton>{t("tour.mock.train.cancel")}</MockButton>
          <MockButton
            variant="brand"
            className={cn(
              "relative transition-[scale] duration-[110ms] ease-out",
              applying && "scale-[0.97]",
            )}
          >
            {t("tour.mock.train.apply")}
            {applying && <MockTap />}
          </MockButton>
        </div>
      </div>
    </div>
  );
};
