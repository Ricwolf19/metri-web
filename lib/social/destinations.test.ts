import { describe, expect, it } from "vitest";

import { SOCIAL_CHANNELS } from "./plan";
import {
  DESTINATIONS,
  getDestination,
  isDestinationId,
  postLength,
  taggedUrl,
} from "./destinations";

const post = {
  text: "Sleep & lifting? 50% better — read: https://metrifitness.com/docs/sleep?a=1",
  title: "Sleep & recovery: what helps",
  url: "https://metrifitness.com/docs/sleep?utm_source=x&utm_campaign=sleep",
};

describe("social destinations", () => {
  it("lists each once, the set-up channels first in their order", () => {
    const ids = DESTINATIONS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.slice(0, SOCIAL_CHANNELS.length)).toEqual(
      SOCIAL_CHANNELS.map((c) => c.id),
    );
  });

  it("keeps the platforms' published limits", () => {
    const limit = (id: Parameters<typeof getDestination>[0]) =>
      getDestination(id).limit;
    expect(limit("instagram")).toBe(2200);
    expect(limit("tiktok")).toBe(2200);
    expect(limit("youtube")).toBe(5000);
    expect(getDestination("youtube").titleLimit).toBe(100);
    expect(getDestination("reddit").titleLimit).toBe(300);
    expect(limit("x")).toBe(280);
    expect(limit("threads")).toBe(500);
    expect(limit("linkedin")).toBe(3000);
  });

  it("never asks for more hashtags than a platform allows", () => {
    expect(getDestination("instagram").hashtags).toBeLessThanOrEqual(5);
    expect(getDestination("threads").hashtags).toBeLessThanOrEqual(1);
  });

  it("gives every destination a way out: a share link or a studio", () => {
    for (const d of DESTINATIONS)
      expect(Boolean(d.share || d.studio || d.id === "whatsapp"), d.id).toBe(
        true,
      );
  });

  it("builds share links on https, with every value encoded", () => {
    for (const d of DESTINATIONS) {
      if (!d.share) continue;
      const href = new URL(d.share(post));
      expect(href.protocol, d.id).toBe("https:");
      const values = [...href.searchParams.values()];
      expect(values.length, d.id).toBeGreaterThan(0);
      // Each value decodes back to one of the post's own strings.
      for (const value of values)
        expect([post.text, post.title, post.url], d.id).toContain(value);
    }
  });

  it("points each share link at the platform's documented intent", () => {
    const share = (id: Parameters<typeof getDestination>[0]) => {
      const fn = getDestination(id).share;
      return fn ? new URL(fn(post)) : null;
    };
    expect(share("x")?.origin + share("x")!.pathname).toBe(
      "https://x.com/intent/tweet",
    );
    expect(share("threads")?.pathname).toBe("/intent/post");
    expect(share("whatsapp")?.host).toBe("wa.me");
    expect(share("reddit")?.searchParams.get("title")).toBe(post.title);
    expect(share("linkedin")?.searchParams.get("url")).toBe(post.url);
    expect(share("facebook")?.searchParams.get("u")).toBe(post.url);
    expect(share("instagram")).toBeNull();
  });

  it("knows its own ids", () => {
    expect(isDestinationId("tiktok")).toBe(true);
    expect(isDestinationId("myspace")).toBe(false);
    expect(isDestinationId(undefined)).toBe(false);
  });
});

describe("postLength", () => {
  it("counts an emoji as one character", () => {
    expect(postLength("💪 go", "instagram")).toBe(4);
  });

  it("counts every link as 23 on X only", () => {
    const text = `Read: https://metrifitness.com/docs/a-very-long-guide-slug?utm_source=x`;
    expect(postLength(text, "x")).toBe("Read: ".length + 23);
    expect(postLength(text, "threads")).toBe(text.length);
  });
});

describe("taggedUrl", () => {
  it("tags the channel, the medium and the page, and keeps what was there", () => {
    const url = new URL(
      taggedUrl("https://metrifitness.com/docs/sleep?x=1", "tiktok", "sleep"),
    );
    expect(url.searchParams.get("x")).toBe("1");
    expect(url.searchParams.get("utm_source")).toBe("tiktok");
    expect(url.searchParams.get("utm_medium")).toBe("social");
    expect(url.searchParams.get("utm_campaign")).toBe("sleep");
  });
});
