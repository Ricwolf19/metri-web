import type { TranslationKey } from "@/lib/i18n/en";
import type { BalanceStatus } from "@/lib/training/muscle-load";

/**
 * The hero map's paint, as the app's `muscle-colors.ts` mixes it (and
 * `lib/body/map.ts` mirrors it), in Tailwind's own tones: not trained a bare
 * zinc, below target amber, on target lime, past it red. Full class names, so
 * Tailwind sees them.
 */
export const STATUS_FILL: Record<BalanceStatus, string> = {
  untrained: "fill-zinc-700",
  low: "fill-amber-500",
  optimal: "fill-brand",
  high: "fill-red-500",
};

export const STATUS_BG: Record<BalanceStatus, string> = {
  untrained: "bg-zinc-700",
  low: "bg-amber-500",
  optimal: "bg-brand",
  high: "bg-red-500",
};

export const STATUS_TEXT: Record<BalanceStatus, string> = {
  untrained: "text-ink-300 border-ink-500/60",
  low: "text-amber-500 border-amber-500/50",
  optimal: "text-brand border-brand/50",
  high: "text-red-500 border-red-500/50",
};

export const STATUS_KEY: Record<BalanceStatus, TranslationKey> = {
  untrained: "body.legend.untrained",
  low: "body.legend.low",
  optimal: "body.legend.optimal",
  high: "body.legend.high",
};

/** The legend's order, as the app's Balance legend reads. */
export const STATUSES: readonly BalanceStatus[] = [
  "optimal",
  "low",
  "high",
  "untrained",
];

/** A drawn region's name: the muscle words the account map uses. */
export const REGION_KEY: Record<string, TranslationKey> = {
  chest: "muscle.chest",
  "upper-back": "muscle.upperBack",
  "lower-back": "muscle.lowerBack",
  trapezius: "muscle.traps",
  deltoids: "exercises.category.shoulders",
  biceps: "muscle.biceps",
  triceps: "muscle.triceps",
  forearm: "muscle.forearms",
  abs: "muscle.abs",
  obliques: "muscle.obliques",
  quadriceps: "muscle.quads",
  hamstring: "muscle.hamstrings",
  gluteal: "muscle.glutes",
  adductors: "muscle.adductors",
  calves: "muscle.calves",
};

/** The sets scale a meter draws: the 10–20 target sits at 40–80 %. */
export const METER_MAX = 25;
export const meterWidth = (sets: number) =>
  `${Math.min(100, (sets / METER_MAX) * 100)}%`;
