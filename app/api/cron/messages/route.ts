import * as Sentry from "@sentry/nextjs";
import { NextResponse } from "next/server";

import { isCronRequest } from "@/lib/cron";
import { event } from "@/lib/log/logger";
import { runDueMessages } from "@/lib/messages/send";

export const maxDuration = 300;

/** Stop short of the function's 300 s; tomorrow's run picks up the rest. */
const BUDGET_MS = 270_000;

/**
 * GET /api/cron/messages: sends the admin's messages that are due today and
 * goes on with any a quota or a failure cut short. Once a day (`vercel.json`),
 * the most a Hobby cron runs, and Resend's batch endpoint takes no schedule: a
 * message is scheduled by day, never by hour.
 */
export const GET = async (req: Request) => {
  if (!isCronRequest(req))
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  try {
    return NextResponse.json({
      ok: true,
      ...(await runDueMessages(BUDGET_MS)),
    });
  } catch (error) {
    event.error("message.cron-failed", { error });
    Sentry.captureException(error);
    return NextResponse.json({ error: "messages_failed" }, { status: 500 });
  }
};
