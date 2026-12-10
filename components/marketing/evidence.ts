import type { Locale } from "@/lib/i18n/config";

/**
 * The landing's evidence beat (`EvidenceSection`): the myths it answers and
 * the five-question habit check. Every line links the guide section that
 * backs it; a section's id is its heading's rehype-slug id, which differs by
 * locale, so each link names both (held by `evidence.test.ts`). The copy is
 * `evidence.myth.<id>.*` and `habits.*`.
 */

type Anchor = { slug: string; id: Record<Locale, string> };

/** The guide the landing leads with (the hero, the web beat, the close):
 * why training is worth it at all. Held to both locales by the habit
 * check's test. */
export const WHY_TRAIN_SLUG = "why-training-matters";

const anchor = (slug: string, en: string, es: string): Anchor => ({
  slug,
  id: { en, es },
});

export const MYTHS = [
  {
    id: "fasted",
    anchor: anchor(
      "fat-loss-myths",
      "fasted-cardio-does-not-burn-more-body-fat",
      "el-cardio-en-ayunas-no-quema-más-grasa-corporal",
    ),
  },
  {
    id: "nightCarbs",
    anchor: anchor(
      "insulin-sensitivity",
      "myths-worth-dropping",
      "mitos-que-conviene-soltar",
    ),
  },
  {
    id: "oneNutrient",
    anchor: anchor(
      "fat-loss-myths",
      "no-single-nutrient-causes-obesity",
      "ningún-nutriente-por-sí-solo-causa-obesidad",
    ),
  },
  {
    id: "starvation",
    anchor: anchor("adaptive-thermogenesis", "what-it-is-not", "lo-que-no-es"),
  },
  {
    id: "bodyType",
    anchor: anchor(
      "fat-loss-myths",
      "somatotypes-are-not-a-plan",
      "los-somatotipos-no-son-un-plan",
    ),
  },
  {
    id: "heavyBones",
    anchor: anchor(
      WHY_TRAIN_SLUG,
      "muscle-and-bone-that-last",
      "músculo-y-hueso-que-duran",
    ),
  },
] as const satisfies readonly { id: string; anchor: Anchor }[];

export type MythId = (typeof MYTHS)[number]["id"];

/** The habit check's questions and their choices, in the order asked. */
export const HABIT_QUESTIONS = {
  sleep: ["under6", "six_seven", "seven_plus"],
  sitting: ["under8", "over8"],
  alcohol: ["none", "monthly", "weekly"],
  tobacco: ["no", "sometimes", "daily"],
  strength: ["zero", "one", "two_plus"],
} as const;

export type HabitId = keyof typeof HABIT_QUESTIONS;
export const HABIT_IDS = Object.keys(HABIT_QUESTIONS) as HabitId[];
export type HabitAnswers = {
  [K in HabitId]?: (typeof HABIT_QUESTIONS)[K][number];
};

/** The sections of the why-training guide a finding points to. */
export const HABIT_SECTIONS = {
  sleep: { en: "short-sleep", es: "dormir-poco" },
  sitting: { en: "sitting-all-day", es: "pasar-el-día-sentado" },
  alcohol: { en: "alcohol", es: "alcohol" },
  tobacco: { en: "tobacco-and-vapes", es: "tabaco-y-vapeadores" },
  enough: { en: "how-much-is-enough", es: "cuánto-es-suficiente" },
  start: { en: "starting-from-zero", es: "empezar-desde-cero" },
} as const satisfies Record<string, Record<Locale, string>>;

export type HabitSection = keyof typeof HABIT_SECTIONS;

/**
 * The parts of the why-training guide worth a read, from the answers given
 * so far, in the order asked. The lines are the guide's own: adults need 7
 * hours of sleep or more; 8 or more hours of sitting a day is the risk it
 * describes; it finds no safe level of alcohol or tobacco; and the WHO asks
 * for strength work on 2 or more days (none at all reads its "starting from
 * zero" section instead). An unanswered question adds nothing.
 */
export const habitFindings = (answers: HabitAnswers): HabitSection[] => {
  const found: HabitSection[] = [];
  if (answers.sleep && answers.sleep !== "seven_plus") found.push("sleep");
  if (answers.sitting === "over8") found.push("sitting");
  if (answers.alcohol && answers.alcohol !== "none") found.push("alcohol");
  if (answers.tobacco && answers.tobacco !== "no") found.push("tobacco");
  if (answers.strength === "zero") found.push("start");
  if (answers.strength === "one") found.push("enough");
  return found;
};

/** Every question has an answer. */
export const habitsComplete = (answers: HabitAnswers): boolean =>
  HABIT_IDS.every((id) => answers[id] !== undefined);
