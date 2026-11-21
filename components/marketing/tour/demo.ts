/**
 * The one person every phone mock shows, on one day, so the five screens read
 * as the same app (Orca's lesson: one story thread across every screen). The
 * numbers follow the mobile app's own demo seed
 * (`src/features/dev/demo-seed.ts`): Metri Foundations three times a week at
 * 18:00, twelve weeks of a slow cut from 82 kg, weekly weigh-ins and tape.
 *
 * Numbers only. Every word a screen shows (program and split names, meals,
 * weekdays, units that translate) is a `tour.mock.*` key in `lib/i18n`. A
 * screen that needs a new number adds it here rather than inventing one
 * inline, so Home and Metrics can never disagree about the same week.
 *
 * Today is Wednesday 18 November 2026, 18:42: Side B of Phase 2 is today's
 * session. Monday was trained, Friday 6 November was the last missed planned
 * day, so the streak is twelve days (only planned days break one).
 */

/** How a day is marked on the week strip and the consistency calendar, as
 * `adherenceMark` draws it: trained a lime dot, other activity a grey dot,
 * rest a grey ring, missed a red cross; `null` = nothing logged. */
export type DemoDay = "trained" | "active" | "rest" | "missed" | null;

/** November 2026 up to today, one mark per date (index 0 = the 1st, a
 * Sunday): Monday, Wednesday and Friday are planned, the days between are
 * planned rest, Thursday the 12th was a run. The consistency calendar draws
 * this; the week strip shows its last two weeks. */
export const NOVEMBER: readonly DemoDay[] = [
  "rest", // Sun 1
  "trained", // Mon 2
  "rest",
  "trained", // Wed 4
  "rest",
  "missed", // Fri 6: the streak restarts after this
  "rest",
  "rest", // Sun 8
  "trained", // Mon 9
  "rest",
  "trained", // Wed 11
  "active", // Thu 12
  "trained", // Fri 13
  "rest",
  "rest", // Sun 15
  "trained", // Mon 16
  "rest",
  null, // Wed 18, today: marked when the session is finished
];

/** The week strip's two visible weeks, Monday first: 9–15 and 16–22. */
const WEEK_STRIP_START = 8;

const PROGRAM_WEEK = 6;
/** Phase 1 of Metri Foundations runs four weeks. */
const PHASE_1_WEEKS = 4;

export const DEMO = {
  /** Status-bar clock. */
  clock: "18:42",
  today: {
    year: 2026,
    /** 1-based, as people write it. */
    month: 11,
    date: 18,
    /** Monday-first index (0 = Monday), the app's week order. */
    weekday: 2,
  },

  /** Metri Foundations (names in `tour.mock.*`). */
  program: {
    phase: 2,
    week: PROGRAM_WEEK,
    /** The workout's top bar counts the phase's week (`log.weekNumber`),
     * not the program's: week 6 is Phase 2's week 2. */
    phaseWeek: PROGRAM_WEEK - PHASE_1_WEEKS,
    weeks: 12,
    /** The splits of Phase 2, in order; today's is the second (Side B). */
    splits: ["A", "B", "C"],
    todaySplit: 1,
    sessionTime: "18:00",
  },

  /** Home's energy card. `before` is the reading the sync replaces: the last
   * weigh-in took 0.4 kg off, which moves BMR by 4 and TDEE by 6 kcal. */
  energy: {
    bmr: 1780,
    tdee: 2700,
    before: { bmr: 1784, tdee: 2706 },
  },

  body: {
    startKg: 82,
    /** The cut's first ten weekly averages, oldest first, each within 0.1 kg
     * of the plan; the last two weeks are `weekAvgKg` and `vsLastWeekKg`. The
     * Metrics chart draws all twelve and its readout reads them out. */
    pastWeekAvgKg: [81.9, 81.7, 81.2, 81.0, 80.5, 80.3, 79.8, 79.6, 79.2, 78.8],
    weekAvgKg: 78.1,
    vsLastWeekKg: -0.4,
    waistDeltaCm: -0.3,
    waistCm: 88.4,
    hipsCm: 98,
    bodyFatPct: 17,
    bodyFatStartPct: 20,
  },

  /** The nutrition phase: a cut planned at −0.35 kg a week for 16 weeks. */
  phase: {
    kind: "cut",
    week: 12,
    weeks: 16,
    rateKgPerWeek: -0.35,
    kcal: 2300,
    proteinG: 170,
    carbsG: 230,
    fatG: 70,
  },

  /** Today's diary at 18:42: dinner not eaten yet. */
  food: {
    eatenKcal: 1640,
    leftKcal: 660,
    proteinG: 120,
    carbsG: 166,
    fatG: 55,
    meals: { breakfast: 540, lunch: 720, dinner: 0, snacks: 380 },
    /** The diary's rows in catalogue foods (USDA, the app's own names and
     * values; names in `tour.mock.nutrition.<id>`): oats and eggs for
     * breakfast, pasta and chicken for lunch, almonds and granola as snacks.
     * They add up to the totals above. */
    items: {
      oats: { grams: 80, kcal: 303, proteinG: 10.6, carbsG: 54.2, fatG: 5.2 },
      egg: { grams: 166, kcal: 237, proteinG: 20.9, carbsG: 1.2, fatG: 15.8 },
      pasta: { grams: 265, kcal: 418, proteinG: 15.3, carbsG: 81.8, fatG: 2.4 },
      chicken: { grams: 200, kcal: 302, proteinG: 61, carbsG: 0, fatG: 6.4 },
      almonds: { grams: 30, kcal: 174, proteinG: 6.4, carbsG: 6.5, fatG: 15 },
      granola: {
        grams: 42,
        kcal: 206,
        proteinG: 5.8,
        carbsG: 22.7,
        fatG: 10.3,
      },
    },
  },

  training: {
    streakDays: 12,
    weekVolumeKg: 18450,
  },

  /**
   * Today's session on the Train mock, from the app's own preset
   * (`programs/metri-foundations.ts`): Side B, which that week is eight
   * exercises and 29 sets, every one to failure. The two ab rows are done and
   * the bench press is up: 4 × 10 at 70 kg, three minutes' rest. Foundations
   * logs effort on the app's simple scale ("@ Hard"), and its sets read the
   * target as "@ Failure" (words in `tour.mock.train.*`).
   */
  workout: {
    exercises: 8,
    /** The bench press's place in the session, 1-based. */
    current: 3,
    sets: 29,
    /** Sets logged before the loop starts: the two ab rows, 4 + 4. */
    setsBefore: 8,
    plan: { sets: 4, reps: 10 },
    kg: 70,
    restSec: 180,
    /** The elapsed clock when set 1 is logged, in seconds (41:53). */
    loggedAt: 41 * 60 + 53,
    /** Monday's bench press (Side A, 4 × 8): the card's "last training"
     * chips. */
    lastTraining: [
      { kg: 72.5, reps: 8, failure: false },
      { kg: 72.5, reps: 8, failure: false },
      { kg: 72.5, reps: 8, failure: false },
      { kg: 72.5, reps: 7, failure: true },
    ],
  },

  /** Health Connect, read-only on the phone. */
  activity: {
    steps: 8412,
    activeKcal: 430,
    sleep: "7:20",
  },

  /** Date of the Monday that opens the week strip. */
  stripMonday: WEEK_STRIP_START + 1,
  /** Fourteen marks, Monday 9 to Sunday 22; the days after today are empty. */
  strip: [
    ...NOVEMBER.slice(WEEK_STRIP_START),
    ...Array<DemoDay>(4).fill(null),
  ] as readonly DemoDay[],
} as const;
