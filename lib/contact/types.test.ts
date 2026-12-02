import { describe, expect, it } from "vitest";

import { CONTACT_TOPICS, seededTopic } from "./types";

describe("the contact form's ?topic= seed", () => {
  it("no longer offers a Premium request", () => {
    expect(CONTACT_TOPICS).not.toContain("premium");
  });

  it("opens an older app build's ?topic=premium link on the default topic", () => {
    expect(seededTopic("premium")).toBe("feedback");
  });

  it("opens on the default with no topic or one it doesn't know", () => {
    expect(seededTopic(null)).toBe("feedback");
    expect(seededTopic("")).toBe("feedback");
    expect(seededTopic("constructor")).toBe("feedback");
  });

  it.each(CONTACT_TOPICS)("keeps the topic it offers: %s", (topic) => {
    expect(seededTopic(topic)).toBe(topic);
  });
});
