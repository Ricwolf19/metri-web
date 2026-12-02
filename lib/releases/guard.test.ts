import { describe, expect, it } from "vitest";

import {
  type EmailedRelease,
  emailHold,
  type ListedRelease,
  newestStableTag,
} from "./guard";

// The email guard: store always, email only the newest stable release, and
// only when its version went up past everything already emailed.

const listed = (
  tag: string,
  publishedAt: string,
  over: Partial<ListedRelease> = {},
): ListedRelease => ({
  tag,
  publishedAt,
  draft: false,
  prerelease: false,
  ...over,
});

const release = (version: string): EmailedRelease => ({
  tag: `metri-v${version}`,
  version,
});

describe("newestStableTag", () => {
  it("picks the newest stable metri-v release by publish date", () => {
    expect(
      newestStableTag([
        listed("metri-v1.25.0", "2026-12-01T21:10:24Z"),
        listed("metri-v1.27.0-beta.1", "2026-12-04T00:00:00Z", {
          prerelease: true,
        }),
        listed("metri-v1.28.0", "2026-12-05T00:00:00Z", { draft: true }),
        listed("other-v9.0.0", "2026-12-06T00:00:00Z"),
        listed("metri-v1.26.0", "2026-12-02T03:34:44Z"),
      ]),
    ).toBe("metri-v1.26.0");
  });

  it("breaks a tie on the publish time by version", () => {
    expect(
      newestStableTag([
        listed("metri-v1.26.0", "2026-12-02T00:00:00Z"),
        listed("metri-v1.26.1", "2026-12-02T00:00:00Z"),
      ]),
    ).toBe("metri-v1.26.1");
  });

  it("is null when the list holds no stable release", () => {
    expect(newestStableTag([])).toBeNull();
    expect(
      newestStableTag([
        listed("metri-v1.27.0-beta.1", "2026-12-04T00:00:00Z", {
          prerelease: true,
        }),
      ]),
    ).toBeNull();
  });
});

describe("emailHold", () => {
  it("lets the newest release through when its version went up", () => {
    expect(
      emailHold({
        release: release("1.27.0"),
        newestTag: "metri-v1.27.0",
        emailed: [release("1.25.0"), release("1.26.0")],
      }),
    ).toBeNull();
  });

  it("lets the first release ever through", () => {
    expect(
      emailHold({
        release: release("1.0.0"),
        newestTag: "metri-v1.0.0",
        emailed: [],
      }),
    ).toBeNull();
  });

  it("resumes a release whose own run stopped midway", () => {
    expect(
      emailHold({
        release: release("1.27.0"),
        newestTag: "metri-v1.27.0",
        emailed: [release("1.26.0"), release("1.27.0")],
      }),
    ).toBeNull();
  });

  it("holds an older release attached late, naming the newer one", () => {
    expect(
      emailHold({
        release: release("1.25.0"),
        newestTag: "metri-v1.26.0",
        emailed: [release("1.24.0")],
      }),
    ).toEqual({ id: "not_newest", newest: "1.26.0" });
  });

  it("holds a version that didn't go up past one already emailed", () => {
    expect(
      emailHold({
        release: release("1.26.1"),
        newestTag: "metri-v1.26.1",
        emailed: [release("1.25.0"), release("1.27.0"), release("1.26.0")],
      }),
    ).toEqual({ id: "not_greater", emailed: "1.27.0" });
  });

  it("holds the same version under another tag", () => {
    expect(
      emailHold({
        release: { tag: "metri-v1.27.0", version: "1.27.0" },
        newestTag: "metri-v1.27.0",
        emailed: [{ tag: "metri-v1.27.0-old", version: "1.27.0" }],
      }),
    ).toEqual({ id: "not_greater", emailed: "1.27.0" });
  });

  it("holds when GitHub didn't say which release is newest", () => {
    expect(
      emailHold({
        release: release("1.27.0"),
        newestTag: null,
        emailed: [],
      }),
    ).toEqual({ id: "github_unavailable" });
  });
});
