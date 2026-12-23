import "server-only";

import { buildCsv } from "@/lib/exports/csv";
import { buildXlsx, type Cell } from "@/lib/exports/xlsx";
import { createT, type Locale, type TFunction } from "@/lib/i18n/config";
import { absoluteUrl } from "@/lib/utils";

import type { PlannedExercise, PlannedSets, Program, Warmup } from "./catalog";
import { programPath } from "./library";

/**
 * A program or a warm-up as a file to keep, beside the printed sheet
 * (`pdf.tsx`). Each format has its use:
 * - `xlsx`, to train from: a sheet per phase, a row per exercise, and an empty
 *   weight column beside every week;
 * - `csv`, for another tool: one long table, a row per block of sets, numbers
 *   in columns of their own;
 * - `md`, for notes or an AI chat: headings and tables.
 */

const setsText = (groups: readonly PlannedSets[]): string =>
  groups
    .map((g) =>
      [g.role, g.scheme, g.effort && `@ ${g.effort}`].filter(Boolean).join(" "),
    )
    .join(" + ");

const cueText = (cues: PlannedExercise["cues"]) =>
  cues.map((c) => c.label).join(" · ");

const names = (list: readonly { name: string }[]) =>
  list.map((e) => e.name).join(", ");

export const programXlsx = (program: Program, locale: Locale): Buffer => {
  const t = createT(locale);
  return buildXlsx(
    program.phases.map((phase) => {
      const weeks = Array.from({ length: phase.weeks }, (_, i) => i);
      return {
        name: phase.name,
        header: [
          t("programs.split"),
          t("programs.exercise"),
          t("programs.rest"),
          t("programs.cues"),
          ...weeks.flatMap((i) => [
            t("programs.week", { n: i + 1 }),
            t("programs.weekWeight", { n: i + 1 }),
          ]),
          t("programs.alternatives"),
        ],
        rows: phase.splits.flatMap((split) =>
          split.exercises.map((ex): Cell[] => [
            split.name,
            ex.name,
            ex.rest,
            cueText(ex.cues),
            ...weeks.flatMap((i) => [setsText(ex.weeks[i]), null]),
            names(ex.alternatives),
          ]),
        ),
      };
    }),
  );
};

export const programCsv = (program: Program): string =>
  buildCsv(
    [
      "phase",
      "week",
      "split",
      "order",
      "exercise_id",
      "exercise",
      "set_block",
      "scheme",
      "sets",
      "reps_min",
      "reps_max",
      "effort",
      "rest_seconds",
      "cues",
      "alternatives",
    ],
    program.phases.flatMap((phase) =>
      Array.from({ length: phase.weeks }, (_, week) =>
        phase.splits.flatMap((split) =>
          split.exercises.flatMap((ex, order) =>
            ex.weeks[week].map((g, block): Cell[] => [
              phase.name,
              week + 1,
              split.name,
              order + 1,
              ex.id,
              ex.name,
              block + 1,
              g.scheme,
              g.sets,
              g.repsMin,
              g.repsMax,
              g.effort,
              ex.restSeconds,
              cueText(ex.cues),
              names(ex.alternatives),
            ]),
          ),
        ),
      ).flat(),
    ),
  );

const mdRow = (cells: readonly string[]) =>
  `| ${cells.map((c) => c.replaceAll("|", "\\|")).join(" | ")} |`;

const mdTable = (header: readonly string[], rows: readonly string[][]) =>
  [mdRow(header), mdRow(header.map(() => "---")), ...rows.map(mdRow)].join(
    "\n",
  );

const footer = (id: string, locale: Locale, t: TFunction) =>
  `${t("programs.madeWith")}: ${absoluteUrl(programPath(id, locale))}`;

export const programMarkdown = (program: Program, locale: Locale): string => {
  const t = createT(locale);
  const { more } = program;
  const parts = [
    `# ${program.name}`,
    program.description,
    program.facts.map((fact) => `- ${fact}`).join("\n"),
    `**${t("programs.who")}:** ${more.who}`,
    `**${t("programs.needs")}:** ${more.needs}`,
    `**${t("programs.runs")}:**\n${more.runs.map((run) => `- ${run}`).join("\n")}`,
    ...(more.plainly ? [`**${t("programs.plainly")}:** ${more.plainly}`] : []),
  ];
  for (const phase of program.phases) {
    parts.push(`## ${phase.name}`);
    for (const split of phase.splits)
      parts.push(
        `### ${split.name}`,
        mdTable(
          [
            t("programs.exercise"),
            t("programs.rest"),
            ...Array.from({ length: phase.weeks }, (_, i) =>
              t("programs.week", { n: i + 1 }),
            ),
          ],
          split.exercises.map((ex) => [
            [ex.name, cueText(ex.cues)].filter(Boolean).join(" · "),
            ex.rest,
            ...ex.weeks.map((week) => setsText(week)),
          ]),
        ),
      );
  }
  return `${[...parts, footer(program.id, locale, t)].join("\n\n")}\n`;
};

const stepRows = (warmup: Warmup): string[][] =>
  warmup.steps.map((step, i) => [String(i + 1), step.name, step.detail ?? ""]);

const stepHeader = (t: TFunction) => [
  "#",
  t("programs.movement"),
  t("programs.amount"),
];

export const warmupXlsx = (warmup: Warmup, locale: Locale): Buffer =>
  buildXlsx([
    {
      name: warmup.name,
      header: stepHeader(createT(locale)),
      rows: stepRows(warmup),
    },
  ]);

export const warmupCsv = (warmup: Warmup): string =>
  buildCsv(["order", "movement", "amount"], stepRows(warmup));

export const warmupMarkdown = (warmup: Warmup, locale: Locale): string => {
  const t = createT(locale);
  return `${[
    `# ${warmup.name}`,
    warmup.description,
    mdTable(stepHeader(t), stepRows(warmup)),
    footer(warmup.id, locale, t),
  ].join("\n\n")}\n`;
};
