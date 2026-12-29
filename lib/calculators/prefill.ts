import { readOwn } from "@/lib/account/read-own";

import type { CalcConfig, CalcId, CalcValues } from "./types";

/**
 * What we know about a signed-in user, in calculator units (kg, cm, %, kcal,
 * years), assembled server-side by `readCalcFacts` from their profile, the
 * latest readings the phone synced and their own saved calculations, and
 * served by `GET /api/me/calc-facts`. Every fact is null when unknown.
 */
export type CalcFacts = {
  sex: string | null;
  age: number | null;
  heightCm: number | null;
  weightKg: number | null;
  bodyFatPct: number | null;
  activity: string | null;
  /** Calculator formula id (`mifflin` | `harris` | `katch`). */
  bmrFormula: string | null;
  maintenanceKcal: number | null;
  restingHr: number | null;
  waistCm: number | null;
  neckCm: number | null;
  hipsCm: number | null;
  /** The phone's active phase, when it maps onto a calculator goal. */
  goal: string | null;
  targetWeightKg: number | null;
  rateKgPerWeek: number | null;
  unitsPreference: string;
};

export type FactKey = Exclude<keyof CalcFacts, "unitsPreference">;

/**
 * Which fact seeds which input, per calculator. Centralised so it's easy to
 * audit what a field means: a calculator's `weight` maps to body weight only
 * when that's what it is. 1RM/plate `weight`/`target` are *lifted* loads and
 * `calsburned.activity` is an exercise, so they're deliberately absent.
 */
export const PREFILL: Partial<Record<CalcId, Record<string, FactKey>>> = {
  tdee: {
    sex: "sex",
    age: "age",
    height: "heightCm",
    weight: "weightKg",
    bodyFat: "bodyFatPct",
    activity: "activity",
    formula: "bmrFormula",
  },
  macros: {
    calories: "maintenanceKcal",
    weight: "weightKg",
    goal: "goal",
    bodyFat: "bodyFatPct",
  },
  deficit: {
    current: "weightKg",
    goal: "targetWeightKg",
    rate: "rateKgPerWeek",
  },
  protein: { weight: "weightKg", goal: "goal" },
  calsburned: { weight: "weightKg" },
  bodyfat: {
    sex: "sex",
    height: "heightCm",
    neck: "neckCm",
    waist: "waistCm",
    hip: "hipsCm",
  },
  bmi: { height: "heightCm", weight: "weightKg" },
  ffmi: {
    sex: "sex",
    weight: "weightKg",
    height: "heightCm",
    bodyFat: "bodyFatPct",
  },
  idealweight: { sex: "sex", height: "heightCm" },
  leanmass: {
    sex: "sex",
    weight: "weightKg",
    height: "heightCm",
    bodyFat: "bodyFatPct",
  },
  whtr: { waist: "waistCm", height: "heightCm" },
  water: { weight: "weightKg", activity: "activity" },
  heartrate: { age: "age", resting: "restingHr" },
  wilks: { sex: "sex", bodyweight: "weightKg" },
};

/** Round to the field's step without float dust (85.3, not 85.30000000001).
 * The slider lives on that grid; the app keeps the number as it is, on purpose. */
const snap = (value: number, step: number) => {
  const decimals = (String(step).split(".")[1] ?? "").length;
  return Number((Math.round(value / step) * step).toFixed(decimals));
};

/** Whether a field takes `fact` as it is: inside its range, or one of its options. */
const fitsField = (field: CalcConfig["fields"][number], fact: unknown) =>
  field.kind === "select"
    ? field.options.some((o) => o.value === fact)
    : typeof fact === "number" &&
      Number.isFinite(fact) &&
      (field.min === undefined || fact >= field.min) &&
      (field.max === undefined || fact <= field.max);

/**
 * Fields that seed together or not at all. A phase's end weight only means
 * something at its own pace: when the deficit field refuses that pace (a bulk
 * slower than its minimum), the end weight must not land beside the field's
 * default pace and quote a made-up surplus. Mirrored in the app's `prefill.ts`.
 */
const SEED_TOGETHER: Partial<Record<CalcId, readonly (readonly string[])[]>> = {
  deficit: [["goal", "rate"]],
};

/** Seed `values` (metric base units) from the user's facts. A fact only lands
 * when the field would accept it — inside its range, or one of its options —
 * so a prefill never opens a calculator on an error; and the fields of a
 * `SEED_TOGETHER` group land only when every one of them does. */
export const applyFactsToValues = (
  config: CalcConfig,
  values: CalcValues,
  facts: CalcFacts,
): { values: CalcValues; changed: boolean } => {
  const map = PREFILL[config.id];
  if (!map) return { values, changed: false };

  const factFor = (name: string) => {
    const key = map[name];
    return key ? facts[key] : null;
  };
  const accepts = (name: string) => {
    const field = config.fields.find((f) => f.name === name);
    const fact = factFor(name);
    return (
      field !== undefined &&
      fact !== null &&
      fact !== undefined &&
      fitsField(field, fact)
    );
  };
  const held = new Set(
    (SEED_TOGETHER[config.id] ?? [])
      .filter((group) => !group.every(accepts))
      .flat(),
  );

  const next = { ...values };
  let changed = false;
  for (const field of config.fields) {
    if (held.has(field.name)) continue;
    const fact = factFor(field.name);
    if (fact === null || fact === undefined) continue;
    if (!fitsField(field, fact) || next[field.name] === fact) continue;
    next[field.name] =
      typeof fact === "number" && field.kind === "number" && field.step
        ? snap(fact, field.step)
        : fact;
    changed = true;
  }
  return { values: next, changed };
};

/** The route that serves the signed-in account's facts (`app/api/me`). */
export const CALC_FACTS_PATH = "/api/me/calc-facts";

/**
 * The facts a calculator visit prefills from, or null to leave the form as
 * it is. Nothing is requested for a visitor (the caller knows from the client
 * session, which costs no extra request) or when the URL already carries a
 * shared or edited state; and a failed read is null, never a rejection: the
 * prefill is a best-effort read on page load, and a rejection there reached
 * Sentry as an unhandled error (METRI-WEB-B).
 */
export const loadPrefillFacts = async ({
  signedIn,
  urlHasState,
  signal,
}: {
  signedIn: boolean;
  urlHasState: boolean;
  signal?: AbortSignal;
}): Promise<CalcFacts | null> =>
  signedIn && !urlHasState ? readOwn<CalcFacts>(CALC_FACTS_PATH, signal) : null;
