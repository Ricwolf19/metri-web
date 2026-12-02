import { describe, expect, it } from "vitest";

import { SYNC_PAUSED, SYNC_RESUMED_ON, tombstonePurgeHeld } from "./paused";

/**
 * The tombstone purge stays off while sync is paused and for 90 days after it
 * resumes (`docs/sync.md`, "Before sync resumes"): the day it resumed is code, not
 * a note someone has to remember.
 */

const DAY_MS = 86_400_000;
const at = (day: string, plusDays = 0) =>
  new Date(Date.parse(day) + plusDays * DAY_MS);

describe("the switch", () => {
  it("records the day sync resumed whenever it is off", () => {
    expect(
      SYNC_PAUSED || /^\d{4}-\d{2}-\d{2}$/.test(SYNC_RESUMED_ON ?? ""),
    ).toBe(true);
  });
});

describe("tombstonePurgeHeld", () => {
  it("holds the purge while sync is paused", () => {
    expect(tombstonePurgeHeld(at("2027-06-01"), true, null)).toBe(true);
    expect(tombstonePurgeHeld(at("2027-06-01"), true, "2027-01-01")).toBe(true);
  });

  it("holds it for 90 days after sync resumes", () => {
    expect(tombstonePurgeHeld(at("2027-03-01"), false, "2027-03-01")).toBe(
      true,
    );
    expect(
      tombstonePurgeHeld(at("2027-03-01", 89.9), false, "2027-03-01"),
    ).toBe(true);
    expect(tombstonePurgeHeld(at("2027-03-01", 90), false, "2027-03-01")).toBe(
      false,
    );
  });

  it("holds it when the switch flipped without a readable resume day", () => {
    expect(tombstonePurgeHeld(at("2030-01-01"), false, null)).toBe(true);
    expect(tombstonePurgeHeld(at("2030-01-01"), false, "soon")).toBe(true);
  });
});
