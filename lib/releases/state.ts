import type {
  AppRelease,
  GithubReleaseStatus,
  ManifestCheck,
  ReleaseFiles,
} from "./types";

/**
 * Where each mobile app release stands, in plain words, for the admin's
 * release board (`/admin/releases`). Pure: the board reads GitHub,
 * `app_release` and what the site serves; everything said about them is
 * decided here.
 *
 * The pipeline it describes: CI attaches three files to the GitHub release,
 * then the webhook (or the board's "Sync and send", the same `notifyRelease`)
 * checks `release.json`, stores the release and emails it once, resuming by
 * `notify_cursor` and stamping `notified_at` when everyone has it.
 */

/** How many releases the board lists, newest first. */
export const BOARD_RELEASES = 5;

/** A release's `app_release` row, as far as the board needs it. */
export type StoredRelease = {
  notifiedAt: string | null;
  notifyCursor: string | null;
};

/** The row; null when the release isn't stored, `"unknown"` when the
 * database didn't answer. */
export type StoredState = StoredRelease | null | "unknown";

export type EmailState =
  | { id: "unknown" }
  | { id: "not_started" }
  /** Some batches went out (`notify_cursor`), the run hasn't finished. */
  | { id: "in_progress" }
  | { id: "sent"; at: string };

export const emailState = (stored: StoredState): EmailState => {
  if (stored === "unknown") return { id: "unknown" };
  if (stored?.notifiedAt) return { id: "sent", at: stored.notifiedAt };
  if (stored?.notifyCursor) return { id: "in_progress" };
  return { id: "not_started" };
};

export type ReleaseFacts = {
  prerelease: boolean;
  files: ReleaseFiles;
  manifest: ManifestCheck;
  stored: StoredState;
  /** A newer stable release has all its files: one still missing its own
   * was passed over (or predates the files), not waiting. */
  superseded: boolean;
};

export type ReleaseTone = "quiet" | "attention" | "error" | "done";

export type ReleaseStateId =
  | "done"
  | "prerelease"
  | "superseded"
  | "waiting"
  | "invalid"
  | "unreadable"
  | "db_unknown"
  | "not_synced"
  | "sending"
  | "not_sent";

export type ReleaseState = {
  id: ReleaseStateId;
  label: string;
  tone: ReleaseTone;
};

/** In the order the release lists them: `metri-<v>.apk`, `.apk.sha256`,
 * `release.json`. */
const FILE_NAMES: Record<keyof ReleaseFiles, string> = {
  apk: "the APK",
  checksum: "the checksum",
  manifest: "release.json",
};

const listFormat = new Intl.ListFormat("en", { type: "conjunction" });

export const hasAllFiles = (files: ReleaseFiles): boolean =>
  files.apk && files.checksum && files.manifest;

const missingFiles = (files: ReleaseFiles): string[] =>
  (Object.keys(FILE_NAMES) as (keyof ReleaseFiles)[])
    .filter((file) => !files[file])
    .map((file) => FILE_NAMES[file]);

/**
 * One plain-language state per release. A sent announcement is "Done" before
 * anything else (nothing is left to do, whatever GitHub shows today); then
 * the pipeline in order: a pre-release is never announced, the files come
 * first, then `release.json`'s check, then whether it's stored and how far
 * its email got.
 */
export const releaseState = (facts: ReleaseFacts): ReleaseState => {
  const email = emailState(facts.stored);
  if (email.id === "sent") return { id: "done", label: "Done", tone: "done" };
  if (facts.prerelease)
    return {
      id: "prerelease",
      label: "Pre-release, not announced",
      tone: "quiet",
    };
  const missing = missingFiles(facts.files);
  if (missing.length > 0)
    return facts.superseded
      ? { id: "superseded", label: "Superseded", tone: "quiet" }
      : { id: "waiting", label: `Waiting for ${missing[0]}`, tone: "quiet" };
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
  if (facts.stored === "unknown")
    return {
      id: "db_unknown",
      label: "Files attached, sync state unknown",
      tone: "attention",
    };
  if (facts.stored === null)
    return {
      id: "not_synced",
      label: "Files attached, not synced",
      tone: "attention",
    };
  if (email.id === "in_progress")
    return {
      id: "sending",
      label: "Synced, emails in progress",
      tone: "attention",
    };
  return {
    id: "not_sent",
    label: "Synced, emails not sent",
    tone: "attention",
  };
};

