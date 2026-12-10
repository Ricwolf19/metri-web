import { describe, expect, it } from "vitest";

import { composePost, hashtagsFor, type SocialPiece } from "./compose";
import { DESTINATIONS, getDestination, postLength } from "./destinations";

const guide: SocialPiece = {
  kind: "guide",
  id: "sleep",
  topic: "recovery",
  en: {
    title: "Sleep and recovery",
    description: "How much sleep a lifter needs, and what short nights cost.",
    url: "https://metrifitness.com/docs/sleep",
  },
  es: {
    title: "Sueño y recuperación",
    description: "Cuánto sueño necesita quien entrena.",
    url: "https://metrifitness.com/es/docs/sleep",
  },
};

const long: SocialPiece = {
  ...guide,
  en: { ...guide.en, description: "word ".repeat(200).trim() },
  es: null,
};

describe("composePost", () => {
  it("links where a link opens, and points to the bio where it doesn't", () => {
    const fb = composePost(guide, getDestination("facebook"), "en");
    expect(fb.text).toContain(fb.link);
    expect(new URL(fb.link).searchParams.get("utm_source")).toBe("facebook");
    expect(new URL(fb.link).searchParams.get("utm_campaign")).toBe("sleep");

    const ig = composePost(guide, getDestination("instagram"), "en");
    expect(ig.text).not.toContain("https://");
    expect(ig.text).toContain("link in bio");
    expect(new URL(ig.link).searchParams.get("utm_source")).toBe("instagram");
  });

  it("writes in the chosen language, with that language's link and tags", () => {
    const post = composePost(guide, getDestination("threads"), "es");
    expect(post.text.startsWith("Sueño y recuperación")).toBe(true);
    expect(post.link.startsWith("https://metrifitness.com/es/docs/sleep")).toBe(
      true,
    );
    expect(post.text).toContain(hashtagsFor("recovery", "es", 1)[0]);
  });

  it("falls back to English for a page with no Spanish twin", () => {
    const post = composePost(long, getDestination("facebook"), "es");
    expect(post.link.startsWith("https://metrifitness.com/docs/sleep")).toBe(
      true,
    );
  });

  it("fits every channel's limit, cutting the summary at a word", () => {
    for (const d of DESTINATIONS) {
      const post = composePost(long, d, "en");
      if (d.limit !== null)
        expect(postLength(post.text, d.id), d.id).toBeLessThanOrEqual(d.limit);
      expect(post.text, d.id).not.toMatch(/wor…|wo…/);
    }
    expect(composePost(long, getDestination("x"), "en").text).toContain("…");
  });

  it("carries as many hashtags as the channel takes", () => {
    const count = (id: Parameters<typeof getDestination>[0]) =>
      (composePost(guide, getDestination(id), "en").text.match(/#\w+/g) ?? [])
        .length;
    expect(count("instagram")).toBe(getDestination("instagram").hashtags);
    expect(count("threads")).toBe(1);
    expect(count("reddit")).toBe(0);
  });

  it("fills a title only for a channel with a title field", () => {
    expect(composePost(guide, getDestination("youtube"), "en").title).toBe(
      "Sleep and recovery",
    );
    expect(composePost(guide, getDestination("instagram"), "en").title).toBe(
      "",
    );
  });

  it("bolds the heading the way WhatsApp does", () => {
    const post = composePost(guide, getDestination("whatsapp"), "en");
    expect(post.text.startsWith("*Sleep and recovery*")).toBe(true);
  });
});
