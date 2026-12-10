"use client";

import Link from "next/link";
import { useId } from "react";

import { Input } from "@/components/ui/input";
import { ScrollHint } from "@/components/ui/ScrollHint";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
  CM_TO_IN,
  convertible,
  KG_TO_LB,
  r1,
  type Units,
} from "@/lib/calculators/display-units";
import {
  type CalcConfig,
  type CalcValues,
  fieldInUse,
} from "@/lib/calculators/types";
import { useI18n } from "@/lib/i18n";
import { routePath } from "@/lib/i18n/routes";
import { cn } from "@/lib/utils";

const roundToStep = (value: number, step: number) => {
  const decimals = (String(step).split(".")[1] ?? "").length;
  return Number(value.toFixed(decimals));
};

/** A one-tap choice: a preset value, or a select's option in compact mode. */
const chipClass = (active: boolean) =>
  cn(
    "h-9 shrink-0 rounded-full border px-3.5 text-sm whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-40",
    "focus-visible:border-brand/60 focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:outline-none",
    active
      ? "border-brand/40 bg-brand/10 font-semibold text-brand"
      : "border-ink-600 bg-ink-800 text-ink-300 hover:bg-ink-700 hover:text-ink-100",
  );

const StepButton = ({
  label,
  symbol,
  disabled,
  onClick,
}: {
  label: string;
  symbol: "+" | "−";
  disabled: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
    className={cn(
      "flex h-11 w-11 shrink-0 items-center justify-center rounded-field border border-ink-600 bg-ink-800 font-mono text-lg text-ink-100 transition-colors",
      "hover:bg-ink-700",
      "focus-visible:border-brand/60 focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:outline-none",
      "disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-ink-800",
    )}
  >
    {symbol}
  </button>
);

/**
 * A calculator's inputs from its config: each number with − / + steps, an
 * input, its range slider, its preset chips and hint; each select a menu.
 * Values arrive and leave metric; `units` only changes what is shown.
 * `compact` (the landing's live calculator) drops the sliders and hints and
 * turns each select into one line of chips, so every choice is one tap.
 */
export const FieldInputs = ({
  config,
  values,
  units,
  onChange,
  columns = false,
  compact = false,
  className,
}: {
  config: CalcConfig;
  values: CalcValues;
  units: Units;
  onChange: (name: string, metricValue: number | string) => void;
  /** Lay fields out in a responsive 2-column grid (single-calculator view). */
  columns?: boolean;
  compact?: boolean;
  className?: string;
}) => {
  const { t, locale } = useI18n();
  // Per instance: compare mode renders the same field names twice.
  const uid = useId();
  const toDisplay = (m: number, unit?: string) =>
    units === "imperial" && convertible(unit)
      ? r1(m * (unit === "kg" ? KG_TO_LB : CM_TO_IN))
      : m;
  const toMetric = (d: number, unit?: string) =>
    units === "imperial" && convertible(unit)
      ? d / (unit === "kg" ? KG_TO_LB : CM_TO_IN)
      : d;
  const displayUnit = (unit?: string) =>
    units === "imperial" && convertible(unit)
      ? unit === "kg"
        ? "lb"
        : "in"
      : unit;

  return (
    <div
      className={cn(
        columns ? "grid gap-x-6 gap-y-5 sm:grid-cols-2" : "space-y-5",
        className,
      )}
    >
      {config.fields.map((f) => {
        // A field the current formula ignores stays visible but disabled.
        const inUse = fieldInUse(f, values);
        const reason =
          !inUse && f.usedWhen?.reasonKey ? (
            <p className="mt-2 text-xs leading-relaxed text-ink-400">
              {t(f.usedWhen.reasonKey)}
            </p>
          ) : null;
        if (f.kind === "select" && compact) {
          const label = t(f.labelKey);
          return (
            <div key={f.name}>
              <span className="mb-1.5 block text-sm font-medium text-ink-200">
                {label}
              </span>
              <ScrollHint className="grid grid-cols-1">
                <div
                  role="group"
                  aria-label={label}
                  className="relative -m-1 flex scrollbar-none gap-2 overflow-x-auto overscroll-x-contain p-1"
                >
                  {f.options.map((o) => {
                    const active = String(values[f.name]) === o.value;
                    return (
                      <button
                        key={o.value}
                        type="button"
                        aria-pressed={active}
                        disabled={!inUse}
                        onClick={() => onChange(f.name, o.value)}
                        className={chipClass(active)}
                      >
                        {t(o.labelKey)}
                      </button>
                    );
                  })}
                </div>
              </ScrollHint>
              {reason}
            </div>
          );
        }
        if (f.kind === "select") {
          return (
            <div key={f.name} className="block">
              <span
                className={cn(
                  "mb-1.5 block text-sm font-medium",
                  inUse ? "text-ink-200" : "text-ink-400",
                )}
              >
                {t(f.labelKey)}
              </span>
              <Select
                value={String(values[f.name] ?? "")}
                onValueChange={(v) => onChange(f.name, v)}
                disabled={!inUse}
              >
                <SelectTrigger aria-label={t(f.labelKey)}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {f.options.map((o) => (
                    <SelectItem key={o.value} value={String(o.value)}>
                      {t(o.labelKey)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {reason}
            </div>
          );
        }

        const dispVal = toDisplay(Number(values[f.name]), f.unit);
        const dispMin =
          f.min !== undefined ? toDisplay(f.min, f.unit) : undefined;
        const dispMax =
          f.max !== undefined ? toDisplay(f.max, f.unit) : undefined;
        // Imperial keeps a decimal for body measures: a tape reads 33.5 in.
        const dispStep =
          units === "imperial" && convertible(f.unit)
            ? f.unit === "kg"
              ? 0.5
              : 0.1
            : f.step;
        const hasRange = dispMin !== undefined && dispMax !== undefined;
        const step = dispStep ?? 1;
        const label = t(f.labelKey);
        const nudge = (dir: 1 | -1) => {
          let next = roundToStep(dispVal + dir * step, step);
          if (dispMin !== undefined) next = Math.max(dispMin, next);
          if (dispMax !== undefined) next = Math.min(dispMax, next);
          onChange(f.name, toMetric(next, f.unit));
        };
        const atMin = dispMin !== undefined && dispVal <= dispMin;
        const atMax = dispMax !== undefined && dispVal >= dispMax;
        const unit = displayUnit(f.unit);
        // Out of range blanks the result; say why, next to the field. An
        // unused field can't blank it, so it never reads as an error.
        const invalid =
          inUse &&
          (!Number.isFinite(dispVal) ||
            (dispMin !== undefined && dispVal < dispMin) ||
            (dispMax !== undefined && dispVal > dispMax));
        const inputId = `${uid}-${f.name}`;
        const describedBy = [
          unit ? `${inputId}-unit` : null,
          invalid && hasRange ? `${inputId}-error` : null,
        ]
          .filter(Boolean)
          .join(" ");

        return (
          <div key={f.name}>
            <div className="mb-1.5 flex items-baseline justify-between">
              <label
                htmlFor={inputId}
                className={cn(
                  "text-sm font-medium",
                  inUse ? "text-ink-200" : "text-ink-400",
                )}
              >
                {label}
              </label>
              <span
                className={cn(
                  "font-mono text-sm",
                  inUse ? "text-ink-50" : "text-ink-400",
                )}
              >
                {dispVal}
                {unit && (
                  <span
                    id={`${inputId}-unit`}
                    className="ml-0.5 text-xs text-ink-400"
                  >
                    {unit}
                  </span>
                )}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <StepButton
                symbol="−"
                label={t("calc.decrease", { field: label })}
                disabled={atMin || !inUse}
                onClick={() => nudge(-1)}
              />
              <Input
                id={inputId}
                type="number"
                inputMode="decimal"
                aria-describedby={describedBy || undefined}
                aria-invalid={invalid || undefined}
                disabled={!inUse}
                value={String(dispVal)}
                min={dispMin}
                max={dispMax}
                step={dispStep}
                onChange={(e) =>
                  onChange(f.name, toMetric(Number(e.target.value), f.unit))
                }
                className="text-center font-mono"
              />
              <StepButton
                symbol="+"
                label={t("calc.increase", { field: label })}
                disabled={atMax || !inUse}
                onClick={() => nudge(1)}
              />
            </div>
            {invalid && hasRange && (
              <p
                id={`${inputId}-error`}
                className="mt-1.5 text-xs text-red-400"
              >
                {t("calc.outOfRange", {
                  min: `${dispMin}${unit ? ` ${unit}` : ""}`,
                  max: `${dispMax}${unit ? ` ${unit}` : ""}`,
                })}
              </p>
            )}
            {hasRange && !compact && (
              <Slider
                min={dispMin}
                max={dispMax}
                step={step}
                value={[Number.isFinite(dispVal) ? dispVal : dispMin]}
                onValueChange={([v]) => onChange(f.name, toMetric(v, f.unit))}
                thumbLabel={label}
                valueText={unit ? `${dispVal} ${unit}` : undefined}
                disabled={!inUse}
                className="mt-1"
              />
            )}
            {f.presets && f.presets.length > 0 && (
              // One row that scrolls sideways on a phone. The one-column grid
              // root has no min-content width, so the row never widens the
              // field grid's `auto` column below `sm`; the inset keeps a
              // focused chip's ring inside the scroller's clip. `relative`
              // contains the chips' `sr-only` units: without a positioned
              // scroller they escape its clip and widen the page.
              <ScrollHint className="mt-2 grid grid-cols-1">
                <div
                  role="group"
                  aria-label={t("calc.presets", { field: label })}
                  className="relative -m-1 flex scrollbar-none gap-2 overflow-x-auto overscroll-x-contain p-1"
                >
                  {f.presets.map((p) => {
                    const active = Number(values[f.name]) === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        aria-pressed={active}
                        disabled={!inUse}
                        onClick={() => onChange(f.name, p)}
                        className={cn(chipClass(active), "font-mono")}
                      >
                        {toDisplay(p, f.unit)}
                        {unit && <span className="sr-only"> {unit}</span>}
                      </button>
                    );
                  })}
                </div>
              </ScrollHint>
            )}
            {reason}
            {f.hint && !compact && (
              <p className="mt-2 text-xs leading-relaxed text-ink-400">
                {t(f.hint.key)}
                {f.hint.route && (
                  <>
                    {" "}
                    <Link
                      href={routePath(f.hint.route.id, locale)}
                      className="font-medium text-brand underline underline-offset-2"
                    >
                      {t(f.hint.route.labelKey)}
                    </Link>
                  </>
                )}
                {f.hint.set &&
                  values[f.hint.set.field] !== f.hint.set.value && (
                    <>
                      {" "}
                      <button
                        type="button"
                        onClick={() =>
                          onChange(f.hint!.set!.field, f.hint!.set!.value)
                        }
                        className="font-medium text-brand underline underline-offset-2"
                      >
                        {t(f.hint.set.labelKey)}
                      </button>
                    </>
                  )}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
};
