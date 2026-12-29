/**
 * The one person every phone mock shows, on one day, so the five screens read
 * as the same app (Orca's lesson: one story thread across every screen). The
 * numbers follow the mobile app's own demo seed
 * (`src/features/dev/demo-seed.ts`): Metri Foundations three times a week at
 * 18:00, twelve weeks of a slow cut from 82 kg, weigh-ins and tape.
 *
 * Numbers only. Every word a screen shows (program and split names, meals,
 * weekdays, units that translate) is a `tour.mock.*` key in `lib/i18n`. A
 * screen that needs a new number adds it here rather than inventing one
 * inline, so Home and Nutrition can never disagree about the same day.
 *
 * Today is Wednesday 18 November 2026, 18:42: Side B of Phase 2 is today's
 * training. Home offers to start it, Train shows it under way, and Metrics
 * reads the day once it is finished (no session runs on a tab, or that tab
 * would carry the app's session bar). Dinner is still to come.
 * Monday was trained, Friday 6 November was the last missed planned day.
 */

/** How a day is marked on the week strip, as `adherenceMark` draws it:
 * trained a lime dot, other activity a grey dot, rest a grey ring, missed a
 * red cross; `null` = nothing logged. */
export type DemoDay = "trained" | "active" | "rest" | "missed" | null;

/** November 2026 up to today, one mark per date (index 0 = the 1st, a
 * Sunday): Monday, Wednesday and Friday are planned, the days between are
 * planned rest, Thursday the 12th was a run. The week strip shows its last
 * two weeks. */
const NOVEMBER: readonly DemoDay[] = [
  "rest", // Sun 1
  "trained", // Mon 2
  "rest",
  "trained", // Wed 4
  "rest",
  "missed", // Fri 6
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
  "trained", // Wed 18, today: Side B, finished (Metrics reads the day after it)
];

/** The week strip's two visible weeks, Monday first: 9–15 and 16–22. */
const WEEK_STRIP_START = 8;

const PROGRAM_WEEK = 6;
/** Phase 1 of Metri Foundations runs four weeks. */
const PHASE_1_WEEKS = 4;

/** A body-map region's place against the weekly set target, as the app's
 * `muscleBalance` grades it (codes, not words: the legend names them). */
