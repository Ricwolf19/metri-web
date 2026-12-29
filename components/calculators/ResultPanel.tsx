"use client";

import { useMemo } from "react";

import { CalcChart } from "@/components/calculators/CalcChart";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import type { Units } from "@/lib/calculators/display-units";
import { foldRows } from "@/lib/calculators/readout";
import {
  type CalcConfig,
  type CalcResult,
  type CalcValues,
  resultNoteKey,
} from "@/lib/calculators/types";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const ResultHeader = ({
  result,
  align,
  units,
}: {
  result: NonNullable<CalcResult>;
  align: "center" | "left";
  units: Units;
}) => {
  const t = useT();
  const noteKey = resultNoteKey(result, units === "imperial");
  return (
    <div
      className={cn(
        align === "center" ? "text-center" : "text-center @xl:text-left",
      )}
    >
      <p className="font-mono text-xs tracking-widest text-ink-400 uppercase">
        {t(result.primaryLabelKey)}
      </p>
      <p
        className={cn(
          "mt-1.5 font-mono font-bold text-brand tabular-nums",
          align === "center" ? "text-3xl" : "text-5xl",
        )}
      >
        <AnimatedNumber value={result.primaryValue} />
        {result.primaryUnit && (
          <span className="ml-1 text-lg text-ink-300">
            {result.primaryUnit}
          </span>
        )}
      </p>
      {noteKey && (
        <span
          className={cn(
            "mt-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-2.5 py-1 text-xs font-semibold text-brand",
            align === "center" && "mx-auto",
          )}
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
          {t(noteKey)}
        </span>
      )}
    </div>
  );
};

/**
 * Disabled/empty shell for when the inputs don't produce a valid result.
 * Same DOM shape as the real panel (same border, padding, two-column grid,
 * rows grid) so toggling from "no result" → "result" doesn't cause layout
 * shift on big charts — the user's pointer position stays put while they
 * tweak the value, which is the whole point (the previous "Invalid value"
 * banner collapsed the panel and made the chart jump).
 */
