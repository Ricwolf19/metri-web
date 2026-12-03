import "server-only";

import { event } from "@/lib/log/logger";
import { mobileAppRepo } from "@/lib/site";

import { type Manifest, parseManifest, TAG_RE, versionOfTag } from "./contract";
import { type ListedRelease, newestStableTag } from "./guard";
import type {
  AppRelease,
  DeclaredRelease,
  GithubReleaseStatus,
  ManifestCheck,
  ReleaseFiles,
} from "./types";

/**
 * GitHub side of the release contract (`contract.ts`). The mobile repo's CI
 * attaches to every release-please release `metri-v<version>`:
 *
 *   APK release: metri-<version>.apk · metri-<version>.apk.sha256 · release.json
 *   OTA release: release.json (its APK is an earlier release's, `apkTag`)
 *
 * `release.json` is the only machine-readable source we trust; the release's
 * own metadata supplies the changelog (`body`) and the publish date. Nothing
 * here throws — every failure collapses into a typed reason for the caller.
 */

const API = mobileAppRepo.replace(
  "https://github.com/",
  "https://api.github.com/repos/",
);
const MANIFEST = "release.json";
const TIMEOUT_MS = 10_000;
/** Releases one list request reads: enough that the repo's other tags can't
 * crowd the newest `metri-v*` ones off the page. */
const LIST_PAGE = 30;
/** Release-please changelogs are a few KB; anything past this is not one. */
const MAX_NOTES = 50_000;

export type FetchFailure = "not_found" | "invalid" | "unavailable";
export type FetchResult =
  | { ok: true; release: AppRelease }
  | { ok: false; reason: FetchFailure };

type GithubAsset = { name: string; browser_download_url: string };
type GithubRelease = {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  body: string;
  published_at: string;
  assets: GithubAsset[];
};

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const parseGithubRelease = (raw: unknown): GithubRelease | null => {
  if (!isRecord(raw)) return null;
  const { tag_name, draft, prerelease, body, published_at, assets } = raw;
  if (
    typeof tag_name !== "string" ||
    typeof draft !== "boolean" ||
    typeof prerelease !== "boolean" ||
    typeof published_at !== "string" ||
    !Array.isArray(assets)
  ) {
    return null;
  }
  return {
    tag_name,
    draft,
    prerelease,
    body: typeof body === "string" ? body : "",
    published_at,
    assets: assets.flatMap((a) =>
      isRecord(a) &&
      typeof a.name === "string" &&
      typeof a.browser_download_url === "string"
        ? [{ name: a.name, browser_download_url: a.browser_download_url }]
        : [],
    ),
  };
};

const hasAsset = (release: GithubRelease, name: string) =>
  release.assets.some((a) => a.name === name);

/** The stored shape: the manifest plus what the GitHub release supplies. The
 * download URL is built from `apkTag`, never taken from the API. */
const toAppRelease = (
  manifest: Manifest,
  release: GithubRelease,
): AppRelease | null => {
  const publishedAt = new Date(release.published_at);
  if (Number.isNaN(publishedAt.getTime())) return null;
  return {
    version: manifest.version,
    tag: manifest.tag,
    runtimeVersion: manifest.runtimeVersion,
    apkUrl: `${mobileAppRepo}/releases/download/${manifest.apkTag}/${manifest.apk}`,
    sha256: manifest.sha256,
    sizeBytes: manifest.sizeBytes,
    notes: release.body.slice(0, MAX_NOTES),
    publishedAt: publishedAt.toISOString(),
    releaseUrl: `${mobileAppRepo}/releases/tag/${manifest.tag}`,
    kind: manifest.kind,
    apkTag: manifest.apkTag,
  };
};

/**
 * Public repo, so a token is optional: without one every API call shares
 * GitHub's 60 an hour per IP, which the admin board (a list read on every
 * visit) can run through. `GITHUB_TOKEN` (server-only, any token that can
 * read public repos) lifts that to 5,000. Sent to `api.github.com` only,
 * never with an asset download, whose redirect leaves GitHub.
 */
