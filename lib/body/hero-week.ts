import "server-only";

import { FIGURES } from "@/lib/body/figure";
import { HEAD_TO_REGION, HIDDEN_REGIONS } from "@/lib/body/map";
import { EXERCISE_CATALOG } from "@/lib/training/catalog";
import {
  type BalanceStatus,
  type ExerciseMuscles,
  type LoadedSet,
  muscleBalance,
  muscleFatigue,
  muscleStrength,
} from "@/lib/training/muscle-load";
import { MUSCLE_HEADS, type MuscleHead } from "@/lib/training/muscles";

/**
 * The landing hero's sample week (`HeroWeekMap`): an invented upper/lower
 * split, Monday to Sunday, graded each evening by the app's own math
 * (`muscleBalance`, `muscleFatigue`, `muscleStrength`, mirrored from the
 * app's `muscle-load.ts`) over the catalog's muscle attribution, so every
 * number the hero prints is one the Metrics tab would print for the same
 * sets. Labelled "Sample week" wherever it shows. Server-only: the client
 * gets the seven computed days (numbers only) and both figures as props.
 */

/** Sessions by weekday (0 = Monday): exercise id and working sets, each
 * logged one or two reps short of failure. Wednesday and Sunday rest; Saturday is a short arms and shoulders session. */
const SESSIONS: Record<number, [string, number][]> = {
  0: [
    ["barbell-bench-press", 5],
    ["incline-bench-press", 3],
    ["barbell-row", 4],
    ["overhead-press", 4],
    ["lat-pulldown", 3],
    ["tricep-pushdown", 3],
    ["barbell-curl", 3],
  ],
  1: [
    ["barbell-back-squat", 4],
    ["romanian-deadlift", 3],
    ["leg-extension", 3],
    ["standing-calf-raise", 3],
    ["crunch", 3],
  ],
  3: [
    ["incline-dumbbell-press", 4],
    ["dumbbell-bench-press", 4],
    ["seated-cable-row", 3],
    ["pull-up", 3],
    ["seated-dumbbell-press", 4],
    ["lateral-raise", 3],
    ["overhead-tricep-extension", 3],
    ["close-grip-bench-press", 2],
  ],
  4: [
    ["hip-thrust", 3],
    ["leg-press", 3],
    ["lying-leg-curl", 3],
    ["cable-crunch", 4],
    ["seated-calf-raise", 2],
  ],
  5: [
    ["lateral-raise", 3],
    ["machine-shoulder-press", 4],
    ["hammer-curl", 3],
    ["skullcrusher", 3],
  ],
};

/** A fixed Monday, so the server renders the same week on every build. */
const MONDAY = Date.UTC(2026, 0, 5);
const DAY_MS = 86_400_000;
const SESSION_AT_H = 18;
/** Each day is graded at its evening, after any session. */
const EVENING_H = 21;

const index = new Map<string, ExerciseMuscles>(
  EXERCISE_CATALOG.map((e) => [
    e.id,
    {
      primary: e.primaryMuscles,
      secondary: e.secondaryMuscles,
      category: e.category,
    },
  ]),
);

const SETS: LoadedSet[] = Object.entries(SESSIONS).flatMap(([day, rows]) =>
  rows.flatMap(([exerciseId, n], row) =>
    Array.from({ length: n }, (_, k) => ({
      exerciseId,
      reps: 10,
      weightKg: 40,
      rir: k === n - 1 ? 1 : 2,
      isFailure: false,
      at:
        MONDAY +
        Number(day) * DAY_MS +
        SESSION_AT_H * 3_600_000 +
        (row * 6 + k) * 180_000,
    })),
  ),
);

export type HeroRegion = {
  status: BalanceStatus;
  /** The sets of the head that sets the region's colour. */
  sets: number;
  /** 0–100, the most fatigued head. */
  fatigue: number;
  /** Days since any head of the region was trained; null when never. */
  daysSince: number | null;
  heads: { head: MuscleHead; sets: number }[];
};

