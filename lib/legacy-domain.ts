/**
 * metri.info, the site's first domain. It stays attached to the project after
 * the move to metrifitness.com: installed app builds call its API (their
 * `API_URL` is fixed at build time), sent emails link to it, and search
 * engines learn the move from its redirects. So its pages move to `siteUrl`
 * (`proxy.ts`), its API and files keep answering where they are, and Better
 * Auth still trusts its origin (`lib/auth/server.ts`). It expires on 2027-06-13
 * unrenewed: this module goes before then (AGENTS.md, "The old domain").
 */
export const LEGACY_HOSTS: ReadonlySet<string> = new Set([
  "metri.info",
  "www.metri.info",
]);

export const LEGACY_ORIGINS = [...LEGACY_HOSTS].map(
  (host) => `https://${host}`,
);

/**
 * Where a page asked for on the old domain lives now: the same path and query
 * on `site`, or null to serve it as is. Null off the old domain, and null while
 * `site` is still the old domain, so the redirect switches on with the
 * `NEXT_PUBLIC_APP_URL` that names the new one and never points at a domain
 * the project doesn't serve yet.
 */
export const legacyTarget = (
  requested: Pick<URL, "hostname" | "pathname" | "search">,
  site: string,
): URL | null => {
  if (!LEGACY_HOSTS.has(requested.hostname)) return null;
  const target = new URL(site);
  if (LEGACY_HOSTS.has(target.hostname)) return null;
  return new URL(`${requested.pathname}${requested.search}`, target.origin);
};
