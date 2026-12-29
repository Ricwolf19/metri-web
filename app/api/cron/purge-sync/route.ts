import * as Sentry from "@sentry/nextjs";
import { NextResponse } from "next/server";

import { isCronRequest } from "@/lib/cron";
import { event } from "@/lib/log/logger";
import {
  SYNC_PAUSED,
  SYNC_RESUMED_ON,
  tombstonePurgeHeld,
} from "@/lib/sync/paused";
import { purgeTombstones } from "@/lib/sync/store";

/**
 * GET /api/cron/purge-sync — daily tombstone purge, invoked by Vercel Cron
 * (see `vercel.json`), guarded by `isCronRequest`.
 *
 * PAUSED WITH SYNC (owner's call, 2026-12-01). The 90-day window is a correctness
 * bound: it assumes every device pulls within 90 days of a deletion. While
 * `SYNC_PAUSED` is true no device pulls at all, so purging would drop deletions a
 * second device never saw, and resuming sync would let those rows come back to
 * life from it. Nothing is pushed during the pause either, so tombstones do not
 * pile up. The cron still answers 200 (it is scheduled, not broken) and purges
 * nothing. Do not "fix" this into running: see `docs/sync.md`, "Before sync resumes".
 *
 * RESUMING: the purge must NOT come back the day sync does. Every tombstone written
 * before the pause has aged through it with no device pulling, so the first purge
 * after a plain flip would delete them before any device saw them. So it holds
 * until 90 days after `SYNC_RESUMED_ON`, the day set with the flip
 * (`tombstonePurgeHeld`), and with no such day it keeps holding.
 */
export const GET = async (req: Request) => {
  if (!isCronRequest(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  // No device pulls while sync is paused, and devices get the 90 days after it to
  // catch up: purging before then would lose deletions (above).
  if (tombstonePurgeHeld(new Date(), SYNC_PAUSED, SYNC_RESUMED_ON)) {
    event.info("sync.purge-skipped-paused", { resumedOn: SYNC_RESUMED_ON });
    return NextResponse.json({ ok: true, purged: 0, paused: true });
  }

  try {
    const purged = await purgeTombstones();
    event.info("sync.tombstones-purged", { purged });
    return NextResponse.json({ ok: true, purged });
  } catch (error) {
    event.error("sync.purge-failed", { error });
    Sentry.captureException(error);
    return NextResponse.json({ error: "purge_failed" }, { status: 500 });
  }
};
