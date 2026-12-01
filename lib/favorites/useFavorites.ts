"use client";

import { useEffect, useState } from "react";

import { readOwn } from "@/lib/account/read-own";
import { useSession } from "@/lib/auth/client";
import type { FavoriteItemType } from "@/lib/favorites/actions";
import type { FavoriteRow } from "@/lib/favorites/read";

/** The route that serves the signed-in account's pins (`app/api/me`). */
const FAVORITES_PATH = "/api/me/favorites";

export type FavoriteIds = {
  ids: Set<string>;
  /** False until the session has resolved and the first fetch has landed, so
   * stars can show a loading state instead of reading as "not pinned". */
  ready: boolean;
};

/**
 * Client set of the current user's favorite ids for one item type. Seed it with
 * `initialIds` from the RSC parent so the stars paint filled on first render —
 * without it every navigation showed them empty until the round-trip resolved.
 * The mount refetch still runs (so unpinning elsewhere propagates), but it
 * confirms the seeded value instead of replacing it. Empty and ready for
 * anonymous visitors, who send no request. The read is `GET /api/me/favorites`
 * (`readOwn`, never a server action), and the DB read behind it is
 * server-cached.
 */
export const useFavoriteIds = (
  itemType: FavoriteItemType,
  initialIds: string[] = [],
): FavoriteIds => {
  const { data, isPending } = useSession();
  const [state, setState] = useState<FavoriteIds>(() => ({
    ids: new Set(initialIds),
    ready: initialIds.length > 0,
  }));

  useEffect(() => {
    // Never clobber the seeded set while the session is still resolving —
    // `data` is undefined mid-flight and would blank the stars.
    if (isPending) return;

    let active = true;
    if (!data) {
      void Promise.resolve().then(() => {
        if (active) setState({ ids: new Set(), ready: true });
      });
      return () => {
        active = false;
      };
    }
    const controller = new AbortController();
    void readOwn<FavoriteRow[]>(FAVORITES_PATH, controller.signal).then(
      (rows) => {
        if (controller.signal.aborted) return;
        // A failed read (offline, a server error) resolves to null: keep
        // whatever the server seeded and let the stars become interactive.
        setState((prev) =>
          rows
            ? {
                ids: new Set(
                  rows
                    .filter((r) => r.itemType === itemType)
                    .map((r) => r.itemId),
                ),
                ready: true,
              }
            : { ids: prev.ids, ready: true },
        );
      },
    );
    return () => controller.abort();
  }, [data, isPending, itemType]);

  return state;
};
