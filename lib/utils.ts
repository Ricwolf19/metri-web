import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind classes with conflict resolution (shadcn convention). */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

/** Whether `value` is one of an `as const` id list: the guard for an id that
 * arrives untyped (an MDX prop, a stored or posted string). */
export const isOneOf = <T extends string>(
  values: readonly T[],
  value: unknown,
): value is T =>
  typeof value === "string" && (values as readonly string[]).includes(value);

/** Absolute site URL. Used by metadata, sitemap, OG images, canonical links.
 * Tolerates a protocol-less env value (e.g. `www.metrifitness.com`) by prefixing
 * `https://` so `new URL(siteUrl)` in layout/auth never throws at build time. */
export const siteUrl = (() => {
  const raw = (process.env.NEXT_PUBLIC_APP_URL || "https://metrifitness.com")
    .trim()
    .replace(/\/$/, "");
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
})();

/** Build an absolute URL from a path (for canonical / OG / hreflang). */
export const absoluteUrl = (path = "") =>
  `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;

/** Ref callback that focuses its node once, as it mounts: for a message that
 * replaces the control just pressed (a form's "sent" state), so focus lands on
 * the news instead of dropping to <body>. Give the node `tabIndex={-1}`. A
 * module-level function, so React sees one stable ref and never re-runs it. */
export const focusOnMount = (node: HTMLElement | null): void => {
  node?.focus();
};