export type DemoBalance = "untrained" | "low" | "optimal" | "high";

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
    weeks: 12,
    /** The workout's top bar counts the phase's week (`log.weekNumber`),
     * not the program's: week 6 is Phase 2's week 2. */
    phaseWeek: PROGRAM_WEEK - PHASE_1_WEEKS,
  },

  /** Phase & targets' energy card: what the phase's targets start from. */
  energy: { bmr: 1780, tdee: 2700 },

  body: {
    startKg: 82,
    /** The cut's first ten weekly averages, oldest first, each within 0.1 kg
     * of the plan; the last two weeks are `weekAvgKg` and `vsLastWeekKg`. The
     * Metrics chart draws all twelve. */
    pastWeekAvgKg: [81.9, 81.7, 81.2, 81.0, 80.5, 80.3, 79.8, 79.6, 79.2, 78.8],
    weekAvgKg: 78.1,
    vsLastWeekKg: -0.4,
    waistDeltaCm: -0.3,
  },

  /** The nutrition phase: a cut planned at −0.35 kg a week for 12 weeks, the
   * longest block the app plans (`CUT_BLOCK_WEEKS`), in its last week. */
  phase: {
    week: 12,
    weeks: 12,
    rateKgPerWeek: -0.35,
    kcal: 2300,
    proteinG: 170,
    carbsG: 230,
    fatG: 70,
  },

  /** Today's diary at 18:42: dinner not eaten yet, nothing under Other. */
  food: {
    /** The diary's rows in catalogue foods (USDA, the app's own names and
     * per-100 g values; names in `tour.mock.nutrition.<id>`): oats and eggs
     * for breakfast, pasta and chicken for lunch, almonds and granola as
     * snacks: 1640 kcal, P 120 · C 166 · F 55, fiber 20. */
    items: {
      oats: {
        grams: 80,
        kcal: 303,
        proteinG: 10.6,
        carbsG: 54.2,
        fatG: 5.2,
        fiberG: 8.1,
      },
      egg: {
        grams: 166,
        kcal: 237,
        proteinG: 20.9,
        carbsG: 1.2,
        fatG: 15.8,
        fiberG: 0,
      },
      pasta: {
        grams: 265,
        kcal: 418,
        proteinG: 15.3,
        carbsG: 81.8,
        fatG: 2.4,
        fiberG: 4.8,
      },
      chicken: {
        grams: 200,
        kcal: 302,
        proteinG: 61,
        carbsG: 0,
        fatG: 6.4,
        fiberG: 0,
      },
      almonds: {
        grams: 30,
        kcal: 174,
        proteinG: 6.4,
        carbsG: 6.5,
        fatG: 15,
        fiberG: 3.8,
      },
      granola: {
        grams: 42,
        kcal: 206,
        proteinG: 5.8,
        carbsG: 22.7,
        fatG: 10.3,
        fiberG: 3.7,
      },
    },
    /** Water drunk by 18:42, and the glass the card adds in one tap. The
     * target is the app's estimate from the week's average weight and a
     * moderate activity level (`hydration`). */
    waterMl: 1500,
    glassMl: 250,
    /** Days in a row with food logged, today included (`foodStreak`):
     * every day of this week so far, Monday to today. */
    streakDays: 23,
    /** Yesterday's dinner, offered on today's still empty one ("Same as
     * yesterday"): how many foods and their calories. */
    yesterdayDinner: { foods: 2, kcal: 612 },
    /** The persona's own food, made from a package's label (My foods,
     * Foods): the amount it is logged at and its calories. */
    ownBar: { grams: 60, kcal: 228 },
  },

  /** This week's report, Monday 16 to Sunday 22: two full days before
   * today, as each meal's calories (breakfast, lunch, dinner, snacks). */
  reportWeek: [
    [540, 720, 640, 380],
    [540, 700, 590, 380],
  ],

  training: {
    /** Metrics' trends: lifts and sessions in the last 30 days. */
    activeExercises: 19,
    sessions30d: 11,
    /** Most improved over 90 days, as `mostImproved` ranks them (names in
     * `tour.mock.metrics.lift<n>`). */
    improved: [
      { deltaKg: 5.5, pct: 6, sessions: 12 },
      { deltaKg: 5, pct: 5, sessions: 12 },
      { deltaKg: 3.5, pct: 4, sessions: 11 },
    ],
  },

  /**
   * The body map, front, as the app's `muscleBalance` and `muscleFatigue` read
   * the persona's last 30 days (Phase 1's full-body days, then Phase 2's sides,
   * today's Side B finished, each set logged "Hard"), with the catalog's
   * synergists (app `2a25849d`): Balance per week over the month, the drawn
   * region taking its busiest head, Foundations' presses running the front
   * delts and triceps past the target; Fatigue (0–1) just after today's
   * session, its chest, shoulders, triceps and abs the freshest. Nothing in
   * Foundations trains the obliques; its overhead presses reach the traps.
   */
  map: {
    balance: {
      chest: "optimal",
      deltoids: "high",
      triceps: "high",
      biceps: "optimal",
      forearm: "low",
      abs: "optimal",
      obliques: "untrained",
      quadriceps: "optimal",
      adductors: "low",
      calves: "low",
      trapezius: "low",
    },
    fatigue: {
      chest: 1,
      deltoids: 1,
      triceps: 1,
      biceps: 0.33,
      forearm: 0.32,
      abs: 1,
      obliques: 0,
      quadriceps: 0.83,
      adductors: 0.59,
      calves: 0.36,
      trapezius: 0.7,
    },
  },

  /** Working sets per muscle since Monday, against the 10–20 a week target,
   * in the app's head-to-toe order: Monday's Side A and today's Side B (Phase
   * 2, week 2), each set counted by its share (`headShares`: a primary mover
   * a set, a synergist half, with the catalog's synergists since app
   * `2a25849d`). */
  weekSets: {
    chest: 12.5,
    upper_chest: 9.5,
    lats: 4,
    mid_back: 2,
    lower_back: 5,
    traps: 5.5,
    front_delts: 18.5,
    side_delts: 5.5,
    rear_delts: 0,
    biceps: 2,
    triceps: 14.5,
    forearms: 2,
    abs: 13,
    obliques: 0,
    quads: 4,
    hamstrings: 3.5,
    glutes: 5.5,
    adductors: 3.5,
    calves: 4,
  },

  /**
   * Where the weigh-in and the check-in stand (app `dueStatus`), as days of
   * November: the weigh-in reminder asks Monday, Wednesday and Friday (its
   * default) and this morning's is in, so it is up to date until Friday; the
   * check-in is every Monday (the app's default), and the last was Monday the
   * 9th, so this Monday's went by without one: overdue since the 16th, in
   * amber (never red). Home raises its banner; Metrics' body section opens on
   * both rows.
   */
  due: {
    weighIn: { last: 18, next: 20 },
    checkIn: { last: 9, since: 16 },
  },

  /**
   * Today's session on the Train mock, from the app's own preset
   * (`programs/metri-foundations.ts`): Side B, which that week is eight
   * exercises and 29 sets, every one to failure. The two ab rows are done and
   * the bench press is up: 4 × 10, three minutes' rest. Set 1 opens at 65 kg
   * (a 20 kg bar, 20 + 2.5 kg a side); the lifter slides another 2.5 kg
   * plate on each side for 70 kg, and every set goes 70 × 10. Foundations
   * logs effort on the app's simple scale ("Hard").
   */
  workout: {
    exercises: 8,
    /** The bench press's place in the session, 1-based. */
    current: 3,
    sets: 29,
    /** Sets logged before the loop starts: the two ab rows, 4 + 4. */
    setsBefore: 8,
    plan: { sets: 4, reps: 10 },
    barKg: 20,
    /** One side's plates as the set opens, and the one the lifter adds. */
    sidePlates: [20, 2.5],
    addedPlate: 2.5,
    /** The kg rack the load sheet offers, heaviest first (`PLATE_SETS`). */
    rack: [25, 20, 15, 10, 5, 2.5, 1.25, 0.5],
    /** The docked bar's presets: weight (per side on a bar) and reps. */
    weightStep: 5,
    repsStep: 1,
    restSec: 180,
    /** What one − or + moves the rest by (the app's 30 s until changed). */
    restStep: 30,
    /** The elapsed clock when set 1 is logged, in seconds (41:53: the
     * session began at 18:00, so this is the status bar's 18:42). */
    loggedAt: 41 * 60 + 53,
    /** From one logged set to the next: the rest, then the set. */
    setGapSec: 3 * 60 + 34,
    /** The rest still to run on set 3's when the time-lapse lands. */
    restLeftAfterSet3: 41,
    /** The finish card's change in the estimate against "Last training", in
     * % (app `exerciseDone` on these sets: 70 × 10 against 72.5 × 8 at the
     * same effort; its volume and reps are summed from the sets here). No
     * record line: the lift's best estimate is an earlier session's. */
    e1rmGainPct: 1.5,
    /** Monday's bench press (Side A, 4 × 8): the page's "last training"
     * chips. */
    lastTraining: [
      { kg: 72.5, reps: 8, failure: false },
      { kg: 72.5, reps: 8, failure: false },
      { kg: 72.5, reps: 8, failure: false },
      { kg: 72.5, reps: 7, failure: true },
    ],
  },

  /** Health Connect, read live on the phone and never kept. */
  activity: {
    steps: 8412,
    activeKcal: 430,
    sleepMin: 7 * 60 + 20,
    average: { steps: 7912, activeKcal: 410, sleepMin: 7 * 60 + 5 },
  },

  /** Date of the Monday that opens the week strip. */
  stripMonday: WEEK_STRIP_START + 1,
  /** Fourteen marks, Monday 9 to Sunday 22; the days after today are empty. */
  strip: [
    ...NOVEMBER.slice(WEEK_STRIP_START),
    ...Array<DemoDay>(4).fill(null),
  ] as readonly DemoDay[],
} as const;
