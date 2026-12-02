import { describe, expect, it } from "vitest";

import {
  haystackMatches,
  searchHaystack,
  searchQuery,
  textMatches,
} from "@/lib/search";

describe("search", () => {
  it("ignores case and accents on both sides", () => {
    expect(textMatches("PROTEINA", "Proteína diaria")).toBe(true);
    expect(textMatches("déficit", "Calorie deficit")).toBe(true);
    expect(textMatches("imc", undefined, "IMC", null)).toBe(true);
  });

  it("matches everything on an empty or blank query", () => {
    expect(textMatches("", "anything")).toBe(true);
    expect(textMatches("   ", "anything")).toBe(true);
    expect(haystackMatches(searchHaystack("anything"), searchQuery(" "))).toBe(
      true,
    );
  });

  it("matches a prebuilt haystack the same way as the fields", () => {
    const haystack = searchHaystack("Calculadora de proteína", "protein");
    for (const query of ["protei", "PROTEÍNA", "de prot", "nope"]) {
      expect(haystackMatches(haystack, searchQuery(query))).toBe(
        textMatches(query, "Calculadora de proteína", "protein"),
      );
    }
  });
});
