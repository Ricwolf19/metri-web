import { describe, expect, it } from "vitest";

import {
  describeReleases,
  emailState,
  type ReleaseFacts,
  releaseState,
  siteStatus,
  type StoredRelease,
  syncBlocker,
} from "./state";
import type { GithubReleaseStatus, ReleaseFiles } from "./types";

// The admin release board's words for where a release stands. The 1.25.0
// incident is the case to get right: CI died before attaching anything, so
// the site kept serving 1.24.0 and nobody was emailed.

const ALL: ReleaseFiles = { apk: true, checksum: true, manifest: true };
const NONE: ReleaseFiles = { apk: false, checksum: false, manifest: false };
const SENT: StoredRelease = {
  notifiedAt: "2026-11-20T10:00:00.000Z",
  notifyCursor: "u9",
};

const facts = (over: Partial<ReleaseFacts> = {}): ReleaseFacts => ({
  prerelease: false,
  files: ALL,
  manifest: "valid",
  stored: null,
  superseded: false,
  ...over,
});

const gh = (
  version: string,
  publishedAt: string,
  over: Partial<GithubReleaseStatus> = {},
): GithubReleaseStatus => ({
  tag: `metri-v${version}`,
  version,
  publishedAt,
  prerelease: false,
  releaseUrl: `https://github.com/o/r/releases/tag/metri-v${version}`,
  files: ALL,
  manifest: "valid",
  declared: null,
  ...over,
});

describe("releaseState", () => {
  it.each([
    [
      "nothing is attached yet",
      facts({ files: NONE, manifest: "unchecked" }),
      "waiting",
      "Waiting for the APK",
      "quiet",
    ],
    [
      "only release.json is missing",
      facts({ files: { ...ALL, manifest: false }, manifest: "unchecked" }),
      "waiting",
      "Waiting for release.json",
      "quiet",
    ],
    [
      "a newer release has its files and this one never got them",
      facts({ files: NONE, manifest: "unchecked", superseded: true }),
      "superseded",
      "Superseded",
      "quiet",
    ],
    [
      "release.json fails the webhook's check",
      facts({ manifest: "invalid" }),
      "invalid",
      "release.json fails the check",
      "error",
    ],
    [
      "GitHub couldn't serve release.json",
      facts({ manifest: "unreadable" }),
      "unreadable",
      "Couldn't read release.json",
      "attention",
    ],
    [
      "the files are attached and it isn't stored",
      facts(),
      "not_synced",
      "Files attached, not synced",
      "attention",
    ],
    [
      "the database didn't answer",
      facts({ stored: "unknown" }),
      "db_unknown",
      "Files attached, sync state unknown",
      "attention",
    ],
    [
      "it is stored and no batch went out",
      facts({ stored: { notifiedAt: null, notifyCursor: null } }),
      "not_sent",
      "Synced, emails not sent",
      "attention",
    ],
    [
      "some batches went out and the run didn't finish",
      facts({ stored: { notifiedAt: null, notifyCursor: "u3" } }),
      "sending",
      "Synced, emails in progress",
      "attention",
    ],
    [
      "the announcement finished",
      facts({ stored: SENT }),
      "done",
      "Done",
      "done",
    ],
    [
      "it is a pre-release",
      facts({ prerelease: true }),
      "prerelease",
      "Pre-release, not announced",
      "quiet",
    ],
  ] as const)("%s", (_, input, id, label, tone) => {
    expect(releaseState(input)).toEqual({ id, label, tone });
  });

  it("calls a sent release done whatever GitHub shows today", () => {
    for (const later of [
      facts({ stored: SENT, files: NONE, manifest: "unchecked" }),
      facts({ stored: SENT, manifest: "invalid" }),
      facts({ stored: SENT, manifest: "unreadable" }),
    ])
      expect(releaseState(later).id).toBe("done");
  });

  it("puts missing files before the manifest and the database", () => {
    expect(
      releaseState(
        facts({ files: NONE, manifest: "unchecked", stored: "unknown" }),
      ).id,
    ).toBe("waiting");
  });
});

describe("syncBlocker", () => {
  it("lets a release with all its files run, even if release.json couldn't be read", () => {
    expect(syncBlocker(facts())).toBeNull();
    expect(syncBlocker(facts({ manifest: "unreadable" }))).toBeNull();
  });

  it("names every missing file", () => {
    expect(
      syncBlocker(
        facts({ files: { ...NONE, manifest: true }, manifest: "unchecked" }),
      ),
    ).toBe("Needs the APK and the checksum on GitHub first.");
    expect(syncBlocker(facts({ files: NONE, manifest: "unchecked" }))).toBe(
      "Needs the APK, the checksum, and release.json on GitHub first.",
    );
  });

  it("refuses what the sync would refuse: pre-releases and a failing release.json", () => {
    expect(syncBlocker(facts({ prerelease: true }))).toBe(
      "Pre-releases are never announced.",
    );
    expect(syncBlocker(facts({ manifest: "invalid" }))).toMatch(
      /doesn't match its release/,
    );
  });
});

