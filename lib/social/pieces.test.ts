import { describe, expect, it } from "vitest";

import { getAllDocs } from "@/lib/docs";
import { CALC_IDS } from "@/lib/i18n/routes";
import { EXERCISE_CATALOG } from "@/lib/training/catalog";

import { LEAD_GUIDE, readSocialPieces } from "./pieces";

const pieces = readSocialPieces();

describe("the composer's pieces", () => {
  it("leads with the landing's guide, in both languages", () => {
    expect(pieces[0]?.id).toBe(LEAD_GUIDE);
    expect(pieces[0]?.es).not.toBeNull();
  });

  it("offers every guide, calculator and exercise once", () => {
    const count = (kind: string) =>
      pieces.filter((p) => p.kind === kind).length;
    expect(count("guide")).toBe(getAllDocs("en").length);
    expect(count("calc")).toBe(CALC_IDS.length);
    expect(count("exercise")).toBe(EXERCISE_CATALOG.length);
    const keys = pieces.map((p) => `${p.kind}:${p.id}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("gives each a title and an absolute link in each language it has", () => {
    for (const p of pieces)
      for (const copy of [p.en, p.es]) {
        if (!copy) continue;
        expect(copy.title, p.id).not.toBe("");
        expect(new URL(copy.url).protocol, p.id).toMatch(/^https?:$/);
      }
  });
});