const apiHeaders = (): Record<string, string> => {
  const token = process.env.GITHUB_TOKEN?.trim();
  return {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "metrifitness.com",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

type Json = { status: "ok"; body: unknown } | { status: FetchFailure };

const getJson = async (url: string, init: RequestInit): Promise<Json> => {
  try {
    const res = await fetch(url, {
      ...init,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.status === 404) return { status: "not_found" };
    if (!res.ok) {
      event.warn("release.github-http", { url, status: res.status });
      return { status: "unavailable" };
    }
    return { status: "ok", body: await res.json() };
  } catch (error) {
    // A body that is not JSON lands here too — treat it as unreachable
    // rather than invalid: the manifest might just be mid-upload.
    event.warn("release.github-fetch-failed", { url, error });
    return { status: "unavailable" };
  }
};

/** A stable release by tag, or why not: drafts and pre-releases are
 * `not_found`, since only a stable release is announced. */
type FindRelease = (tag: string) => Promise<GithubRelease | FetchFailure>;

const fetchStableRelease: FindRelease = async (tag) => {
  if (!TAG_RE.test(tag)) return "invalid";
  const res = await getJson(`${API}/releases/tags/${tag}`, {
    headers: apiHeaders(),
    cache: "no-store",
  });
  if (res.status !== "ok") return res.status;
  const release = parseGithubRelease(res.body);
  if (!release) return "invalid";
  if (release.draft || release.prerelease || release.tag_name !== tag) {
    return "not_found";
  }
  return release;
};

type ManifestRead =
  | { ok: true; manifest: Manifest }
  | { ok: false; reason: FetchFailure };

/** Download and parse the release's `release.json` asset. The URL must be
 * exactly the known repo's asset for THIS tag — never a URL the API response
 * merely points at (SSRF guard, and it pins the manifest to its release). */
const readManifest = async (release: GithubRelease): Promise<ManifestRead> => {
  const asset = release.assets.find((a) => a.name === MANIFEST);
  if (!asset) return { ok: false, reason: "not_found" };
  const expected = `${mobileAppRepo}/releases/download/${release.tag_name}/${MANIFEST}`;
  if (asset.browser_download_url !== expected) {
    return { ok: false, reason: "invalid" };
  }
  const res = await getJson(expected, {
    headers: { "User-Agent": "metrifitness.com" },
    cache: "no-store",
  });
  if (res.status !== "ok") return { ok: false, reason: res.status };
  const manifest = parseManifest(res.body, release.tag_name);
  if (!manifest) {
    event.warn("release.manifest-invalid", { tag: release.tag_name });
    return { ok: false, reason: "invalid" };
  }
  return { ok: true, manifest };
};

/**
 * Is the APK the manifest names really there? An APK release must carry it.
 * An OTA release's lives on `apkTag`'s release, which must be a stable APK
 * release carrying it, whose own `release.json` describes the same file on
 * the same runtime. A missing or mismatched APK release makes the OTA
 * release `invalid`; only GitHub not answering stays `unavailable`.
 */
const checkApk = async (
  manifest: Manifest,
  release: GithubRelease,
  find: FindRelease,
): Promise<FetchFailure | null> => {
  if (manifest.kind === "apk")
    return hasAsset(release, manifest.apk) ? null : "invalid";
  const base = await find(manifest.apkTag);
  if (typeof base === "string")
    return base === "unavailable" ? base : "invalid";
  const read = await readManifest(base);
  if (!read.ok) return read.reason === "unavailable" ? read.reason : "invalid";
  const apk = read.manifest;
  const same =
    apk.kind === "apk" &&
    apk.apk === manifest.apk &&
    hasAsset(base, apk.apk) &&
    apk.runtimeVersion === manifest.runtimeVersion &&
    apk.sha256 === manifest.sha256 &&
    apk.sizeBytes === manifest.sizeBytes;
  if (!same) {
    event.warn("release.ota-apk-mismatch", {
      tag: manifest.tag,
      apkTag: manifest.apkTag,
    });
    return "invalid";
  }
  return null;
};

type Inspection = {
  result: FetchResult;
  /** What `release.json` declares when it could be read at all. */
  declared: DeclaredRelease | null;
};

/** `release.json` and the APK it points at, the webhook's whole check. */
const inspectRelease = async (
  release: GithubRelease,
  find: FindRelease,
): Promise<Inspection> => {
  const read = await readManifest(release);
  if (!read.ok) return { result: read, declared: null };
  const { manifest } = read;
  const declared: DeclaredRelease = {
    kind: manifest.kind,
    apkTag: manifest.apkTag,
    runtimeVersion: manifest.runtimeVersion,
  };
  const failure = await checkApk(manifest, release, find);
  if (failure) return { result: { ok: false, reason: failure }, declared };
  const built = toAppRelease(manifest, release);
  return {
    result: built
      ? { ok: true, release: built }
      : { ok: false, reason: "invalid" },
    declared,
  };
};

/** One release by tag — what the notify webhook stores. Drafts and
 * pre-releases are `not_found`: only a stable release is announced. */
export const fetchReleaseByTag = async (tag: string): Promise<FetchResult> => {
  const release = await fetchStableRelease(tag);
  if (typeof release === "string") return { ok: false, reason: release };
  return (await inspectRelease(release, fetchStableRelease)).result;
};

const listReleases = async (
  perPage: number,
  init: RequestInit,
): Promise<GithubRelease[] | null> => {
  const res = await getJson(`${API}/releases?per_page=${perPage}`, {
    headers: apiHeaders(),
    ...init,
  });
  if (res.status !== "ok" || !Array.isArray(res.body)) return null;
  return res.body.flatMap((raw) => {
    const release = parseGithubRelease(raw);
    return release ? [release] : [];
  });
};

/** Look a tag up in releases already read before asking GitHub again: the
 * APK release an OTA release points at is usually a few entries down. */
const findIn =
  (releases: GithubRelease[]): FindRelease =>
  async (tag) => {
    const listed = releases.find((r) => r.tag_name === tag);
    if (!listed) return fetchStableRelease(tag);
    return listed.draft || listed.prerelease ? "not_found" : listed;
  };

const isStable = (r: GithubRelease) =>
  !r.draft && !r.prerelease && TAG_RE.test(r.tag_name);

/**
 * Newest stable release that carries a `release.json` — the fallback for an
 * empty `app_release` table (first deploy, or a DB outage). Older releases cut
 * before the manifest existed are skipped, not errors.
 */
export const fetchLatestFromGithub = async (): Promise<AppRelease | null> => {
  const releases = await listReleases(10, {});
  const candidate = releases?.find((r) => isStable(r) && hasAsset(r, MANIFEST));
  if (!releases || !candidate) return null;
  const { result } = await inspectRelease(candidate, findIn(releases));
  return result.ok ? result.release : null;
};

const toListed = (release: GithubRelease): ListedRelease => ({
  tag: release.tag_name,
  publishedAt: release.published_at,
  draft: release.draft,
  prerelease: release.prerelease,
});

/** GitHub's newest stable `metri-v*` release tag, read live for the email
 * guard (`emailHold`); null when GitHub didn't answer. */
export const fetchNewestStableTag = async (): Promise<string | null> => {
  const releases = await listReleases(LIST_PAGE, { cache: "no-store" });
  return releases ? newestStableTag(releases.map(toListed)) : null;
};

/** The webhook's own check on a release, as the admin board reports it. */
const checkManifest = async (
  release: GithubRelease,
  find: FindRelease,
): Promise<Pick<GithubReleaseStatus, "manifest" | "declared">> => {
  const { result, declared } = await inspectRelease(release, find);
  const manifest: ManifestCheck = result.ok
    ? "valid"
    : result.reason === "invalid"
      ? "invalid"
      : "unreadable";
  return { manifest, declared };
};

const checkRelease = async (
  release: GithubRelease,
  version: string,
  find: FindRelease,
): Promise<GithubReleaseStatus> => {
  const files: ReleaseFiles = {
    apk: hasAsset(release, `metri-${version}.apk`),
    checksum: hasAsset(release, `metri-${version}.apk.sha256`),
    manifest: hasAsset(release, MANIFEST),
  };
  return {
    tag: release.tag_name,
    version,
    publishedAt: release.published_at,
    prerelease: release.prerelease,
    releaseUrl: `${mobileAppRepo}/releases/tag/${release.tag_name}`,
    files,
    // CI attaches release.json last (an APK release) or alone (an OTA one),
    // so once it is there the release is as complete as it gets.
    ...(files.manifest
      ? await checkManifest(release, find)
      : { manifest: "unchecked", declared: null }),
  };
};

export type RecentReleases = {
  /** Newest first. */
  releases: GithubReleaseStatus[];
  /** `newestStableTag` of the same list: the release the guard emails. */
  newestTag: string | null;
};

/**
 * The newest `limit` `metri-v*` releases as GitHub has them now, newest
 * first: which files each carries and, once `release.json` is attached,
 * whether it passes the webhook's check and what it declares. Never cached
 * (the admin board reads it to see what CI has attached so far). Drafts are
 * left out, pre-releases kept and flagged. Null when GitHub didn't answer.
 */
export const fetchRecentReleases = async (
  limit: number,
): Promise<RecentReleases | null> => {
  const releases = await listReleases(LIST_PAGE, { cache: "no-store" });
  if (!releases) return null;
  const recent = releases
    .flatMap((r) => {
      const version = r.draft ? null : versionOfTag(r.tag_name);
      return version ? [{ release: r, version }] : [];
    })
    .sort(
      (a, b) =>
        (Date.parse(b.release.published_at) || 0) -
        (Date.parse(a.release.published_at) || 0),
    )
    .slice(0, limit);
  const find = findIn(releases);
  return {
    releases: await Promise.all(
      recent.map((r) => checkRelease(r.release, r.version, find)),
    ),
    newestTag: newestStableTag(releases.map(toListed)),
  };
};
