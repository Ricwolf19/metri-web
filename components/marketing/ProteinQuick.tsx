"use client";

import Link from "next/link";
import { useId, useState } from "react";

import { ArrowRightIcon, CutleryIcon } from "@/components/icons";
import { CardHead } from "@/components/marketing/CardHead";
import { GlowCard } from "@/components/shared/GlowCard";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Segmented } from "@/components/ui/segmented";
import { kgToLb, lbToKg } from "@/lib/calculations";
import { protein } from "@/lib/calculators/configs/energy";
import { useI18n } from "@/lib/i18n";
import { routePath } from "@/lib/i18n/routes";

type Unit = "kg" | "lb";

/** The protein calculator's own weight bounds, default and goals, so the
 * quick version can never disagree with it. */
const weightField = protein.fields.find((f) => f.name === "weight");
const goalField = protein.fields.find((f) => f.name === "goal");
const MIN_KG = weightField?.kind === "number" ? (weightField.min ?? 1) : 1;
const MAX_KG = weightField?.kind === "number" ? (weightField.max ?? 500) : 500;
const DEFAULT_KG = weightField?.kind === "number" ? weightField.default : 80;
const PROTEIN_GOALS = goalField?.kind === "select" ? goalField.options : [];

const tidy = (n: number) => String(Math.round(n * 10) / 10);
const parse = (raw: string) => Number(raw.trim().replace(",", "."));

/**
 * Daily protein from a weight, live: the protein calculator's `compute` for
 * each of its goals, so the grams match the full page to the gram. The unit
 * choice is the calculators' (`metri_units`), so the full page opens in it,
 * and the link carries the weight (in kg, as its URL state does).
 */
export const ProteinQuick = () => {
  const { t, locale } = useI18n();
  const id = useId();
  const [unit, setUnit] = useState<Unit>("kg");
  const [raw, setRaw] = useState(String(DEFAULT_KG));

  const value = parse(raw);
  const kg = unit === "lb" ? lbToKg(value) : value;
  const valid = Number.isFinite(value) && kg >= MIN_KG && kg <= MAX_KG;
  const bounds =
    unit === "lb"
      ? { min: Math.ceil(kgToLb(MIN_KG)), max: Math.floor(kgToLb(MAX_KG)) }
      : { min: MIN_KG, max: MAX_KG };
  const href = `${routePath("protein", locale)}${
    valid ? `?weight=${Math.round(kg * 2) / 2}` : ""
  }`;

  const changeUnit = (next: Unit) => {
    if (next === unit) return;
    if (Number.isFinite(value) && value > 0)
      setRaw(tidy(next === "lb" ? kgToLb(value) : lbToKg(value)));
    setUnit(next);
    try {
      localStorage.setItem(
        "metri_units",
        next === "lb" ? "imperial" : "metric",
      );
    } catch {}
  };

  return (
    <GlowCard className="flex h-full flex-col p-6 sm:p-7">
      <CardHead
        icon={CutleryIcon}
        eyebrow={t("start.protein.kicker")}
        title={t("start.protein.title")}
        body={t("start.protein.body")}
      />

      <div className="mt-6">
        <Label htmlFor={`${id}-weight`}>{t("start.protein.weight")}</Label>
        <div className="mt-2 flex items-center gap-3">
          <Input
            id={`${id}-weight`}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            aria-invalid={!valid}
            aria-describedby={`${id}-hint`}
            className="min-w-0 flex-1 font-mono"
          />
          <Segmented
            aria-label={t("start.protein.unit")}
            value={unit}
            onValueChange={changeUnit}
            options={[
              { value: "kg", label: "kg" },
              { value: "lb", label: "lb" },
            ]}
            className="w-28 shrink-0"
          />
        </div>
        {/* Holds its line while valid, so the tiles never move. */}
        <p
          id={`${id}-hint`}
          aria-live="polite"
          className="mt-2 min-h-5 text-sm text-ink-400"
        >
          {valid ? null : t("start.protein.range", { ...bounds, unit })}
        </p>
      </div>

      {/* A row per goal on phones (a third of 360px clips "Mantenimiento"),
          three tiles from `sm`. */}
      <dl className="mt-3 grid gap-2 sm:grid-cols-3">
        {PROTEIN_GOALS.map((goal) => {
          const result = valid
            ? protein.compute({ weight: kg, goal: goal.value })
            : null;
          return (
            <div
              key={goal.value}
              className="flex min-w-0 items-center justify-between gap-3 rounded-field border border-ink-600/70 bg-ink-900/60 px-4 py-2.5 sm:block sm:px-3 sm:py-3 sm:text-center"
            >
              <dt className="truncate font-mono text-[11px] tracking-wide text-ink-400 uppercase">
                {t(goal.labelKey)}
              </dt>
              <dd className="flex shrink-0 items-baseline gap-1.5 sm:mt-1 sm:block">
                <span className="font-mono text-2xl font-semibold text-ink-50">
                  {result ? (
                    <AnimatedNumber value={result.primaryValue} />
                  ) : (
                    "–"
                  )}
                </span>
                <span className="font-mono text-[11px] text-ink-400 sm:block">
                  {t("start.protein.perDay")}
                </span>
              </dd>
            </div>
          );
        })}
      </dl>

      <Link
        href={href}
        className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-accent hover:underline"
      >
        {t("start.protein.cta")}
        <ArrowRightIcon size={16} />
      </Link>
    </GlowCard>
  );
};
