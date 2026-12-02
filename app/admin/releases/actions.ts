"use server";

import * as Sentry from "@sentry/nextjs";
import { refresh } from "next/cache";

import { requireAdminActor } from "@/lib/admin/actor";
import { event } from "@/lib/log/logger";
import { TAG_RE } from "@/lib/releases/contract";
import { notifyRelease } from "@/lib/releases/notify";
import type { SyncReleaseResult } from "@/lib/releases/sync-outcome";

/**
 * Admin-only "Sync and send" for one release: exactly the release webhook's
 * path (`notifyRelease`), so the GitHub re-read, the `release.json` check, the
 * upsert, the cache expiry and the once-only, resumable email behave as they
 * do when CI calls it. The tag is the only input and must be a release tag;
 * everything stored is read from GitHub again. Never rejects on its own: a
 * throw is logged and answers `failed`. The page's `maxDuration` is the
 * send's budget.
 */
export const syncRelease = async (tag: unknown): Promise<SyncReleaseResult> => {
  const actor = await requireAdminActor();
  if (!actor.ok) return actor;
  if (typeof tag !== "string" || !TAG_RE.test(tag))
    return { ok: false, reason: "bad_tag" };

  try {
    const outcome = await notifyRelease(tag);
    event.info("admin.release-synced", { tag, by: actor.adminId, outcome });
    return outcome;
  } catch (error) {
    event.error("admin.release-sync-failed", { tag, error });
    Sentry.captureException(error);
    return { ok: false, reason: "failed" };
  } finally {
    // The board re-reads GitHub and `app_release` in the same response.
    refresh();
  }
};
