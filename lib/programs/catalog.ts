import "server-only";

import { createT, type Locale, type TFunction } from "@/lib/i18n/config";
import { exerciseName, restText } from "@/lib/training/library";

import {
  isHomePreset,
  presetDayName,
  presetProgramAbout,
  presetProgramCopy,
  presetRoutineName,
  PROGRAM_SEEDS,
  type PresetMore,
  type ProgramSeed,
} from "./data";
import { badgeDetail, badgeLabel } from "./data/badge-copy";
import { planOf } from "./data/program-fit";
import type { WeekSeed } from "./data/types";
import { WARMUP_COPY, warmupSeeds } from "./data/warmup-content";
import type { SetGroup, WarmupStep } from "./types";

/**
 * The app's built-in programs and warm-ups, read into what a page, a sheet of
 * paper or a spreadsheet prints: every name and cue in the reader's language,
 * every week's sets spelled out, the way the app's program sheet reads them (app
 * `src/features/print/program-sheet-data.ts`).
 */

/** One block of a week's sets: what they share, and what to write for them. */
export type PlannedSets = {
  /** "Top set" / "Back-off", when the week prescribes both. */
  role: string | null;
  sets: number;
  repsMin: number;
  repsMax: number;
  /** "3 × 8–10", or "8-6-4": a set of each, on one weight. */
  scheme: string;
  /** "RIR 2", "Failure"; null when the plan names none. */
  effort: string | null;
};

export type PlannedExercise = {
  id: string;
  name: string;
  /** "3:00", as the app's rest timer writes it. */
  rest: string;
  restSeconds: number;
  cues: { label: string; detail: string | null }[];
  /** Interchangeable exercises, for when the kit is taken or missing. */
  alternatives: { id: string; name: string }[];
  /** Index = week − 1. */
  weeks: PlannedSets[][];
};

export type ProgramSplit = {
  id: string;
  name: string;
  exercises: PlannedExercise[];
};

type ProgramPhase = {
  id: string;
  name: string;
  weeks: number;
  /** The week to test maxes in, when the phase has one. */
  testWeek: number | null;
  splits: ProgramSplit[];
};

export type Program = {
  id: string;
  name: string;
  description: string;
  /** Built for dumbbells, a bench, a pull-up bar and bands. */
  home: boolean;
  weeks: number;
  /** Level, days a week, length, where. */
  facts: string[];
  more: PresetMore;
  phases: ProgramPhase[];
};

export type Warmup = {
  id: string;
  kind: "warmup" | "mobility";
  name: string;
  description: string;
  steps: WarmupStep[];
};

const effortText = (group: SetGroup, t: TFunction): string | null => {
  if (group.toFailure) return t("programs.failure");
  const { rirMin, rirMax } = group;
  if (rirMin == null && rirMax == null) return null;
  return rirMin == null || rirMax == null || rirMin === rirMax
    ? `RIR ${rirMin ?? rirMax}`
    : `RIR ${rirMin}-${rirMax}`;
};

const plannedWeek = (week: WeekSeed, t: TFunction): PlannedSets[] => {
  const groups: SetGroup[] = week.setGroups ?? [week];
  const efforts = groups.map((group) => effortText(group, t));
  const reps = groups.map((group) => group.reps);

  // Single sets at one effort are a descending set ("8-6-4"), not a top set
  // and its back-offs: those ease off, these keep the weight.
  if (
    groups.length > 1 &&
    groups.every((group) => group.sets === 1 && !group.repsMax) &&
    new Set(efforts).size === 1
  )
    return [
      {
        role: null,
        sets: groups.length,
        repsMin: Math.min(...reps),
        repsMax: Math.max(...reps),
        scheme: reps.join("-"),
        effort: efforts[0],
      },
    ];

  return groups.map((group, i) => ({
    role:
      groups.length > 1
        ? t(i === 0 ? "programs.topSet" : "programs.backOff")
        : null,
    sets: group.sets,
    repsMin: group.reps,
    repsMax: group.repsMax ?? group.reps,
    scheme: `${group.sets} × ${group.reps}${group.repsMax ? `–${group.repsMax}` : ""}`,
    effort: efforts[i],
  }));
};

