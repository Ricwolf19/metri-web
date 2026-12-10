"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

import { CALC_ICONS } from "@/components/calculators/calcIcons";
import { FieldInputs } from "@/components/calculators/FieldInputs";
import { ResultPanel } from "@/components/calculators/ResultPanel";
import { ShareDialog } from "@/components/calculators/ShareDialog";
import { UnitsToggle } from "@/components/calculators/UnitsToggle";
import { ArrowRightIcon, CalculatorIcon } from "@/components/icons";
import { CardHead } from "@/components/marketing/CardHead";
import {
  LIVE_CALCS,
  LIVE_CONFIGS,
  LIVE_DEFAULTS,
  type LiveCalcId,
} from "@/components/marketing/live-calcs";
import { buttonVariants } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import {
  readStoredUnits,
  storeUnits,
  type Units,
} from "@/lib/calculators/display-units";
import { CALCULATORS } from "@/lib/calculators/registry";
import { buildSearch } from "@/lib/calculators/share";
import type { CalcValues } from "@/lib/calculators/types";
import { useI18n } from "@/lib/i18n";
import { routePath } from "@/lib/i18n/routes";

const noSubscribe = () => () => {};
const serverUnits = (): Units => "metric";

/**
 * The most used calculators, live on the landing (`LIVE_CALCS`): a tab each,
 * its choices as one-tap chips and its numbers with quick values, and the
 * calculator's own result panel. Share hands the numbers to the calculator's
 * share dialog (card image, QR code, link); the full page opens with them.
 * Each tab keeps its own numbers. The units choice is the calculators'.
 */
export const LiveCalculator = () => {
  const { t, locale } = useI18n();
  const [active, setActive] = useState<LiveCalcId>(LIVE_CALCS[0].id);
  const [edits, setEdits] = useState<Partial<Record<LiveCalcId, CalcValues>>>(
    {},
  );
  // The stored choice after hydration; metric in the prerendered HTML.
  const storedUnits = useSyncExternalStore(
    noSubscribe,
    readStoredUnits,
    serverUnits,
  );
  const [chosenUnits, setChosenUnits] = useState<Units | null>(null);
  const units = chosenUnits ?? storedUnits;

  const values = edits[active] ?? LIVE_DEFAULTS[active];
  const search = buildSearch(CALCULATORS[active], values, values, false);
  const fullHref = `${routePath(active, locale)}?${search}`;

  const update = (name: string, value: number | string) =>
    setEdits((prev) => ({
      ...prev,
      [active]: { ...(prev[active] ?? LIVE_DEFAULTS[active]), [name]: value },
    }));
  const changeUnits = (next: Units) => {
    setChosenUnits(next);
    storeUnits(next);
  };

  return (
    // `overflow-clip`, not `hidden`: a scroll container would keep the
    // result from sticking beside the fields.
    <div className="relative overflow-clip rounded-card border border-ink-600 bg-ink-800 p-6 sm:p-7">
      <div
        aria-hidden
        className="glow-brand pointer-events-none absolute inset-x-0 top-0 h-32 opacity-60"
      />
      <div className="relative max-w-2xl">
        <CardHead
          icon={CalculatorIcon}
          eyebrow={t("start.calc.kicker")}
          title={t("start.calc.title")}
          body={t("start.calc.body")}
        />
      </div>

      <Segmented
        aria-label={t("start.calc.pick")}
        value={active}
        onValueChange={setActive}
        options={LIVE_CALCS.map(({ id }) => {
          const Icon = CALC_ICONS[id];
          return {
            value: id,
            label: (
              <span className="inline-flex items-center gap-2">
                <Icon size={16} className="shrink-0" />
                {t(`start.calc.tab.${id}`)}
              </span>
            ),
          };
        })}
        className="relative mt-6"
      />

      <div className="relative mt-6 grid gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="min-w-0 space-y-5">
          <UnitsToggle value={units} onChange={changeUnits} />
          <FieldInputs
            key={active}
            config={LIVE_CONFIGS[active]}
            values={values}
            units={units}
            onChange={update}
            columns
            compact
            className="lg:grid-cols-1"
          />
        </div>

        {/* Beside the fields from `lg`, held in view while a long
            calculator's fields scroll past. */}
        <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
          <ResultPanel
            config={CALCULATORS[active]}
            values={values}
            units={units}
          />
          <div className="grid gap-3 sm:flex sm:flex-wrap sm:items-center">
            <ShareDialog
              calcId={active}
              locale={locale}
              search={search}
              className="h-11 px-4 text-sm"
            />
            <Link
              href={fullHref}
              className={buttonVariants({ variant: "outline" })}
            >
              {t("start.calc.cta")}
              <ArrowRightIcon size={16} />
            </Link>
          </div>
          <p className="text-pretty text-ink-400 sm:text-sm">
            {t("start.calc.shareHint")}
          </p>
        </div>
      </div>
    </div>
  );
};
