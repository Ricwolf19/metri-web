import { describe, expect, it } from "vitest";

import { NOTES_1_26_0 } from "./fixtures";
import { releaseHighlights } from "./highlights";

// The release email shows a release's highlights, never the 90-line
// changelog release-please writes.

describe("releaseHighlights", () => {
  it("cuts 1.26.0's 90 bullets to five features and a fix", () => {
    const { items, total } = releaseHighlights(NOTES_1_26_0);
    expect(total).toBe(90);
    expect(items).toEqual([
      {
        group: "feature",
        scope: "Calculators",
        text: "Add metrifitness.com's lb ↔ kg converter",
      },
      {
        group: "feature",
        scope: "Calculators",
        text: "Follow the lifter's units",
      },
      {
        group: "feature",
        scope: "Calculators",
        text: "Give every number field the web's slider",
      },
      {
        group: "feature",
        scope: "Calculators",
        text: "Match metrifitness.com's fields, hints and notes",
      },
      {
        group: "feature",
        scope: "Calendar",
        text: "Mirror training days as all-day events",
      },
      {
        group: "fix",
        scope: "Calculators",
        text: "Name the dots body weight",
      },
    ]);
  });

  it("drops links, code ticks, commit refs and issue closes", () => {
    const { items } = releaseHighlights(
      [
        "### Features",
        "",
        "* **training:** plate math in the [set input](https://x.dev/a) with `lbToKg` ([abc1234](https://github.com/o/r/commit/abc1234)), closes [#12](https://github.com/o/r/issues/12)",
        "* a **bold** subject with no scope ([abcdef0](https://github.com/o/r/commit/abcdef0))",
      ].join("\n"),
    );
    expect(items).toEqual([
      {
        group: "feature",
        scope: "Training",
        text: "Plate math in the set input with lbToKg",
      },
      { group: "feature", scope: null, text: "A bold subject with no scope" },
    ]);
  });

  it("fills the room with fixes, then more features, and keeps features first", () => {
    const notes = (features: number, fixes: number) =>
      [
        "### Bug Fixes",
        ...Array.from({ length: fixes }, (_, i) => `* fix ${i + 1}`),
        "### Features",
        ...Array.from({ length: features }, (_, i) => `* feature ${i + 1}`),
      ].join("\n");

    const texts = (md: string) =>
      releaseHighlights(md).items.map((item) => item.text);
    expect(texts(notes(2, 9))).toEqual([
      "Feature 1",
      "Feature 2",
      "Fix 1",
      "Fix 2",
      "Fix 3",
      "Fix 4",
    ]);
    expect(texts(notes(9, 0))).toEqual([
      "Feature 1",
      "Feature 2",
      "Feature 3",
      "Feature 4",
      "Feature 5",
      "Feature 6",
    ]);
    expect(texts(notes(0, 2))).toEqual(["Fix 1", "Fix 2"]);
  });

  it("shows a subject two commits share once, but counts both", () => {
    const { items, total } = releaseHighlights(
      "### Bug Fixes\n\n* **docs:** regenerate the guides\n* **docs:** regenerate the guides\n* **ui:** close the seam",
    );
    expect(items.map((item) => item.text)).toEqual([
      "Regenerate the guides",
      "Close the seam",
    ]);
    expect(total).toBe(3);
  });

  it("counts other sections and nested details apart, showing none of them", () => {
    const { items, total } = releaseHighlights(
      [
        "## [1.2.0](https://x) (2026-01-01)",
        "### ⚠ BREAKING CHANGES",
        "* drop the old export",
        "  * details under it",
        "### Performance Improvements",
        "* faster charts",
      ].join("\n"),
    );
    expect(items).toEqual([]);
    expect(total).toBe(2);
  });
});