const readProgram = (seed: ProgramSeed, locale: Locale): Program => {
  const t = createT(locale);
  const copy = presetProgramCopy(seed.id, locale)!;
  const about = presetProgramAbout(seed.id, locale)!;
  return {
    id: seed.id,
    ...copy,
    ...about,
    home: isHomePreset(seed.id),
    weeks: seed.durationWeeks,
    phases: seed.routines.map((routine) => {
      const routineId = `${seed.id}-${routine.slug}`;
      return {
        id: routine.slug,
        name: presetRoutineName(seed.id, routineId, routine.name, locale),
        weeks: routine.durationWeeks ?? 4,
        testWeek: routine.rmTestWeek ?? null,
        splits: routine.days.map((day) => ({
          id: `${routine.slug}-${day.slug}`,
          name: presetDayName(
            seed.id,
            routineId,
            `${routineId}-${day.slug}`,
            day.name,
            locale,
          ),
          exercises: day.exercises.map((slot) => ({
            id: slot.exerciseId,
            name: exerciseName(slot.exerciseId, locale),
            rest: restText(slot.restSeconds),
            restSeconds: slot.restSeconds,
            cues: (slot.badges ?? []).map((badge) => ({
              label: badgeLabel(badge, locale),
              detail: badgeDetail(badge, locale),
            })),
            alternatives: (slot.alternativeExerciseIds ?? []).map((id) => ({
              id,
              name: exerciseName(id, locale),
            })),
            weeks: slot.weeks.map((week) => plannedWeek(week, t)),
          })),
        })),
      };
    }),
  };
};

/** Every built-in program, in the app's order. */
export const getPrograms = (locale: Locale): Program[] =>
  PROGRAM_SEEDS.map((seed) => readProgram(seed, locale));

/** The programs as a list shows them: one that comes in a version per focus is
 * listed once, by its balanced version (`FocusLinks` leads to the others). */
export const getPlans = (locale: Locale): Program[] =>
  getPrograms(locale).filter((program) => planOf(program.id) === program.id);

export const getProgram = (id: string, locale: Locale): Program | null => {
  const seed = PROGRAM_SEEDS.find((p) => p.id === id);
  return seed ? readProgram(seed, locale) : null;
};

/** Every built-in warm-up and mobility routine, in the app's order. */
export const getWarmups = (locale: Locale): Warmup[] =>
  warmupSeeds().map(({ id, kind }) => ({
    id,
    kind,
    ...WARMUP_COPY[locale][id],
  }));

export const getWarmup = (id: string, locale: Locale): Warmup | null =>
  getWarmups(locale).find((w) => w.id === id) ?? null;

/** Every page of the library, programs first: their ids never collide. */
export const PROGRAM_PAGE_IDS: readonly string[] = [
  ...PROGRAM_SEEDS.map((p) => p.id),
  ...warmupSeeds().map((w) => w.id),
];

/** "4 weeks · test in week 4". */
export const phaseMeta = (
  phase: { weeks: number; testWeek: number | null },
  t: TFunction,
): string =>
  [
    phase.weeks === 1
      ? t("programs.phaseWeek")
      : t("programs.phaseWeeks", { n: phase.weeks }),
    phase.testWeek && t("programs.testWeek", { n: phase.testWeek }),
  ]
    .filter(Boolean)
    .join(" · ");

/** The guides a program or a warm-up sends its reader on to. */
export const programGuides = (program: Program): string[] => [
  "how-a-program-works",
  "progressive-overload",
  program.home ? "training-at-home" : "when-to-test-rm",
];

export const WARMUP_GUIDES = ["lifting-technique", "how-swaps-warmups"];
