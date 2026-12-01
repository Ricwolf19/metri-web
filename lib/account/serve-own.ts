import "server-only";

import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth/session";

/**
 * Build a `GET /api/me/*` handler: what `read` returns for the session's own
 * user, or `signedOut` for a visitor. The user comes from the session cookie
 * and nothing else (the handler takes no request at all), and the answer is
 * `private, no-store`, so no browser or CDN cache keeps one person's data.
 *
 * A reader that throws is never answered as `signedOut`: the handler fails,
 * Next answers 500 and the browser's `readOwn` (`lib/account/read-own.ts`,
 * which also says why these reads are GETs) resolves to null, which each page
 * treats as "couldn't read", never as "nothing there".
 */
export const serveOwn =
  <T>(read: (userId: string) => Promise<T>, signedOut: T) =>
  async (): Promise<NextResponse<T>> => {
    const session = await getSession();
    const body = session ? await read(session.user.id) : signedOut;
    return NextResponse.json(body, {
      headers: { "Cache-Control": "private, no-store" },
    });
  };
