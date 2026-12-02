import { type EmailedRelease, type EmailHold, emailHold } from "./guard";
import type { GithubReleaseStatus } from "./types";

/**
 * Where each mobile app release stands, in plain words, for the admin's
 * release board (`/admin/releases`). Pure: the board reads GitHub,
 * `app_release` and what the site serves; everything said about them is
 * decided here.
 *
 * The pipeline it describes: CI attaches the files to the GitHub release
 * (an APK release three, an OTA release `release.json` alone), then calls
 * the webhook, which checks `release.json`, stores the release and emails it
 * once while the guard allows (`emailHold`), resuming by `notify_cursor` and
 * stamping `notified_at` when everyone has it. "Resume email" runs that same
 * step when the webhook call failed or the send stopped midway.
 */

/** How many releases the board lists, newest first. */
export const BOARD_RELEASES = 5;

/** A release's `app_release` row, as far as the board needs it. */
export type StoredRelease = {
  notifiedAt: string | null;
  notifyCursor: string | null;
  /** A run that stopped midway: accounts up to the cursor, of the whole
   * audience. Null unless a run started and didn't finish. */
  progress: { sent: number; total: number } | null;
};

/** The row; null when the release isn't stored, `"unknown"` when the
 * database didn't answer. */
export type StoredState = StoredRelease | null | "unknown";

export type EmailState =
  | { id: "unknown" }
  /** Nothing went out; `hold` is why a run wouldn't send it now. */
  | { id: "not_sent"; hold: EmailHold | null }
  /** A run stopped midway; `hold` is why resuming wouldn't send now. */
  | { id: "partial"; sent: number; total: number; hold: EmailHold | null }
  | { id: "done"; at: string };

export type ReleaseTone = "quiet" | "attention" | "error" | "done";

export type ReleaseStateId =
  | "done"
  | "prerelease"
  | "superseded"
  | "waiting"
  | "invalid"
  | "unreadable"
  | "db_unknown"
  | "held"
  | "partial"
  | "not_stored"
  | "ready";

export type ReleaseState = {
  id: ReleaseStateId;
  label: string;
  tone: ReleaseTone;
};

/** The guard's reason, in words. */
export const holdText = (hold: EmailHold): string => {
  switch (hold.id) {
    case "github_unavailable":
      return "GitHub didn't say which release is the newest";
    case "not_newest":
      return `${hold.newest} is newer: only the newest release is emailed`;
    case "not_greater":
      return `${hold.emailed} was already emailed, and this version isn't above it`;
  }
};

export const emailState = (
  stored: StoredState,
  hold: EmailHold | null,
): EmailState => {
  if (stored === "unknown") return { id: "unknown" };
  if (stored?.notifiedAt) return { id: "done", at: stored.notifiedAt };
  if (stored?.notifyCursor)
    return {
      id: "partial",
      sent: stored.progress?.sent ?? 0,
      total: stored.progress?.total ?? 0,
      hold,
    };
  return { id: "not_sent", hold };
};

export type ReleaseFacts = Pick<
  GithubReleaseStatus,
  "prerelease" | "files" | "manifest"
> & {
  stored: StoredState;
  email: EmailState;
  /** A newer stable release has its `release.json`: one still without its
   * own was passed over (or predates the files), not waiting. */
  superseded: boolean;
};

/**
 * One plain-language state per release. An email that went out is "Emailed"
 * before anything else (nothing is left to do, whatever GitHub shows
 * today); then the pipeline in order: a pre-release is never announced,
 * `release.json` comes first (attached last by CI), then its check, then
 * the guard, then how far its email got and whether it's stored.
 */
export const releaseState = (facts: ReleaseFacts): ReleaseState => {
  const { email } = facts;
  if (email.id === "done")
    return { id: "done", label: "Emailed", tone: "done" };
  if (facts.prerelease)
    return {
      id: "prerelease",
      label: "Pre-release, never emailed",
      tone: "quiet",
    };
  if (!facts.files.manifest)
    return facts.superseded
      ? { id: "superseded", label: "Superseded", tone: "quiet" }
      : { id: "waiting", label: "Waiting for release.json", tone: "quiet" };
  if (facts.manifest === "invalid")
    return {
      id: "invalid",
      label: "release.json fails the check",
      tone: "error",
    };
  if (facts.manifest === "unreadable")
    return {
      id: "unreadable",
      label: "Couldn't read release.json",
      tone: "attention",
    };
  if (email.id === "unknown")
    return {
      id: "db_unknown",
      label: "Stored state unknown",
      tone: "attention",
    };
  if (email.hold)
    return email.hold.id === "github_unavailable"
      ? { id: "held", label: "Email undecided", tone: "attention" }
      : { id: "held", label: "Not emailed, by design", tone: "quiet" };
  if (email.id === "partial")
    return {
      id: "partial",
      label: "Email stopped midway",
      tone: "attention",
    };
  if (facts.stored === null)
    return { id: "not_stored", label: "Not stored", tone: "attention" };
  return { id: "ready", label: "Stored, not emailed", tone: "attention" };
};

/**
 * Why "Resume email" can't run for a release now, or null when it can. Only
 * what the run would refuse or skip anyway (it re-checks everything itself):
 * an email already done, a pre-release, no `release.json`, one that fails
 * the check, the guard. A release GitHub or the database couldn't answer for
 * stays allowed, since the run reads both again.
 */
export const resumeBlocker = (facts: ReleaseFacts): string | null => {
  const { email } = facts;
  if (email.id === "done") return "Everyone has it.";
  if (facts.prerelease) return "Pre-releases are never emailed.";
  if (!facts.files.manifest) return "Needs release.json on GitHub first.";
  if (facts.manifest === "invalid")
    return "release.json doesn't match its release, so the run would refuse it.";
  const hold = email.id === "unknown" ? null : email.hold;
  if (hold && hold.id !== "github_unavailable") return `${holdText(hold)}.`;
  return null;
};

export type BoardRelease = GithubReleaseStatus & {
  stored: StoredState;
  email: EmailState;
  state: ReleaseState;
  /** It is what `/api/latest-version` and the download page serve. */
  served: boolean;
  /** `resumeBlocker`'s reason, or null when the button runs. */
  blocked: string | null;
};

/**
 * Each release with its state. `releases` come newest first (as
 * `fetchRecentReleases` returns them), which is what "superseded" reads.
 * `stored` and `emailed` are null when the database didn't answer;
 * `newestTag` is GitHub's newest stable release, for the guard.
 */
export const describeReleases = ({
  releases,
  newestTag,
  stored,
  emailed,
  servedTag,
}: {
  releases: GithubReleaseStatus[];
  newestTag: string | null;
  stored: Map<string, StoredRelease> | null;
  emailed: EmailedRelease[] | null;
  servedTag: string | null;
}): BoardRelease[] =>
  releases.map((release, i) => {
    const row: StoredState = stored
      ? (stored.get(release.tag) ?? null)
      : "unknown";
    const hold = emailHold({ release, newestTag, emailed: emailed ?? [] });
    const email = emailState(row, hold);
    const facts: ReleaseFacts = {
      prerelease: release.prerelease,
      files: release.files,
      manifest: release.manifest,
      stored: row,
      email,
      superseded: releases
        .slice(0, i)
        .some((newer) => !newer.prerelease && newer.files.manifest),
    };
    return {
      ...release,
      stored: row,
      email,
      state: releaseState(facts),
      served: release.tag === servedTag,
      blocked: resumeBlocker(facts),
    };
  });