const EmptyResultPanel = ({ compact = false }: { compact?: boolean }) => {
  if (compact) {
    return (
      <div
        aria-hidden="true"
        className="rounded-card border border-ink-700 bg-ink-850 p-4"
      >
        <div className="flex flex-col items-center gap-1.5">
          <span className="block h-2.5 w-14 rounded-full bg-ink-700/70" />
          <span className="block h-7 w-20 rounded-md bg-ink-700/70" />
        </div>
        <div className="mt-4 h-24 rounded-field bg-ink-700/30" />
        <ul className="mt-4 space-y-1.5 border-t border-ink-700 pt-4">
          <li className="h-3 w-3/4 rounded-full bg-ink-700/50" />
          <li className="h-3 w-1/2 rounded-full bg-ink-700/50" />
        </ul>
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      className="@container overflow-hidden rounded-card border border-ink-700 bg-ink-850 p-5 sm:p-6"
    >
      <div className="grid gap-6 @xl:grid-cols-[minmax(0,15rem)_1fr] @xl:items-center">
        <div className="text-center @xl:text-left">
          <span className="block h-2.5 w-16 rounded-full bg-ink-700/70" />
          <span className="mt-1.5 block h-10 w-28 rounded-md bg-ink-700/70" />
        </div>
        <div className="h-32 min-w-0 rounded-field bg-ink-700/30" />
      </div>
      <ul className="mt-5 grid gap-2.5 border-t border-ink-700 pt-4 @md:grid-cols-2 @2xl:grid-cols-3">
        <li className="h-12 rounded-field bg-ink-700/40" />
        <li className="h-12 rounded-field bg-ink-700/40" />
        <li className="h-12 rounded-field bg-ink-700/40" />
      </ul>
    </div>
  );
};

/** The readout's grey shape when even the defaults give nothing: kicker,
 * headline and chart room, and two rows. */
const EmptyReadout = () => (
  <div aria-hidden="true">
    <span className="block h-3 w-28 rounded-full bg-ink-700/70" />
    <span className="mt-3 block h-12 w-44 rounded-md bg-ink-700/70 sm:h-15" />
    <span className="mt-6 block h-24 rounded-field bg-ink-700/30" />
    <span className="mt-6 block h-px bg-ink-700/60" />
    <span className="mt-3 block h-4 w-3/4 rounded-full bg-ink-700/40" />
    <span className="mt-4 block h-4 w-1/2 rounded-full bg-ink-700/40" />
  </div>
);

/** A ghost readout: every text transparent over a grey block (`data-ghost`),
 * the bars' fills, the scale's colours and its marker gone. */
const GHOST = cn(
  "pointer-events-none select-none",
  "[&_*]:text-transparent! [&_.chart-anim]:invisible [&_[data-seg]]:bg-ink-700/50!",
  "[&_[data-ghost]]:rounded-sm [&_[data-ghost]]:border-transparent [&_[data-ghost]]:bg-ink-700/50 [&_[data-ghost]]:[box-decoration-break:clone]",
);

/**
 * The landing's readout: no box of its own (it sits in the live calculator's
 * card, beside the fields), the kicker, the headline number, its note, the
 * chart and then the rows as a hairline list, each number said once
 * (`foldRows`: a row a bar already shows names that bar instead). `ghost`
 * draws a result in grey, words and all: the inputs giving none, the
 * readout keeps the defaults' exact shape, so nothing under it moves.
 */
const Readout = ({
  result,
  units,
  ghost = false,
}: {
  result: NonNullable<CalcResult>;
  units: Units;
  ghost?: boolean;
}) => {
  const t = useT();
  const noteKey = resultNoteKey(result, units === "imperial");
  const { chart, rows } = foldRows(result);
  return (
    <div
      aria-hidden={ghost || undefined}
      className={cn("min-w-0", ghost && GHOST)}
    >
      <p className="font-mono text-xs tracking-widest text-ink-400 uppercase">
        <span data-ghost>{t(result.primaryLabelKey)}</span>
      </p>
      <p className="mt-2 font-mono text-5xl leading-none font-bold tracking-tight text-brand tabular-nums sm:text-6xl">
        <span data-ghost>
          <AnimatedNumber value={result.primaryValue} />
          {result.primaryUnit && (
            <span className="ml-2 text-xl font-semibold tracking-normal text-ink-300">
              {result.primaryUnit}
            </span>
          )}
        </span>
      </p>
      {noteKey && (
        <span
          data-ghost
          className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-2.5 py-1 text-sm font-semibold text-brand"
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
          {t(noteKey)}
        </span>
      )}
      {chart && (
        <div className="mt-6">
          <CalcChart chart={chart} variant="readout" band={!noteKey} />
        </div>
      )}
      {rows.length > 0 && (
        <dl className="mt-6 divide-y divide-ink-700/60 border-t border-ink-700/60">
          {rows.map((row, i) => (
            <div
              key={i}
              className="flex items-baseline justify-between gap-4 py-2.5"
            >
              <dt className="min-w-0 text-base text-ink-300 sm:text-sm">
                <span data-ghost>
                  {row.labelKey ? t(row.labelKey) : row.label}
                </span>
              </dt>
              <dd className="shrink-0 font-mono text-base text-ink-50 tabular-nums sm:text-sm">
                <span data-ghost>
                  <AnimatedNumber value={row.value} />
                </span>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
};

/** Every field at its default: the readout's shape while the inputs give no
 * result. */
const defaultsOf = (config: CalcConfig): CalcValues =>
  Object.fromEntries(config.fields.map((f) => [f.name, f.default]));

/**
 * A calculator's result from its config and values: the headline value, its
 * chart and the detail rows, or a grey shell of the same shape while the
 * inputs give none. `compact` stacks it narrow (compare mode). The full panel
 * lays out by its own width (a container), not the screen's: the chart sits
 * beside the value only where both fit, as on a calculator's page, and stacks
 * under it in a narrower column. `readout` is the landing's live calculator:
 * flat, no box, each number once (`Readout`).
 */
export const ResultPanel = ({
  config,
  values,
  units,
  compact = false,
  readout = false,
}: {
  config: CalcConfig;
  values: CalcValues;
  units: Units;
  compact?: boolean;
  readout?: boolean;
}) => {
  const t = useT();
  const result = useMemo(() => config.compute(values), [config, values]);
  const fallback = useMemo(
    () => (readout ? config.compute(defaultsOf(config)) : null),
    [config, readout],
  );

  if (readout) {
    if (result) return <Readout result={result} units={units} />;
    return fallback ? (
      <Readout result={fallback} units={units} ghost />
    ) : (
      <EmptyReadout />
    );
  }

  if (!result) {
    return <EmptyResultPanel compact={compact} />;
  }

  const chart = result.chart;

  // Compact (compare A/B) — narrow, stacked vertically.
  if (compact) {
    return (
      <div className="flex flex-col rounded-card border border-ink-600 bg-ink-850 p-4">
        <ResultHeader result={result} align="center" units={units} />
        {chart && (
          <div className="mt-4 flex items-center justify-center">
            <div className="w-full">
              <CalcChart chart={chart} size="sm" />
            </div>
          </div>
        )}
        {result.rows && result.rows.length > 0 && (
          <ul className="mt-4 space-y-1.5 border-t border-ink-700 pt-4">
            {result.rows.map((row, i) => (
              <li key={i} className="flex items-center justify-between text-sm">
                <span className="text-ink-300">
                  {row.labelKey ? t(row.labelKey) : row.label}
                </span>
                <span className="font-mono text-ink-100 tabular-nums">
                  <AnimatedNumber value={row.value} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  // Single-calculator — wide horizontal band: value beside the chart, detail
  // rows in a horizontal grid below, using the full width.
  return (
    <div className="@container relative overflow-hidden rounded-card border border-brand/20 bg-ink-850 p-5 sm:p-6">
      <div
        aria-hidden
        className="glow-brand pointer-events-none absolute inset-x-0 top-0 h-28"
      />
      <div
        className={cn(
          "relative grid gap-6",
          chart && "@xl:grid-cols-[minmax(0,15rem)_1fr] @xl:items-center",
        )}
      >
        <ResultHeader result={result} align="left" units={units} />
        {chart && (
          <div className="min-w-0">
            <CalcChart chart={chart} size="lg" />
          </div>
        )}
      </div>

      {result.rows && result.rows.length > 0 && (
        <ul className="relative mt-5 grid gap-2.5 border-t border-ink-700 pt-4 @md:grid-cols-2 @2xl:grid-cols-3">
          {result.rows.map((row, i) => (
            <li
              key={i}
              className="rounded-field border border-ink-600/60 bg-ink-900/40 px-3 py-2"
            >
              <p className="truncate text-xs text-ink-400">
                {row.labelKey ? t(row.labelKey) : row.label}
              </p>
              <p className="mt-0.5 font-mono text-sm font-medium text-ink-100 tabular-nums">
                <AnimatedNumber value={row.value} />
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
