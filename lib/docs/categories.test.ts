import { describe, expect, it } from "vitest";

import { GUIDE_FLOOR } from "./categories";
import { getAllDocs } from "./index";

describe("GUIDE_FLOOR", () => {
  it.each(["en", "es"] as const)("is a floor %s's guides reach", (locale) => {
    expect(getAllDocs(locale).length).toBeGreaterThanOrEqual(GUIDE_FLOOR);
  });
});
