/**
 * The pure half of `scripts/sync-foods.ts`: which of the app's files the food library copies,
 * and the one change a copy gets. Shared with `lib/foods/data.test.ts`, which holds the copies
 * to the app's checkout when one sits beside this repo.
 */

/** The app's files, from its `src/features/nutrition/`, copied into `lib/foods/data/`. */
export const FOOD_FILES = [
  "foods.data.ts",
  "fndds.data.ts",
  "portions.ts",
  "packaged.data.ts",
  "ATTRIBUTION.md",
] as const;

/** Where the copies' types live, from `lib/foods/data/`. */
const TYPES = "../types";

const HEADER =
  "// COPIED from the app (metri-mobile src/features/nutrition) by scripts/sync-foods.ts: do not edit.\n";

/** The data's licence notice (the app's `ATTRIBUTION.md`) is copied whole, under a note. Its
 * relative links are the app's: they point into metri-mobile, where the rows are built. */
const MD_HEADER =
  "<!-- COPIED from the app (metri-mobile src/features/nutrition/ATTRIBUTION.md) by scripts/sync-foods.ts: do not edit. Its relative links are the app repo's. -->\n\n";

/**
 * A copy of one of the app's files: its type-only imports pointed at `lib/foods/types.ts`,
 * nothing else touched. A value import would pull the app's modules in, so it throws. A
 * Markdown file (the licence notice) only gains a note at its top.
 */
export const rewriteFoodFile = (name: string, source: string): string => {
  if (name.endsWith(".md")) return MD_HEADER + source;
  const lines = source.split("\n").map((line) => {
    if (!/^import\s/.test(line)) return line;
    const typeOnly = /^import type \{[^}]+\} from '[^']+';$/.exec(line);
    if (!typeOnly)
      throw new Error(`${name}: only type-only imports can be copied: ${line}`);
    return line.replace(/from '[^']+';$/, `from '${TYPES}';`);
  });
  return HEADER + lines.join("\n");
};

/** The app's checkout beside this repo, unless `METRI_MOBILE` names another. */
export const appNutritionDir = (repoRoot: string): string =>
  `${(process.env.METRI_MOBILE ?? `${repoRoot}/../metri-mobile`).replace(/\/$/, "")}/src/features/nutrition`;
