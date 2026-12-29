/**
 * The release contract with the app's CI (app `scripts/release/`), as far as
 * it can be checked without GitHub: the tag shape, how versions compare and
 * what `release.json` may say. Pure, so the parsing is tested on its own;
 * `github.ts` adds what needs the releases themselves (the assets).
 *
 * `release.json` = `{ version, tag, runtimeVersion, apk, sha256, sizeBytes,
 * kind, apkTag }`. Keys are added, never renamed: a release from before
 * `kind` and `apkTag` existed is an APK release whose APK is its own.
 */

/** `metri-v1.12.0`, optionally with a semver pre-release suffix. Also guards
 * the tag before it is interpolated into a GitHub URL path. */
export const TAG_RE = /^metri-v(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/;
const SHA256_RE = /^[a-f0-9]{64}$/;

/** `apk`: a new build, its APK attached to the release. `ota`: an
 * over-the-air update on the runtime of an earlier APK release (`apkTag`),
 * which installs and then takes the update on first launch. The app's CI
 * decides which from the runtime fingerprint, never a person. */
export type ReleaseKind = "apk" | "ota";

export const versionOfTag = (tag: string): string | null =>
  TAG_RE.exec(tag)?.[1] ?? null;

/** The APK file the contract names after a version. */
export const apkFileName = (version: string): string => `metri-${version}.apk`;

/** The version of the APK a release links: its own, or for an OTA release
 * the `apkTag` release's (what the file is named after). */
export const apkVersionOf = (release: {
  version: string;
  apkTag: string;
}): string => versionOfTag(release.apkTag) ?? release.version;

const NUMERIC_RE = /^\d+$/;

const comparePart = (a: string, b: string): number => {
  const an = NUMERIC_RE.test(a);
  const bn = NUMERIC_RE.test(b);
  if (an && bn) return Number(a) - Number(b);
  if (an !== bn) return an ? -1 : 1;
  return a < b ? -1 : a > b ? 1 : 0;
};

/**
 * Semver precedence of two `TAG_RE` versions: negative when `a` is older,
 * positive when newer, 0 when equal. A pre-release sorts before its release
 * (`1.2.0-beta.1` < `1.2.0`), identifiers compare numerically when both are
 * numbers.
 */
export const compareVersions = (a: string, b: string): number => {
  const [coreA, ...preA] = a.split("-");
  const [coreB, ...preB] = b.split("-");
  const numsA = coreA.split(".").map(Number);
  const numsB = coreB.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    const diff = (numsA[i] ?? 0) - (numsB[i] ?? 0);
    if (diff !== 0) return Math.sign(diff);
  }
  const idsA = preA.length ? preA.join("-").split(".") : [];
  const idsB = preB.length ? preB.join("-").split(".") : [];
  if (idsA.length === 0 || idsB.length === 0)
    return Math.sign(idsB.length - idsA.length);
  for (let i = 0; i < Math.max(idsA.length, idsB.length); i++) {
    if (idsA[i] === undefined) return -1;
    if (idsB[i] === undefined) return 1;
    const diff = comparePart(idsA[i], idsB[i]);
    if (diff !== 0) return Math.sign(diff);
  }
  return 0;
};

/** `release.json` once it passed `parseManifest`, with the contract's
 * defaults filled in (`kind` "apk", `apkTag` the release's own tag). */
export type Manifest = {
  version: string;
  tag: string;
  runtimeVersion: string;
  /** `metri-<version of apkTag>.apk`, attached to the `apkTag` release. */
  apk: string;
  sha256: string;
  sizeBytes: number;
  kind: ReleaseKind;
  /** The release whose assets hold `apk`: the release itself for an APK
   * release, the earlier APK release on the same runtime for an OTA one. */
  apkTag: string;
};

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const parseKind = (raw: unknown): ReleaseKind | null =>
  raw === undefined || raw === "apk" ? "apk" : raw === "ota" ? "ota" : null;

/**
 * `release.json` checked against the tag of the release it is attached to:
 * every field the contract names, and the APK it points at. An APK release
 * names its own APK; an OTA release names an EARLIER release's
 * (`metri-<that version>.apk`). Null when anything fails. Whether that APK is
 * really attached to `apkTag`'s release is GitHub's side (`github.ts`).
 */
export const parseManifest = (
  raw: unknown,
  releaseTag: string,
): Manifest | null => {
  if (!isRecord(raw)) return null;
  const { version, tag, runtimeVersion, apk, sha256, sizeBytes } = raw;
  const tagVersion = versionOfTag(releaseTag);
  const kind = parseKind(raw.kind);
  const apkTag = raw.apkTag === undefined ? releaseTag : raw.apkTag;
  if (
    !tagVersion ||
    tag !== releaseTag ||
    version !== tagVersion ||
    kind === null ||
    typeof apkTag !== "string" ||
    typeof runtimeVersion !== "string" ||
    runtimeVersion.length === 0 ||
    runtimeVersion.length > 256 ||
    typeof sha256 !== "string" ||
    !SHA256_RE.test(sha256.toLowerCase()) ||
    typeof sizeBytes !== "number" ||
    !Number.isSafeInteger(sizeBytes) ||
    sizeBytes <= 0
  ) {
    return null;
  }
  const apkVersion = versionOfTag(apkTag);
  if (!apkVersion) return null;
  // An APK release's APK is its own; an OTA release's belongs to an earlier
  // release (its update rides that build's runtime).
  const pointsRight =
    kind === "apk"
      ? apkTag === releaseTag
      : compareVersions(apkVersion, tagVersion) < 0;
  // The contract names the file after the version, so the link always
  // matches the build it describes.
  if (!pointsRight || apk !== apkFileName(apkVersion)) return null;

  return {
    version: tagVersion,
    tag: releaseTag,
    runtimeVersion,
    apk,
    sha256: sha256.toLowerCase(),
    sizeBytes,
    kind,
    apkTag,
  };
};
