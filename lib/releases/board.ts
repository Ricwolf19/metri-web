import "server-only";

import { event } from "@/lib/log/logger";

import { fetchRecentReleases } from "./github";
import {
  BOARD_RELEASES,
  type BoardRelease,
  describeReleases,
  type SiteStatus,
  siteStatus,
} from "./state";
import { getLatestRelease, readStoredReleases } from "./store";
import type { AppRelease } from "./types";

export type ReleaseBoard = {
  /** What visitors get now: `getLatestRelease`, the cached read behind the
   * download page and `/api/latest-version`. */
  served: AppRelease | null;
  site: SiteStatus;
  /** Newest first; null when GitHub didn't answer. */
  releases: BoardRelease[] | null;
  /** False when `app_release` couldn't be read (stored and email unknown). */
  dbAnswered: boolean;
};

const readStored = async (tags: string[]) => {
  try {
    return await readStoredReleases(tags);
  } catch (error) {
    event.warn("release.board-db-failed", { error });
    return null;
  }
};

/**
 * Everything `/admin/releases` shows. GitHub's newest releases and their
 * `app_release` rows are read live on every call; what the site serves is
 * on purpose the cached read, since that is what visitors get. Never
 * throws: each source degrades on its own.
 */
export const readReleaseBoard = async (): Promise<ReleaseBoard> => {
  const [served, github] = await Promise.all([
    getLatestRelease(),
    fetchRecentReleases(BOARD_RELEASES),
  ]);
  const stored = github ? await readStored(github.map((r) => r.tag)) : null;
  return {
    served,
    site: siteStatus(served, github),
    releases: github ? describeReleases(github, stored) : null,
    dbAnswered: !github || stored !== null,
  };
};
