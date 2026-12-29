/**
 * The pure half of `scripts/sync-programs.ts`: which of the app's files the
 * programs library copies, and the one change a copy gets (where its imports
 * point). `library.test.ts` holds the copies to the app's checkout with it, and
 * fails on a program naming an exercise the catalog lacks: copy those first.
 */

/** The app's files, from its `src/features/training/`, each copied into
 * `lib/programs/data/` under its own name. */
export const PROGRAM_FILES = [
  "programs/types.ts",
  "programs/index.ts",
  "programs/program-fit.ts",
  "programs/metri-foundations.ts",
  "programs/metri-foundations-focus.ts",
  "programs/metri-progression.ts",
  "programs/metri-home.ts",
  "programs/badge-copy.ts",
  "warmup-content.ts",
] as const;

/** The app's modules a copy may import, and what stands for each here. */
const IMPORTS: Record<string, string> = {
  "@/db/schema": "../types",
  "@/i18n": "@/lib/i18n/config",
  "@/lib/text": "@/lib/foods/search",
};

const HEADER =
  "// COPIED from the app (metri-mobile src/features/training) by scripts/sync-programs.ts: do not edit.\n";

export const copyName = (file: string): string => file.split("/").at(-1)!;

/** A copy of one of the app's files. An import of a module with no stand-in
 * would pull the app in, so it throws. */
export const rewriteProgramFile = (file: string, source: string): string =>
  HEADER +
  source.replace(
    /^((?:import|export) [^;]*? from )'([^']+)';$/gm,
    (_, head: string, from: string) => {
      const siblings: readonly string[] = PROGRAM_FILES.map(copyName);
      if (from.startsWith("./") && siblings.includes(`${from.slice(2)}.ts`))
        return `${head}'${from}';`;
      const to = IMPORTS[from];
      if (!to) throw new Error(`${file}: nothing here stands for '${from}'`);
      return `${head}'${to}';`;
    },
  );

/** The app's checkout beside this repo, unless `METRI_MOBILE` names another. */
export const appTrainingDir = (repoRoot: string): string =>
  `${(process.env.METRI_MOBILE ?? `${repoRoot}/../metri-mobile`).replace(/\/$/, "")}/src/features/training`;
