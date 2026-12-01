import "server-only";

import { eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

import { tags } from "@/lib/cache/tags";
import { db } from "@/lib/db";
import { favorite } from "@/lib/db/schema";
import type { FavoriteItemType } from "@/lib/favorites/actions";

export type FavoriteRow = {
  itemType: FavoriteItemType;
  itemId: string;
};

/** An account's pinned items, oldest first. Cached per user and tagged
 * `favorites:<userId>` — `toggleFavorite` calls `updateTag` on the same tag,
 * so a pin is visible on the very next read. `userId` is a parameter, not
 * read from the session inside: a `use cache` function can't touch
 * `headers()`. Server-only: callers pass the session's id.
 *
 * A failed query throws inside the cache scope, so it is never cached: an
 * empty list kept for hours would read as "nothing pinned", and the browser
 * (`useFavoriteIds`) keeps what it had when the read fails instead. */
export const loadFavorites = async (userId: string): Promise<FavoriteRow[]> => {
  "use cache";
  cacheTag(tags.favorites(userId));
  cacheLife("hours");
  const rows = await db
    .select({ itemType: favorite.itemType, itemId: favorite.itemId })
    .from(favorite)
    .where(eq(favorite.userId, userId))
    .orderBy(favorite.createdAt);
  return rows.map((r) => ({
    itemType: r.itemType as FavoriteItemType,
    itemId: r.itemId,
  }));
};