export type HeroDay = {
  /** A session was logged that day. */
  trained: boolean;
  regions: Record<string, HeroRegion>;
  heads: Record<MuscleHead, { sets: number; status: BalanceStatus }>;
};

/** The strongest balance signal wins a shared region, as `headFills` ranks it. */
const RANK: Record<BalanceStatus, number> = {
  untrained: 0,
  optimal: 1,
  low: 2,
  high: 3,
};

const gradeDay = (day: number): HeroDay => {
  const now = MONDAY + day * DAY_MS + EVENING_H * 3_600_000;
  const done = SETS.filter((s) => s.at <= now);
  const balance = muscleBalance(done, index);
  const fatigue = new Map(
    muscleFatigue(done, index, now).map((f) => [f.head, f.index]),
  );
  const strength = new Map(
    muscleStrength(done, index, now).map((s) => [s.head, s.daysSince]),
  );
  const heads = Object.fromEntries(
    balance.map((b) => [b.head, { sets: b.sets, status: b.status }]),
  ) as HeroDay["heads"];
  const regions: Record<string, HeroRegion> = {};
  for (const head of MUSCLE_HEADS) {
    const slug = HEAD_TO_REGION[head];
    const { sets, status } = heads[head];
    const since = strength.get(head) ?? null;
    const tired = Math.round((fatigue.get(head) ?? 0) * 100);
    const cur = regions[slug];
    if (!cur) {
      regions[slug] = {
        status,
        sets,
        fatigue: tired,
        daysSince: since,
        heads: [{ head, sets }],
      };
      continue;
    }
    cur.heads.push({ head, sets });
    if (RANK[status] > RANK[cur.status]) Object.assign(cur, { status, sets });
    cur.fatigue = Math.max(cur.fatigue, tired);
    if (since != null && (cur.daysSince == null || since < cur.daysSince))
      cur.daysSince = since;
  }
  return { trained: Boolean(SESSIONS[day]), regions, heads };
};

export type HeroWeek = {
  days: HeroDay[];
  /** The heads the sets card lists, head to toe. */
  bars: MuscleHead[];
};

export const HERO_BARS: MuscleHead[] = [
  "chest",
  "front_delts",
  "lats",
  "triceps",
  "abs",
  "quads",
  "calves",
];

export const heroWeek = (): HeroWeek => ({
  days: Array.from({ length: 7 }, (_, d) => gradeDay(d)),
  bars: HERO_BARS,
});

export type HeroFigureRegion = { slug: string; d: string[]; muscle: boolean };
export type HeroFigure = { viewBox: string; regions: HeroFigureRegion[] };
export type HeroSex = "male" | "female";

/**
 * One frame per figure that fits front and back side by side at the same
 * rendered size and spacing: the back's paths already sit to the right of the
 * front's, and the female drawing is taller (0–1428 against 96–1341), so its
 * frame is wider and taller in the same 1368:1290 shape. Both centre their two
 * sides at about 24 % and 76 % of the width, under the Front and Back labels.
 */
const VIEW_BOX: Record<HeroSex, string> = {
  male: "40 80 1368 1290",
  female: "-53 -26 1569 1480",
};

/**
 * Front and back of one of the app's two figures (the Metrics map draws the
 * profile's sex, `react-native-body-highlighter`'s male or female) in one
 * drawing. Head, hands and feet stay as the silhouette; every other region is
 * a muscle the map paints. Both figures name their regions with the same
 * slugs, so one `HeroWeek` paints either. The male hair is dropped, as before;
 * the female figure keeps hers, the only head its back view has.
 */
export const heroFigure = (sex: HeroSex): HeroFigure => ({
  viewBox: VIEW_BOX[sex],
  regions: [
    ...FIGURES[`${sex}_front`].regions,
    ...FIGURES[`${sex}_back`].regions,
  ]
    .filter((r) => sex === "female" || r.slug !== "hair")
    .map((r) => ({
      slug: r.slug,
      d: r.d,
      muscle: !HIDDEN_REGIONS.includes(r.slug),
    })),
});
