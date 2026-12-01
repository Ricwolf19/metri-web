import { describe, expect, it } from "vitest";

import { HEATMAP_MAPS } from "@/lib/analytics/heatmaps";

import { ADMIN_EXPLAINERS, EXPLAINER_IDS } from ".";

const SUMMARY_MAX = 140;
const SECTION_MAX_SENTENCES = 3;
const SECTIONS = ["what", "how", "why", "read", "example"] as const;

/** Sentence ends: terminal punctuation, an optional closing quote or
 * bracket, then whitespace before the next word. */
const sentences = (text: string) =>
  text.trim().split(/(?<=[.!?]["')”’]?)\s+(?=\S)/).length;

describe("admin explainers", () => {
  it.each(EXPLAINER_IDS)(
    "%s has a one-sentence summary and five short sections",
    (id) => {
      const { summary, detail } = ADMIN_EXPLAINERS[id];
      expect(summary.trim()).not.toBe("");
      expect(summary.length).toBeLessThanOrEqual(SUMMARY_MAX);
      expect(sentences(summary)).toBe(1);
      expect(summary).toMatch(/\.$/);
      expect(Object.keys(detail).sort()).toEqual([...SECTIONS].sort());
      for (const section of SECTIONS) {
        const text = detail[section];
        expect(text.trim(), `${id}.${section}`).not.toBe("");
        expect(text, `${id}.${section}`).toMatch(/[.!?]$/);
        expect(
          sentences(text),
          `${id}.${section} has too many sentences`,
        ).toBeLessThanOrEqual(SECTION_MAX_SENTENCES);
      }
    },
  );

  it("explains every heatmap map kind", () => {
    for (const map of HEATMAP_MAPS)
      expect(EXPLAINER_IDS).toContain(`heatmaps.map.${map.id}`);
  });

  it("prefixes every id with its page", () => {
    for (const id of EXPLAINER_IDS)
      expect(id).toMatch(
        /^(overview|behavior|heatmaps|traffic|search|errors)\.[a-zA-Z0-9.]+$/,
      );
  });
});
