import { describe, expect, it } from "vitest";

import {
  describeReleases,
  type EmailState,
  emailState,
  type ReleaseFacts,
  releaseState,
  resumeBlocker,
  type StoredRelease,
} from "./state";
import type { GithubReleaseStatus, ReleaseFiles } from "./types";

// The admin release board's words for where a release stands. The cases to
// get right: the 1.25.0 incident (CI died before attaching anything), an OTA
// release (release.json alone, its APK an earlier release's), and the email
// guard (an older release attached late is never emailed).

const ALL: ReleaseFiles = { apk: true, checksum: true, manifest: true };
const NONE: ReleaseFiles = { apk: false, checksum: false, manifest: false };
const JSON_ONLY: ReleaseFiles = { ...NONE, manifest: true };
const DONE: StoredRelease = {
  notifiedAt: "2026-11-20T10:00:00.000Z",
  notifyCursor: "u9",
  progress: null,
};
const STORED: StoredRelease = {
  notifiedAt: null,
  notifyCursor: null,
  progress: null,
};
const NOT_SENT: EmailState = { id: "not_sent", hold: null };

const facts = (over: Partial<ReleaseFacts> = {}): ReleaseFacts => ({
  prerelease: false,
  files: ALL,
  manifest: "valid",
  stored: STORED,
  email: NOT_SENT,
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
  declared: { kind: "apk", apkTag: `metri-v${version}`, runtimeVersion: "fp" },
  ...over,
});

describe("releaseState", () => {
  it.each([
    [
      "its email went out, whatever GitHub shows now",
      facts({
        files: NONE,
        manifest: "unchecked",
        email: { id: "done", at: DONE.notifiedAt! },
      }),
      "done",
      "Emailed",
      "done",
    ],
    [
      "it is a pre-release",
      facts({ prerelease: true }),
      "prerelease",
      "Pre-release, never emailed",
      "quiet",
    ],
    [
      "release.json isn't attached yet",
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
      "the database didn't answer",
      facts({ stored: "unknown", email: { id: "unknown" } }),
      "db_unknown",
      "Stored state unknown",
      "attention",
    ],
    [
      "a newer release is the one emailed",
      facts({
        email: {
          id: "not_sent",
          hold: { id: "not_newest", newest: "1.27.0" },
        },
      }),
      "held",
      "Not emailed, by design",
      "quiet",
    ],
    [
      "GitHub didn't say which release is the newest",
      facts({ email: { id: "not_sent", hold: { id: "github_unavailable" } } }),
      "held",
      "Email undecided",
      "attention",
    ],
    [
      "a send stopped midway",
      facts({ email: { id: "partial", sent: 100, total: 300, hold: null } }),
      "partial",
      "Email stopped midway",
      "attention",
    ],
    [
      "its files are there but the webhook never stored it",
      facts({ stored: null }),
      "not_stored",
      "Not stored",
      "attention",
    ],
    [
      "it is stored and nothing went out",
      facts(),
      "ready",
      "Stored, not emailed",
      "attention",
    ],
    [
      "an OTA release carries release.json alone",
      facts({ files: JSON_ONLY }),
      "ready",
      "Stored, not emailed",
      "attention",
    ],
  ])("when %s", (_label, input, id, label, tone) => {
    expect(releaseState(input)).toEqual({ id, label, tone });
  });
});

describe("emailState", () => {
  it("reads not sent, partial and done off the row", () => {
    expect(emailState(null, null)).toEqual(NOT_SENT);
    expect(emailState(STORED, { id: "github_unavailable" })).toEqual({
      id: "not_sent",
      hold: { id: "github_unavailable" },
    });
    expect(
      emailState(
        {
          notifiedAt: null,
          notifyCursor: "u3",
          progress: { sent: 100, total: 250 },
        },
        null,
      ),
    ).toEqual({ id: "partial", sent: 100, total: 250, hold: null });
    expect(emailState(DONE, null)).toEqual({ id: "done", at: DONE.notifiedAt });
    expect(emailState("unknown", null)).toEqual({ id: "unknown" });
  });
});

