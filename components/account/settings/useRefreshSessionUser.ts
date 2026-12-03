"use client";

import { useSession } from "@/lib/auth/client";

/**
 * Re-read the signed-in user past Better Auth's cookie cache (five minutes in
 * `lib/auth/server.ts`). A settings action writes `user` straight to the
 * database, so without this the header's avatar keeps the old photo until the
 * cache expires; the uncached read also re-seeds the cookie with the new row.
 */
export const useRefreshSessionUser = (): (() => Promise<void>) => {
  const { refetch } = useSession();
  return () =>
    refetch({ query: { disableCookieCache: true } }).catch(() => undefined);
};
