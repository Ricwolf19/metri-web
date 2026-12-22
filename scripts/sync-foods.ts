/**
 * Copies the app's food catalogue into `lib/foods/data/` (root AGENTS.md, Two repos): the
 * curated staples, the FNDDS foods, the Spanish portion rules and the Open Food Facts Mexico
 * extract (`packaged.data.ts`, ODbL), their type-only imports pointed at `lib/foods/types.ts`,
 * and the data's licence notice (`ATTRIBUTION.md`). The app is the source: change it there, then run
 *
 *   bun scripts/sync-foods.ts                      # the checkout at ../metri-mobile
 *   METRI_MOBILE=/path/to/metri-mobile bun scripts/sync-foods.ts
 *
 * `lib/foods/catalog.test.ts` fails when the copies drift from the app's checkout.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import {
  appNutritionDir,
  FOOD_FILES,
  rewriteFoodFile,
} from "../lib/foods/sync";

const root = path.resolve(import.meta.dirname, "..");
const from = appNutritionDir(root);
if (!existsSync(from)) {
  console.error(`No app checkout at ${from}; set METRI_MOBILE.`);
  process.exit(1);
}
for (const name of FOOD_FILES) {
  const out = path.join(root, "lib/foods/data", name);
  writeFileSync(
    out,
    rewriteFoodFile(name, readFileSync(path.join(from, name), "utf8")),
  );
  console.log(`copied ${name}`);
}
