import { serveOwn } from "@/lib/account/serve-own";
import { loadFavorites } from "@/lib/favorites/read";

/**
 * The signed-in account's pinned calculators and guides (`useFavoriteIds`):
 * empty for a visitor. Read by the browser on load so the index pages stay
 * static.
 */
export const GET = serveOwn(loadFavorites, []);
