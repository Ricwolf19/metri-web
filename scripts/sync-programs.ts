/**
 * Copies the app's built-in programs, warm-ups and their bilingual copy into
 * `lib/programs/data/` (docs/two-repos.md). The app is the source: change it
 * there, then run
 *
 *   bun scripts/sync-programs.ts                      # the checkout at ../metri-mobile
 *   METRI_MOBILE=/path/to/metri-mobile bun scripts/sync-programs.ts
 *
 * and move `PROGRAMS_UPDATED_ON` (`lib/programs/library.ts`).
 * `lib/programs/library.test.ts` fails when the copies drift from the app's.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import {
  appTrainingDir,
  copyName,
  PROGRAM_FILES,
  rewriteProgramFile,
} from "../lib/programs/sync";

const root = path.resolve(import.meta.dirname, "..");
const from = appTrainingDir(root);
if (!existsSync(from)) {
  console.error(`No app checkout at ${from}; set METRI_MOBILE.`);
  process.exit(1);
}
const to = path.join(root, "lib/programs/data");
mkdirSync(to, { recursive: true });
for (const file of PROGRAM_FILES) {
  writeFileSync(
    path.join(to, copyName(file)),
    rewriteProgramFile(file, readFileSync(path.join(from, file), "utf8")),
  );
  console.log(`copied ${file}`);
}
