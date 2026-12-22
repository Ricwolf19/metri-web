/**
 * A small in-memory cache for one warm instance: entries live `ttlMs`, and
 * past `max` the oldest goes first (a `Map` keeps insertion order). A cold
 * start just misses; nothing depends on a hit. Pure apart from the clock,
 * which a test passes in.
 */
export const createTtlCache = <V>({
  ttlMs,
  max,
  now = Date.now,
}: {
  ttlMs: number;
  max: number;
  now?: () => number;
}) => {
  const entries = new Map<string, { value: V; expiresAt: number }>();
  return {
    get: (key: string): V | undefined => {
      const hit = entries.get(key);
      if (!hit) return undefined;
      if (now() >= hit.expiresAt) {
        entries.delete(key);
        return undefined;
      }
      return hit.value;
    },
    set: (key: string, value: V): void => {
      entries.delete(key);
      if (entries.size >= max) {
        const oldest = entries.keys().next().value;
        if (oldest !== undefined) entries.delete(oldest);
      }
      entries.set(key, { value, expiresAt: now() + ttlMs });
    },
  };
};
