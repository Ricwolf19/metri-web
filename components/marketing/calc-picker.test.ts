import { describe, expect, it } from "vitest";

import { pickerKeyIndex, pickerTabId } from "@/components/marketing/CalcPicker";

describe("pickerKeyIndex", () => {
  it("wraps the arrows around the ends", () => {
    expect(pickerKeyIndex("ArrowRight", 0, 5)).toBe(1);
    expect(pickerKeyIndex("ArrowRight", 4, 5)).toBe(0);
    expect(pickerKeyIndex("ArrowLeft", 0, 5)).toBe(4);
    expect(pickerKeyIndex("ArrowLeft", 3, 5)).toBe(2);
  });

  it("jumps to the ends with Home and End", () => {
    expect(pickerKeyIndex("Home", 3, 5)).toBe(0);
    expect(pickerKeyIndex("End", 1, 5)).toBe(4);
  });

  it("ignores every other key", () => {
    expect(pickerKeyIndex("ArrowDown", 1, 5)).toBeNull();
    expect(pickerKeyIndex("Enter", 1, 5)).toBeNull();
    expect(pickerKeyIndex("a", 1, 5)).toBeNull();
  });
});

describe("pickerTabId", () => {
  it("names one tab per value under the base", () => {
    expect(pickerTabId(":r1:", "tdee")).toBe(":r1:-tab-tdee");
  });
});
