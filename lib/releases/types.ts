import type { Manifest, ReleaseKind } from "./contract";

/** `/api/latest-version` serves this whole to the app's update check, so a key
 * is added, never renamed or dropped. `publishedAt` is an ISO string so it
 * survives `use cache` serialization. */
export type AppRelease = {
  version: string;
  tag: string;
  runtimeVersion: string;
  /** Versioned asset URL — stable per release, never replaced in place. For
   * an OTA release it is the `apkTag` release's APK. */
  apkUrl: string;
  sha256: string;
  sizeBytes: number;
  /** release-please changelog, markdown. */
  notes: string;
  publishedAt: string;
  releaseUrl: string;
  kind: ReleaseKind;
  /** The release whose assets hold the APK (`tag` itself for an APK
   * release). */
  apkTag: string;
};

/** Which of the files CI attaches are on GitHub now: `metri-<version>.apk`,
 * its `.apk.sha256` and `release.json`. An OTA release carries
 * `release.json` only. */
export type ReleaseFiles = {
  apk: boolean;
  checksum: boolean;
  manifest: boolean;
};

/** `release.json` against the webhook's own check: `unchecked` until it is
 * attached, `unreadable` when GitHub didn't serve it (or the APK release it
 * points at). */
export type ManifestCheck = "valid" | "invalid" | "unreadable" | "unchecked";

/** What a readable `release.json` declares, even one that fails the check. */
export type DeclaredRelease = Pick<
  Manifest,
  "kind" | "apkTag" | "runtimeVersion"
>;

/** One `metri-v*` release as GitHub has it right now. */
export type GithubReleaseStatus = {
  tag: string;
  version: string;
  publishedAt: string;
  /** Pre-releases are never announced (`fetchReleaseByTag` refuses them). */
  prerelease: boolean;
  releaseUrl: string;
  files: ReleaseFiles;
  manifest: ManifestCheck;
  /** Null until `release.json` is attached and readable. */
  declared: DeclaredRelease | null;
};