describe("resumeBlocker", () => {
  it("lets a release run while its email is due or unknown", () => {
    expect(resumeBlocker(facts())).toBeNull();
    expect(resumeBlocker(facts({ stored: null }))).toBeNull();
    expect(
      resumeBlocker(
        facts({ email: { id: "partial", sent: 1, total: 2, hold: null } }),
      ),
    ).toBeNull();
    expect(resumeBlocker(facts({ manifest: "unreadable" }))).toBeNull();
    expect(
      resumeBlocker(facts({ stored: "unknown", email: { id: "unknown" } })),
    ).toBeNull();
    expect(
      resumeBlocker(
        facts({
          email: { id: "not_sent", hold: { id: "github_unavailable" } },
        }),
      ),
    ).toBeNull();
  });

  it("says why it wouldn't send, in words", () => {
    expect(
      resumeBlocker(facts({ email: { id: "done", at: DONE.notifiedAt! } })),
    ).toBe("Everyone has it.");
    expect(resumeBlocker(facts({ prerelease: true }))).toBe(
      "Pre-releases are never emailed.",
    );
    expect(resumeBlocker(facts({ files: NONE, manifest: "unchecked" }))).toBe(
      "Needs release.json on GitHub first.",
    );
    expect(resumeBlocker(facts({ manifest: "invalid" }))).toMatch(
      /doesn't match its release/,
    );
    expect(
      resumeBlocker(
        facts({
          email: {
            id: "not_sent",
            hold: { id: "not_newest", newest: "1.27.0" },
          },
        }),
      ),
    ).toBe("1.27.0 is newer: only the newest release is emailed.");
    expect(
      resumeBlocker(
        facts({
          email: {
            id: "partial",
            sent: 1,
            total: 2,
            hold: { id: "not_greater", emailed: "1.27.0" },
          },
        }),
      ),
    ).toBe("1.27.0 was already emailed, and this version isn't above it.");
  });
});

describe("describeReleases", () => {
  const releases = [
    gh("1.28.0-beta.1", "2026-12-06T12:00:00Z", { prerelease: true }),
    gh("1.27.0", "2026-12-04T12:00:00Z", {
      files: JSON_ONLY,
      declared: {
        kind: "ota",
        apkTag: "metri-v1.26.0",
        runtimeVersion: "fp-126",
      },
    }),
    gh("1.26.0", "2026-12-02T03:34:44Z"),
    gh("1.25.0", "2026-12-01T21:10:24Z", {
      files: NONE,
      manifest: "unchecked",
      declared: null,
    }),
    gh("1.24.0", "2026-11-30T04:44:43Z"),
  ];
  const stored = new Map<string, StoredRelease>([
    ["metri-v1.27.0", STORED],
    ["metri-v1.26.0", DONE],
    [
      "metri-v1.24.0",
      {
        notifiedAt: null,
        notifyCursor: "u5",
        progress: { sent: 100, total: 300 },
      },
    ],
  ]);
  const emailed = [
    { tag: "metri-v1.26.0", version: "1.26.0" },
    { tag: "metri-v1.24.0", version: "1.24.0" },
  ];

  it("reads the OTA release as ready, the late older one as held, the gap as superseded", () => {
    const rows = describeReleases({
      releases,
      newestTag: "metri-v1.27.0",
      stored,
      emailed,
      servedTag: "metri-v1.27.0",
    });
    expect(
      rows.map((r) => [r.version, r.state.id, r.email.id, r.served]),
    ).toEqual([
      ["1.28.0-beta.1", "prerelease", "not_sent", false],
      ["1.27.0", "ready", "not_sent", true],
      ["1.26.0", "done", "done", false],
      ["1.25.0", "superseded", "not_sent", false],
      ["1.24.0", "held", "partial", false],
    ]);
    expect(rows[1].blocked).toBeNull();
    expect(rows[4].email).toEqual({
      id: "partial",
      sent: 100,
      total: 300,
      hold: { id: "not_newest", newest: "1.27.0" },
    });
    expect(rows[4].blocked).toBe(
      "1.27.0 is newer: only the newest release is emailed.",
    );
    expect(rows[3].stored).toBeNull();
  });

  it("never lets a pre-release supersede a stable release", () => {
    const rows = describeReleases({
      releases: [releases[0], releases[3]],
      newestTag: "metri-v1.25.0",
      stored: new Map(),
      emailed: [],
      servedTag: null,
    });
    expect(rows.map((r) => r.state.id)).toEqual(["prerelease", "waiting"]);
  });

  it("says unknown, not 'not stored', when the database didn't answer", () => {
    const rows = describeReleases({
      releases: [releases[2]],
      newestTag: "metri-v1.26.0",
      stored: null,
      emailed: null,
      servedTag: null,
    });
    expect(rows[0].stored).toBe("unknown");
    expect(rows[0].email).toEqual({ id: "unknown" });
    expect(rows[0].state.id).toBe("db_unknown");
  });
});
