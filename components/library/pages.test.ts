import { describe, expect, it } from "vitest";

import { pageSlots } from "./pages";

describe("pageSlots", () => {
  it("lists every page of a short run", () => {
    expect(pageSlots(1, 1)).toEqual([1]);
    expect(pageSlots(2, 4)).toEqual([1, 2, 3, 4]);
  });

  it("keeps the ends and the pages around the current one", () => {
    expect(pageSlots(1, 47)).toEqual([1, 2, "gap", 47]);
    expect(pageSlots(20, 47)).toEqual([1, "gap", 19, 20, 21, "gap", 47]);
    expect(pageSlots(47, 47)).toEqual([1, "gap", 46, 47]);
  });

  it("shows a single left-out page instead of a gap", () => {
    expect(pageSlots(4, 10)).toEqual([1, 2, 3, 4, 5, "gap", 10]);
  });
});
