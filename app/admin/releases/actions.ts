"use server";

import * as Sentry from "@sentry/nextjs";
import { refresh } from "next/cache";

import { requireAdminActor } from "@/lib/admin/actor";
import { event } from "@/lib/log/logger";
import { TAG_RE } from "@/lib/releases/contract";
import { notifyRelease } from "@/lib/releases/notify";
import type { ResumeEmailResult } from "@/lib/releases/resume-outcome";

/**
 * Admin-only "Resume email" for one release, for when the webhook call
 * failed or the send stopped midway: exactly the release webhook's path
 * (`notifyRelease`), so the GitHub re-read, the `release.json` check, the
 * upsert, the cache expiry, the guard and the once-only, resumable email
 * behave as they do when CI calls it. The tag is the only input and must be
 * a release tag; everything stored is read from GitHub again. Never rejects
 * on its own: a throw is logged and answers `failed`. The page's
 * `maxDuration` is the send's budget.
 */
export const resumeReleaseEmail = async (
  tag: unknown,
): Promise<ResumeEmailResult> => {
  const actor = await requireAdminActor();
  if (!actor.ok) return actor;
  if (typeof tag !== "string" || !TAG_RE.test(tag))
    return { ok: false, reason: "bad_tag" };

  try {
    const outcome = await notifyRelease(tag);
    event.info("admin.release-email-resumed", {
      tag,
      by: actor.adminId,
      outcome,
    });
    return outcome;
  } catch (error) {
    event.error("admin.release-email-resume-failed", { tag, error });
    Sentry.captureException(error);
    return { ok: false, reason: "failed" };
  } finally {
    // The board re-reads GitHub and `app_release` in the same response.
    refresh();
  }
};
