"use client";

import Link from "next/link";
import { useId, useState, useSyncExternalStore } from "react";

import { CALC_ICONS } from "@/components/calculators/calcIcons";
import { FieldInputs } from "@/components/calculators/FieldInputs";
import { ResultPanel } from "@/components/calculators/ResultPanel";
import { ShareDialog } from "@/components/calculators/ShareDialog";
import { UnitsToggle } from "@/components/calculators/UnitsToggle";
import { ArrowRightIcon } from "@/components/icons";
import { CalcPicker, pickerTabId } from "@/components/marketing/CalcPicker";
import {
  LIVE_CALCS,
  LIVE_CONFIGS,
  LIVE_DEFAULTS,
  type LiveCalcId,
} from "@/components/marketing/live-calcs";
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
 * The most used calculators, live on the landing (`LIVE_CALCS`), picked with
 * `CalcPicker` (icon tiles from `sm`, a pull-down button on phones): a tab each,
 * in one card of two zones split by a hairline (side by side from `lg`). The
 * fields: a kicker with a small units toggle, then a row a field (`FieldInputs
 * compact`: a stepper pill and quick values, choices as one-tap chips). The
 * readout (`ResultPanel readout`): the calculator's own result, flat, each
 * number once, held in view beside the fields from `lg`. Share hands the
 * numbers to the calculator's share dialog (card image, QR code, link); the
 * full page opens with them. Each tab keeps its own numbers. The units choice
 * is the calculators'.
 */
export const LiveCalculator = () => {
  const { t, locale } = useI18n();
  const idBase = useId();
  const panelId = `${idBase}-panel`;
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
    // readout from sticking beside the fields.
    <div className="relative overflow-clip rounded-card border border-ink-600 bg-ink-800 p-5 sm:p-8">
      <div
        aria-hidden
        className="glow-brand pointer-events-none absolute inset-x-0 top-0 h-32 opacity-60"
      />
      <CalcPicker
        label={t("start.calc.pick")}
        value={active}
        onValueChange={setActive}
        idBase={idBase}
        panelId={panelId}
        options={LIVE_CALCS.map(({ id }) => ({
          value: id,
          label: t(`start.calc.tab.${id}`),
          Icon: CALC_ICONS[id],
        }))}
        className="relative"
      />

      <div
        role="tabpanel"
        id={panelId}
        aria-labelledby={pickerTabId(idBase, active)}
        className="relative mt-8 grid lg:grid-cols-2"
      >
        <div className="min-w-0 lg:pr-10">
          <div className="flex min-h-8 items-center justify-between gap-3">
            <p className="font-mono text-xs tracking-widest text-ink-400 uppercase">
              {t("start.calc.inputs")}
            </p>
            <UnitsToggle value={units} onChange={changeUnits} size="sm" />
          </div>
          <FieldInputs
            key={active}
            config={LIVE_CONFIGS[active]}
            values={values}
            units={units}
            onChange={update}
            compact
            className="mt-3 border-t border-ink-700/60"
          />
        </div>

        {/* The hairline is the column's, full height; the readout inside it
            stays in view while a long calculator's fields scroll past. */}
        <div className="mt-2 min-w-0 border-t border-ink-700/60 pt-7 lg:mt-0 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
          <div className="flex flex-col gap-6 lg:sticky lg:top-24">
            <ResultPanel
              config={CALCULATORS[active]}
              values={values}
              units={units}
              readout
            />
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <ShareDialog
                calcId={active}
                locale={locale}
                search={search}
                size="md"
              />
              <Link
                href={fullHref}
                className="inline-flex items-center gap-1.5 rounded-sm py-2 text-sm font-semibold text-accent transition-colors hover:text-ink-50 focus-visible:ring-2 focus-visible:ring-brand/55 focus-visible:outline-none"
              >
                {t("start.calc.cta")}
                <ArrowRightIcon size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