/**
 * Why "Sync and send" can't run for a release now, or null when it can. Only
 * what the sync would refuse anyway (it re-checks everything itself): a
 * pre-release, a missing file, a `release.json` that fails the check. One
 * GitHub couldn't serve stays allowed, since the sync reads it again.
 */
export const syncBlocker = (
  facts: Pick<ReleaseFacts, "prerelease" | "files" | "manifest">,
): string | null => {
  if (facts.prerelease) return "Pre-releases are never announced.";
  const missing = missingFiles(facts.files);
  if (missing.length > 0)
    return `Needs ${listFormat.format(missing)} on GitHub first.`;
  if (facts.manifest === "invalid")
    return "release.json doesn't match its release, so the sync would refuse it.";
  return null;
};

export type BoardRelease = GithubReleaseStatus & {
  stored: StoredState;
  email: EmailState;
  state: ReleaseState;
  /** `syncBlocker`'s reason, or null when the button runs. */
  blocked: string | null;
};

/**
 * Each release with its state. `releases` come newest first (as
 * `fetchRecentReleases` returns them), which is what "superseded" reads;
 * `stored` is null when the database didn't answer.
 */
export const describeReleases = (
  releases: GithubReleaseStatus[],
  stored: Map<string, StoredRelease> | null,
): BoardRelease[] =>
  releases.map((release, i) => {
    const row: StoredState = stored
      ? (stored.get(release.tag) ?? null)
      : "unknown";
    const facts: ReleaseFacts = {
      prerelease: release.prerelease,
      files: release.files,
      manifest: release.manifest,
      stored: row,
      superseded: releases
        .slice(0, i)
        .some((newer) => !newer.prerelease && hasAllFiles(newer.files)),
    };
    return {
      ...release,
      stored: row,
      email: emailState(row),
      state: releaseState(facts),
      blocked: syncBlocker(facts),
    };
  });

export type ServedRelease = Pick<AppRelease, "tag" | "version" | "publishedAt">;

export type SiteStatus =
  /** GitHub didn't answer: nothing to compare with. */
  | { id: "unknown" }
  /** None of the listed stable releases is ready to sync. */
  | { id: "no_complete" }
  /** `latest` is ready on GitHub and newer than what the site serves. */
  | { id: "behind"; latest: string }
  /** Serving the newest ready release; `waiting` names a newer one that
   * isn't ready yet. */
  | { id: "current"; waiting: string | null };

/**
 * What the site serves against GitHub. "Ready" means stable, all three files
 * attached, and a `release.json` that doesn't fail the check (one GitHub
 * couldn't serve still counts: the sync reads it again). `releases` come
 * newest first.
 */
export const siteStatus = (
  served: ServedRelease | null,
  releases: GithubReleaseStatus[] | null,
): SiteStatus => {
  if (!releases) return { id: "unknown" };
  const stable = releases.filter((r) => !r.prerelease);
  const latest = stable.find(
    (r) => hasAllFiles(r.files) && r.manifest !== "invalid",
  );
  if (!latest) return { id: "no_complete" };
  const behind =
    !served ||
    (latest.tag !== served.tag &&
      Date.parse(latest.publishedAt) > Date.parse(served.publishedAt));
  if (behind) return { id: "behind", latest: latest.version };
  const newest = stable[0];
  return {
    id: "current",
    waiting: newest && newest.tag !== latest.tag ? newest.version : null,
  };
};
