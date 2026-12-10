import { describe, expect, it } from "vitest";

import { getDestination } from "./destinations";
import {
  buildDraftPrompt,
  DRAFT_FORMATS,
  DRAFT_MODEL,
  guideProse,
  isDraftFormat,
  readDraft,
} from "./draft";

const input = {
  guide: {
    title: "Why training matters",
    description: "What training protects you from.",
    body: "Regular movement lowers the risk of heart disease.",
  },
  sources: ["Bull FC, et al. WHO 2020 guidelines. BJSM. 2020."],
  destination: getDestination("instagram"),
  locale: "es" as const,
  format: "caption" as const,
  closing: "La guía completa, con sus fuentes: enlace en la bio",
  hashtags: ["#entrenamiento", "#ejercicio"],
};

describe("guideProse", () => {
  it("keeps a component's words and drops its tags, imports and self-closers", () => {
    const mdx = [
      'import { X } from "y";',
      'Loss of muscle is <Term id="sarcopenia">sarcopenia</Term>.',
      '<Callout type="warning">',
      "See a doctor first.",
      "</Callout>",
      '<NearbyLinks place="gym" />',
      '<AppCallout\n  feature="program"\n/>',
      "The end.",
    ].join("\n");
    const prose = guideProse(mdx);
    expect(prose).toContain("Loss of muscle is sarcopenia.");
    expect(prose).toContain("See a doctor first.");
    expect(prose).not.toMatch(/import|<|NearbyLinks|AppCallout/);
    expect(prose).toContain("The end.");
  });
});

describe("buildDraftPrompt", () => {
  it("grounds the draft in the guide and its sources only", () => {
    const { system, user } = buildDraftPrompt(input);
    expect(system).toMatch(/only what the guide and its sources/i);
    expect(system).toMatch(/traceable/);
    expect(user).toContain(input.guide.body);
    expect(user).toContain(`1. ${input.sources[0]}`);
  });

  it("carries the channel's limit, the language, the closing line and the tags", () => {
    const { system, user } = buildDraftPrompt(input);
    expect(user).toContain("Instagram");
    expect(user).toContain("2200");
    expect(system).toContain("Spanish");
    expect(user).toContain(input.closing);
    expect(user).toContain("#entrenamiento #ejercicio");
  });

  it("asks for no hashtags where the channel takes none", () => {
    const { user } = buildDraftPrompt({
      ...input,
      destination: getDestination("reddit"),
      hashtags: [],
    });
    expect(user).toContain("Use no hashtags.");
  });

  it("briefs each format differently, the script under 40 seconds", () => {
    const briefs = DRAFT_FORMATS.map(
      (format) => buildDraftPrompt({ ...input, format }).user,
    );
    expect(new Set(briefs).size).toBe(DRAFT_FORMATS.length);
    expect(briefs[DRAFT_FORMATS.indexOf("script")]).toContain("40 seconds");
    expect(briefs[DRAFT_FORMATS.indexOf("carousel")]).toContain("Sources:");
  });

  it("says when a guide has no citations", () => {
    expect(buildDraftPrompt({ ...input, sources: [] }).user).toContain(
      "(none)",
    );
  });
});

describe("readDraft", () => {
  it("joins the answer's text blocks", () => {
    expect(
      readDraft({
        content: [
          { type: "text", text: "Hook.\n" },
          { type: "text", text: "Body." },
        ],
        stop_reason: "end_turn",
      }),
    ).toBe("Hook.\nBody.");
  });

  it("refuses an error body, an empty answer, a cut-off one and a refusal", () => {
    expect(readDraft({ type: "error", error: { message: "x" } })).toBeNull();
    expect(readDraft({ content: [], stop_reason: "end_turn" })).toBeNull();
    expect(
      readDraft({
        content: [{ type: "text", text: "Half a" }],
        stop_reason: "max_tokens",
      }),
    ).toBeNull();
    expect(
      readDraft({
        content: [{ type: "text", text: "Here is a" }],
        stop_reason: "refusal",
      }),
    ).toBeNull();
    expect(readDraft(null)).toBeNull();
  });

  it("uses the model it was asked to and knows its formats", () => {
    expect(DRAFT_MODEL).toBe("claude-opus-5-5");
    expect(isDraftFormat("carousel")).toBe(true);
    expect(isDraftFormat("thread")).toBe(false);
  });
});
