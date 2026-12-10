/**
 * How the calculators show body measures. Values stay metric everywhere (the
 * URL, the math, a shared link); only the display switches. The person's
 * choice persists in `metri_units`, which every calculator, the landing's
 * live calculator and the roadmap's weight question read.
 */
export type Units = "metric" | "imperial";

export const KG_TO_LB = 2.2046226218;
export const CM_TO_IN = 1 / 2.54;

/** A field the units switch converts: kilograms and centimetres. */
export const convertible = (unit?: string) => unit === "kg" || unit === "cm";

export const r1 = (n: number) => Math.round(n * 10) / 10;

const UNITS_KEY = "metri_units";

/** The stored choice; metric when nothing is stored or storage is off. */
export const readStoredUnits = (): Units => {
  try {
    return localStorage.getItem(UNITS_KEY) === "imperial"
      ? "imperial"
      : "metric";
  } catch {
    return "metric";
  }
};

export const storeUnits = (units: Units): void => {
  try {
    localStorage.setItem(UNITS_KEY, units);
  } catch {}
};
