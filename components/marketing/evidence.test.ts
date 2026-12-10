import { describe, expect, it } from "vitest";

import { getDoc, getToc } from "@/lib/docs";
import type { Locale } from "@/lib/i18n/config";
import { en } from "@/lib/i18n/en";

import {
  WHY_TRAIN_SLUG,
  HABIT_IDS,
  HABIT_QUESTIONS,
  HABIT_SECTIONS,
  type HabitAnswers,
  habitFindings,
  habitsComplete,
  MYTHS,
} from "./evidence";

const LOCALES: Locale[] = ["en", "es"];

const headingIds = (locale: Locale, slug: string) => {
  const doc = getDoc(locale, slug);
  if (!doc) throw new Error(`no ${locale} guide ${slug}`);
  return getToc(doc.content).map((h) => h.id);
};

describe("evidence links", () => {
  it.each(LOCALES)("every myth names a %s heading", (locale) => {
    for (const { id, anchor } of MYTHS) {
      expect(headingIds(locale, anchor.slug), id).toContain(anchor.id[locale]);
    }
  });

  it.each(LOCALES)("every habit section is a %s heading", (locale) => {
    const ids = headingIds(locale, WHY_TRAIN_SLUG);
    for (const section of Object.values(HABIT_SECTIONS)) {
      expect(ids).toContain(section[locale]);
    }
  });
});

// A chip's label key is built from its question and choice (`HabitCheck`),
// a pair no template type narrows; `es` mirrors `en` by type.
describe("habit check copy", () => {
  it("every choice has its label", () => {
    for (const id of HABIT_IDS) {
      for (const choice of HABIT_QUESTIONS[id]) {
        expect(en, `${id}.${choice}`).toHaveProperty([
          `habits.q.${id}.${choice}`,
        ]);
      }
    }
  });
});

describe("habitFindings", () => {
  const good: Required<HabitAnswers> = {
    sleep: "seven_plus",
    sitting: "under8",
    alcohol: "none",
    tobacco: "no",
    strength: "two_plus",
  };

  it("finds nothing when every answer meets the guide", () => {
    expect(habitFindings(good)).toEqual([]);
    expect(habitsComplete(good)).toBe(true);
  });

  it("finds nothing in what isn't answered yet", () => {
    expect(habitFindings({})).toEqual([]);
    expect(habitsComplete({ ...good, tobacco: undefined })).toBe(false);
  });

  it.each([
    [{ sleep: "under6" }, ["sleep"]],
    [{ sleep: "six_seven" }, ["sleep"]],
    [{ sitting: "over8" }, ["sitting"]],
    [{ alcohol: "monthly" }, ["alcohol"]],
    [{ alcohol: "weekly" }, ["alcohol"]],
    [{ tobacco: "sometimes" }, ["tobacco"]],
    [{ tobacco: "daily" }, ["tobacco"]],
    [{ strength: "zero" }, ["start"]],
    [{ strength: "one" }, ["enough"]],
  ] as const)("%j → %j", (change, expected) => {
    expect(habitFindings({ ...good, ...change })).toEqual(expected);
  });

  it("lists findings in the order asked", () => {
    expect(
      habitFindings({
        sleep: "under6",
        sitting: "over8",
        alcohol: "weekly",
        tobacco: "daily",
        strength: "zero",
      }),
    ).toEqual(["sleep", "sitting", "alcohol", "tobacco", "start"]);
  });
});
