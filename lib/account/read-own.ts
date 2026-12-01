/**
 * Read one of the signed-in account's own GET routes (`app/api/me/*`): the
 * user comes from the session cookie, never from the request, and the answer
 * is `private, no-store`.
 *
 * This is how a client component reads account data on page load (calculator
 * prefill, the roadmap, pinned favorites), never a server action. An action
 * is a POST to the page's own URL, and a prerendered page answers a POST that
 * arrives without its `next-action` header with 405 (Sentry METRI-WEB-B); an
 * action's id changes with every deploy, so a tab opened before one calls an
 * id the server no longer knows; and the client runs actions one at a time,
 * so a read on load would hold back the person's first click.
 *
 * Best-effort by contract: a network error, an abort, a non-2xx answer or a
 * body that isn't JSON all resolve to null. It never rejects, so a caller can
 * `void` it. Ask only once `useSession` says someone is signed in (the header
 * reads the same session, so deciding costs no request): a visitor never
 * sends one.
 */
export const readOwn = async <T>(
  path: string,
  signal?: AbortSignal,
): Promise<T | null> => {
  try {
    const res = await fetch(path, {
      headers: { accept: "application/json" },
      credentials: "same-origin",
      cache: "no-store",
      signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
};
