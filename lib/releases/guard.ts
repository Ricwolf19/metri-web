import { compareVersions, versionOfTag } from "./contract";

/**
 * Whether a release may be emailed now. The webhook and the admin's "Resume
 * email" both store (or refresh) the release first, always; this decides the
 * email alone. Pure, so the rule is tested on its own (`notify.ts` and the
 * admin board read GitHub and `app_release` and ask it).
 *
 * A release is emailed only while BOTH hold:
 *   1. it is the newest `metri-v*` release on GitHub that is not a draft or a
 *      pre-release, and
 *   2. its version is greater (semver) than every release already emailed.
 * So a re-sync never re-emails, an older release attached late never emails,
 * and a version that did not go up never emails. A run that stopped midway
 * resumes: its own partial send doesn't count against it.
 */

/** A release in GitHub's list, as far as the guard reads it. */
export type ListedRelease = {
  tag: string;
  publishedAt: string;
  draft: boolean;
  prerelease: boolean;
};

/** A stored release whose email went out, or started to (`notify_cursor`). */
export type EmailedRelease = { tag: string; version: string };

export type EmailHold =
  /** GitHub didn't answer, so which release is newest is unknown. */
  | { id: "github_unavailable" }
  /** A newer stable release exists: its email is the one to send. */
  | { id: "not_newest"; newest: string }
  /** `emailed` (the highest version already emailed) isn't older. */
  | { id: "not_greater"; emailed: string };

const publishedTime = (release: ListedRelease) =>
  Date.parse(release.publishedAt) || 0;

/** The newest stable `metri-v*` release by publish date (the higher version
 * on a tie), or null when the list has none. */
export const newestStableTag = (releases: ListedRelease[]): string | null => {
  let newest: { release: ListedRelease; version: string } | null = null;
  for (const release of releases) {
    const version = versionOfTag(release.tag);
    if (!version || release.draft || release.prerelease) continue;
    const later =
      !newest ||
      publishedTime(release) > publishedTime(newest.release) ||
      (publishedTime(release) === publishedTime(newest.release) &&
        compareVersions(version, newest.version) > 0);
    if (later) newest = { release, version };
  }
  return newest?.release.tag ?? null;
};

/**
 * Why `release` must not be emailed now, or null when it may be. `newestTag`
 * is `newestStableTag` of GitHub's list, null when GitHub didn't answer;
 * `emailed` lists every stored release whose email went out or started (the
 * release itself may be among them: its own partial run is resumed, never
 * held).
 */
export const emailHold = ({
  release,
  newestTag,
  emailed,
}: {
  release: EmailedRelease;
  newestTag: string | null;
  emailed: EmailedRelease[];
}): EmailHold | null => {
  if (newestTag === null) return { id: "github_unavailable" };
  if (newestTag !== release.tag)
    return { id: "not_newest", newest: versionOfTag(newestTag) ?? newestTag };
  const highest = emailed
    .filter((other) => other.tag !== release.tag)
    .map((other) => other.version)
    .reduce<string | null>(
      (max, version) =>
        max === null || compareVersions(version, max) > 0 ? version : max,
      null,
    );
  if (highest !== null && compareVersions(release.version, highest) <= 0)
    return { id: "not_greater", emailed: highest };
  return null;
};
