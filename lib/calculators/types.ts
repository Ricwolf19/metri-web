import type { TranslationKey } from "@/lib/i18n/en";
import type { RouteId } from "@/lib/i18n/routes";

export type CalcId =
  | "onerm"
  | "tdee"
  | "macros"
  | "bodyfat"
  | "bmi"
  | "ffmi"
  | "water"
  | "plates"
  | "idealweight"
  | "deficit"
  | "protein"
  | "leanmass"
  | "heartrate"
  | "whtr"
  | "wilks"
  | "calsburned"
  | "lbkg"
  | "units";

export type SelectOption = { value: string; labelKey: TranslationKey };

/** A field that only feeds the result while a sibling select holds one of
 * `values` (body fat in TDEE is Katch-McArdle only). Otherwise it renders
 * disabled, with `reasonKey` saying why when its own hint doesn't already. */
export type FieldCondition = {
  field: string;
  values: string[];
  reasonKey?: TranslationKey;
};

type CalcField = (
  | {
      name: string;
      kind: "number";
      labelKey: TranslationKey;
      unit?: string;
      min?: number;
      max?: number;
      step?: number;
      default: number;
      /** Common values offered as one-tap chips under the input (base unit). */
      presets?: number[];
      /** One line under the input: what the value means, where to get it
       * (`route`) or a one-tap change to a sibling field (`set`). */
      hint?: {
        key: TranslationKey;
        route?: { id: RouteId; labelKey: TranslationKey };
        set?: { field: string; value: string; labelKey: TranslationKey };
      };
    }
  | {
      name: string;
      kind: "select";
      labelKey: TranslationKey;
      options: SelectOption[];
      default: string;
    }
) & { usedWhen?: FieldCondition };

/** Whether `field` feeds the result for these values (see `FieldCondition`). */
export const fieldInUse = (
  field: { usedWhen?: FieldCondition },
  values: CalcValues,
): boolean =>
  !field.usedWhen ||
  field.usedWhen.values.includes(String(values[field.usedWhen.field]));

type ResultRow = {
  label?: string;
  labelKey?: TranslationKey;
  value: string;
};

/** Visual for the result panel.
 * `scale` = value on a banded spectrum + gauge;
 * `split` = stacked proportional bar (e.g. macro breakdown);
 * `bars`  = labelled horizontal bars (e.g. 1RM strength curve, TDEE targets);
 * `ring`  = radial fill of value toward a goal (e.g. hydration);
 * `barbell` = a loaded-barbell graphic (plate calculator). */
export type CalcChart =
  | {
      kind: "scale";
      value: number;
      min: number;
      max: number;
      segments: { upto: number; color: string; labelKey: TranslationKey }[];
    }
  | {
      kind: "split";
      segments: { labelKey: TranslationKey; value: number; color: string }[];
    }
  | {
      kind: "bars";
      max: number;
      bars: {
        labelKey?: TranslationKey;
        label?: string;
        value: number;
        display: string;
        color: string;
        highlight?: boolean;
      }[];
    }
  | {
      kind: "ring";
      value: number;
      goal: number;
      centerValue: string;
      centerUnit?: string;
      color: string;
    }
  | {
      kind: "barbell";
      plates: { plate: number; count: number }[];
      /** The rack's unit; colours and labels follow it. */
      unit?: "kg" | "lb";
    };

export type CalcResult = {
  primaryLabelKey: TranslationKey;
  primaryValue: string;
  primaryUnit?: string;
  rows?: ResultRow[];
  noteKey?: TranslationKey;
  /** The note while the inputs read in lb and in, when `noteKey` names a
   * metric unit (macros' lean basis: 2.2 g/kg is 1.0 g/lb). */
  imperialNoteKey?: TranslationKey;
  chart?: CalcChart;
} | null;

/** The result's note in the units the inputs read in (`imperialNoteKey`). */
export const resultNoteKey = (
  result: NonNullable<CalcResult>,
  imperial: boolean,
): TranslationKey | undefined =>
  (imperial && result.imperialNoteKey) || result.noteKey;

export type CalcValues = Record<string, number | string>;

export type CalcConfig = {
  id: CalcId;
  fields: CalcField[];
  compute: (v: CalcValues) => CalcResult;
};
