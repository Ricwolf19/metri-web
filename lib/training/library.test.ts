import { describe, expect, it } from "vitest";

import { EXERCISE_CATALOG } from "./catalog";
import {
  exerciseCategoryPath,
  exerciseFiltersFromParams,
  exerciseFiltersQuery,
  NO_EXERCISE_FILTERS,
} from "./library";

const kits = EXERCISE_CATALOG.map((e) => e.equipment);
const read = (qs: string) =>
  exerciseFiltersFromParams(new URLSearchParams(qs), kits);

describe("the exercise index's filters in the URL", () => {
  it("round-trips through the query string", () => {
    const f = {
      q: "press",
      category: "chest",
      muscle: "upper_chest",
      equipment: "dumbbell",
      sort: "rest-asc",
    } as const;
    expect(read(exerciseFiltersQuery(f).slice(1))).toEqual(f);
  });

  it("writes nothing for none, and reads what it doesn't know as any", () => {
    expect(exerciseFiltersQuery(NO_EXERCISE_FILTERS)).toBe("");
    expect(read("category=cardio&muscle=neck&equipment=sled&sort=x")).toEqual(
      NO_EXERCISE_FILTERS,
    );
  });

  it("links a body part as a filter", () => {
    expect(exerciseCategoryPath("legs", "en")).toBe("/exercises?category=legs");
    expect(exerciseCategoryPath("legs", "es")).toBe(
      "/es/ejercicios?category=legs",
    );
  });
});
