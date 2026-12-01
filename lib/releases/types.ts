/** `publishedAt` is an ISO string so it survives `use cache` serialization. */
export type AppRelease = {
  version: string;
  tag: string;
  runtimeVersion: string;
  /** Versioned asset URL — stable per release, never replaced in place. */
  apkUrl: string;
  sha256: string;
  sizeBytes: number;
  /** release-please changelog, markdown. */
  notes: string;
  publishedAt: string;
  releaseUrl: string;
};

/** Which of the three files CI attaches to a release are on GitHub now:
 * `metri-<version>.apk`, its `.apk.sha256` and `release.json`. */
export type ReleaseFiles = {
  apk: boolean;
  checksum: boolean;
  manifest: boolean;
};

/** `release.json` against the webhook's own cross-check: `unchecked` until
 * all three files are attached, `unreadable` when the download failed. */
export type ManifestCheck = "valid" | "invalid" | "unreadable" | "unchecked";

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
};