describe("emailState", () => {
  it("reads not started, in progress and sent off the row", () => {
    expect(emailState(null)).toEqual({ id: "not_started" });
    expect(emailState({ notifiedAt: null, notifyCursor: null })).toEqual({
      id: "not_started",
    });
    expect(emailState({ notifiedAt: null, notifyCursor: "u3" })).toEqual({
      id: "in_progress",
    });
    expect(emailState(SENT)).toEqual({ id: "sent", at: SENT.notifiedAt });
    expect(emailState("unknown")).toEqual({ id: "unknown" });
  });
});

describe("describeReleases", () => {
  const list = [
    gh("1.25.0", "2026-11-28T12:00:00Z", {
      files: NONE,
      manifest: "unchecked",
    }),
    gh("1.24.0", "2026-11-20T12:00:00Z"),
    gh("1.23.0", "2026-11-10T12:00:00Z", {
      files: { ...ALL, manifest: false },
      manifest: "unchecked",
    }),
  ];

  it("waits for the newest, finishes the served one, passes over an older one without files", () => {
    const rows = describeReleases(list, new Map([["metri-v1.24.0", SENT]]));
    expect(
      rows.map((r) => [r.version, r.state.id, r.blocked !== null]),
    ).toEqual([
      ["1.25.0", "waiting", true],
      ["1.24.0", "done", false],
      ["1.23.0", "superseded", true],
    ]);
    expect(rows[1].stored).toEqual(SENT);
    expect(rows[1].email).toEqual({ id: "sent", at: SENT.notifiedAt });
    expect(rows[0].stored).toBeNull();
  });

  it("never lets a pre-release supersede a stable release", () => {
    const rows = describeReleases(
      [
        gh("1.26.0-beta.1", "2026-11-30T12:00:00Z", { prerelease: true }),
        gh("1.25.0", "2026-11-28T12:00:00Z", {
          files: NONE,
          manifest: "unchecked",
        }),
      ],
      new Map(),
    );
    expect(rows.map((r) => r.state.id)).toEqual(["prerelease", "waiting"]);
  });

  it("says unknown, not 'not synced', when the database didn't answer", () => {
    const rows = describeReleases([gh("1.24.0", "2026-11-20T12:00:00Z")], null);
    expect(rows[0].stored).toBe("unknown");
    expect(rows[0].email).toEqual({ id: "unknown" });
    expect(rows[0].state.id).toBe("db_unknown");
  });
});

describe("siteStatus", () => {
  const served = {
    tag: "metri-v1.24.0",
    version: "1.24.0",
    publishedAt: "2026-11-20T12:00:00.000Z",
  };
  const waiting = gh("1.25.0", "2026-11-28T12:00:00Z", {
    files: NONE,
    manifest: "unchecked",
  });
  const current = gh("1.24.0", "2026-11-20T12:00:00Z");

  it("is current while the newer release still waits for its files (1.25.0)", () => {
    expect(siteStatus(served, [waiting, current])).toEqual({
      id: "current",
      waiting: "1.25.0",
    });
  });

  it("is behind once the newer release has its files", () => {
    const ready = gh("1.25.0", "2026-11-28T12:00:00Z");
    expect(siteStatus(served, [ready, current])).toEqual({
      id: "behind",
      latest: "1.25.0",
    });
    expect(siteStatus(null, [ready])).toEqual({
      id: "behind",
      latest: "1.25.0",
    });
  });

  it("counts a release.json GitHub couldn't serve, never one that fails", () => {
    expect(
      siteStatus(served, [
        gh("1.25.0", "2026-11-28T12:00:00Z", { manifest: "unreadable" }),
        current,
      ]).id,
    ).toBe("behind");
    expect(
      siteStatus(served, [
        gh("1.25.0", "2026-11-28T12:00:00Z", { manifest: "invalid" }),
        current,
      ]),
    ).toEqual({ id: "current", waiting: "1.25.0" });
  });

  it("ignores pre-releases", () => {
    expect(
      siteStatus(served, [
        gh("1.26.0-beta.1", "2026-11-30T12:00:00Z", { prerelease: true }),
        current,
      ]),
    ).toEqual({ id: "current", waiting: null });
  });

  it("says when there is nothing to compare", () => {
    expect(siteStatus(served, null)).toEqual({ id: "unknown" });
    expect(siteStatus(served, [waiting])).toEqual({ id: "no_complete" });
    expect(siteStatus(served, [])).toEqual({ id: "no_complete" });
  });
});
