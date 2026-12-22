import "server-only";

import { packagedRows } from "./data/packaged.data";
import { searchFoods } from "./search";

/**
 * The packaged foods sold in Mexico, from the app's Open Food Facts extract
 * (`lib/foods/data/packaged.data.ts`, copied by `scripts/sync-foods.ts`; ODbL,
 * `lib/foods/data/ATTRIBUTION.md`). The only module that reads it, and
 * `server-only`, so 1.3 MB of products never reaches a client bundle.
 *
 * Each row is `code|name|brand|quantity|serving|unit|kcal|protein|carbs|fat|
 * fiber|sugars|saturated fat|sodium mg` per 100 g (100 ml when the unit is
 * `ml`), sorted by code as text, an empty field unknown, never 0. The decoder
 * and the barcode rules are the app's (`packaged.ts`, `barcode.ts` in its
 * `src/features/nutrition`), ported: change them there first.
 */

/** One product as read, per 100 g (or ml). What the package doesn't state is null. */
export type PackagedRow = {
  code: string;
  name: string;
  brand: string | null;
  /** The package's size as printed ("620 g"). */
  quantity: string | null;
  /** The package's own serving in g (or ml), when it states one. */
  servingG: number | null;
  /** The label is per 100 ml; metri counts a millilitre as a gram. */
  perMl: boolean;
  kcal: number | null;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
  fiberG: number | null;
  sugarsG: number | null;
  satFatG: number | null;
  sodiumMg: number | null;
};

/** A label the app can log as it is: its energy and its three macros known.
 * The rest (about 536 rows) are PARTIAL: shown, their unknowns read "—". */
export const isComplete = (row: PackagedRow): boolean =>
  row.kcal != null &&
  row.proteinG != null &&
  row.carbsG != null &&
  row.fatG != null;

// ── Barcodes (app `barcode.ts`) ──────────────────────────────────────────────

/** The GS1 check digit of `body` (every digit but the last): weights 3, 1, 3… from the right. */
const checkDigit = (body: string): number => {
  let sum = 0;
  for (let i = 0; i < body.length; i += 1) {
    const digit = body.charCodeAt(body.length - 1 - i) - 48;
    sum += i % 2 === 0 ? digit * 3 : digit;
  }
  return (10 - (sum % 10)) % 10;
};

const DIGITS = /^\d+$/;

/** True when `code` is all digits and its last one is the GS1 check digit of the rest. */
export const gtinValid = (code: string): boolean =>
  code.length >= 8 &&
  DIGITS.test(code) &&
  checkDigit(code.slice(0, -1)) === code.charCodeAt(code.length - 1) - 48;

/** The 12-digit UPC-A a UPC-E stands for, or null when `code` is no valid UPC-E. */
export const expandUpcE = (code: string): string | null => {
  if (code.length !== 8 || !DIGITS.test(code)) return null;
  const system = code[0];
  if (system !== "0" && system !== "1") return null;
  const [d1, d2, d3, d4, d5, d6] = code.slice(1, 7);
  let body: string;
  if (d6 === "0" || d6 === "1" || d6 === "2")
    body = `${d1}${d2}${d6}0000${d3}${d4}${d5}`;
  else if (d6 === "3") body = `${d1}${d2}${d3}00000${d4}${d5}`;
  else if (d6 === "4") body = `${d1}${d2}${d3}${d4}00000${d5}`;
  else body = `${d1}${d2}${d3}${d4}${d5}0000${d6}`;
  const upcA = `${system}${body}${code[7]}`;
  return gtinValid(upcA) ? upcA : null;
};

/**
 * One code in its canonical spelling, or null when it is no valid retail
 * code: GTIN-13 for 12 to 14 digits (a UPC-A gains its leading 0, a GTIN-14
 * starting with 0 loses it), an EAN-8 as itself (also behind five zeros), and
 * the UPC-A a UPC-E stands for when the 8 digits only check as a UPC-E.
 */
export const canonicalCode = (raw: string): string | null => {
  const code = raw.trim();
  if (!DIGITS.test(code)) return null;
  if (code.length === 14)
    return code[0] === "0" ? canonicalCode(code.slice(1)) : null;
  if (code.length === 13) {
    if (!gtinValid(code)) return null;
    // Leading zeros weigh nothing in the check digit: five of them hide an EAN-8.
    return code.startsWith("00000") ? code.slice(5) : code;
  }
  if (code.length === 12) return canonicalCode(`0${code}`);
  if (code.length === 8) {
    if (gtinValid(code)) return code;
    const upcA = expandUpcE(code);
    return upcA ? canonicalCode(upcA) : null;
  }
  return null;
};

