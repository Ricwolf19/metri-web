/**
 * The types the copied program files take from the app's schema (app
 * `src/db/schema.ts`), as `scripts/sync-programs.ts` points them here.
 */

/** One block of sets sharing a scheme: a week can prescribe several (a top
 * set, then its back-offs). */
export type SetGroup = {
  sets: number;
  reps: number;
  repsMax?: number;
  rirMin?: number;
  rirMax?: number;
  toFailure?: boolean;
  rpe?: number;
  percent1Rm?: number;
};

/** How the app asks for effort: reps in reserve, plain words, or not at all. */
export type EffortMode = "rir" | "simple" | "free";

/** One line of a warm-up: what to do, and roughly how much of it. */
export type WarmupStep = { name: string; detail?: string };