/** The canonical codes a typed code may be stored under, the likeliest first:
 * eight digits are tried as an EAN-8 and as a UPC-E (app `lookupCodes`). */
export const lookupCodes = (raw: string): string[] => {
  const code = raw.trim();
  const upcA = code.length === 8 ? expandUpcE(code) : null;
  const keys = [canonicalCode(code), upcA ? canonicalCode(upcA) : null];
  return [...new Set(keys.filter((k): k is string => k != null))];
};

/** A query the search reads as a barcode: 8 to 14 digits, spaces allowed. */
export const barcodeQuery = (q: string): string | null => {
  const digits = q.replace(/\s+/g, "");
  return /^\d{8,14}$/.test(digits) ? digits : null;
};

// ── Rows ─────────────────────────────────────────────────────────────────────

const keyOf = (row: string): string => {
  const bar = row.indexOf("|");
  return bar < 0 ? row : row.slice(0, bar);
};

/** The row for `code` in rows sorted by code (as text), or null (app `findRow`). */
export const findRow = (
  rows: readonly string[],
  code: string,
): string | null => {
  let lo = 0;
  let hi = rows.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const key = keyOf(rows[mid]);
    if (key === code) return rows[mid];
    if (key < code) lo = mid + 1;
    else hi = mid - 1;
  }
  return null;
};

const numberAt = (fields: readonly string[], at: number): number | null => {
  const raw = fields[at];
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

const textAt = (fields: readonly string[], at: number): string | null =>
  fields[at] || null;

/** One row as read (app `decodeRow`), or null without a code and a name. */
export const decodeRow = (line: string): PackagedRow | null => {
  const fields = line.split("|");
  const [code, name] = fields;
  if (!code || !name) return null;
  return {
    code,
    name,
    brand: textAt(fields, 2),
    quantity: textAt(fields, 3),
    servingG: numberAt(fields, 4),
    perMl: fields[5] === "ml",
    kcal: numberAt(fields, 6),
    proteinG: numberAt(fields, 7),
    carbsG: numberAt(fields, 8),
    fatG: numberAt(fields, 9),
    fiberG: numberAt(fields, 10),
    sugarsG: numberAt(fields, 11),
    satFatG: numberAt(fields, 12),
    sodiumMg: numberAt(fields, 13),
  };
};

let raw: readonly string[] | null = null;
/** The extract's text rows, built on first use. */
const extract = (): readonly string[] => {
  raw ??= packagedRows();
  return raw;
};

/** The product behind a canonical code, or null: not canonical, or not listed. */
export const packagedProduct = (
  code: string,
  rows: readonly string[] = extract(),
): PackagedRow | null => {
  if (canonicalCode(code) !== code) return null;
  const line = findRow(rows, code);
  return line ? decodeRow(line) : null;
};

/** The product a typed barcode names, its spellings tried in turn. */
export const packagedByBarcode = (
  typed: string,
  rows: readonly string[] = extract(),
): PackagedRow | null => {
  for (const code of lookupCodes(typed)) {
    const hit = packagedProduct(code, rows);
    if (hit) return hit;
  }
  return null;
};

// ── Search ───────────────────────────────────────────────────────────────────

/** A product as the search reads it: its name, then its name and brand
 * together (so "galletas gamesa" finds it by whole-word starts). */
export type PackagedEntry = { row: PackagedRow; name: string; alt: string };

const entryOf = (row: PackagedRow): PackagedEntry => ({
  row,
  name: row.name,
  alt: row.brand ? `${row.name} ${row.brand}` : row.name,
});

let entries: readonly PackagedEntry[] | null = null;

/** Every product decoded, in the extract's order: built once per server. */
export const packagedEntries = (): readonly PackagedEntry[] => {
  if (!entries) {
    entries = extract().flatMap((line) => {
      const row = decodeRow(line);
      return row ? [entryOf(row)] : [];
    });
  }
  return entries;
};

/** How many products the extract lists. */
export const packagedCount = (): number => packagedEntries().length;

/**
 * The products a query finds, best first: a barcode (8 to 14 digits) looks
 * its product up, canonicalised; words go through the catalogue's own search
 * (`search.ts`: the same folding, plurals and tiers), by the name, then by
 * name and brand.
 */
export const searchPackaged = (query: string): PackagedEntry[] => {
  const code = barcodeQuery(query);
  if (code) {
    const row = packagedByBarcode(code);
    return row ? [entryOf(row)] : [];
  }
  return searchFoods(packagedEntries(), query);
};
