/**
 * The display name an account signs up with, checked on the server.
 *
 * Neither form caps or filters the name (the web form only requires it; the
 * app trims it and falls back to the email's local part), and Better Auth takes
 * any string. A sign-up form is a known spam relay: a bot signs a victim's
 * address up with an ad or an insult as the name and lets the site mail it to
 * them. The auth emails no longer carry the name at all; this keeps the junk
 * out of the database, the admin list and its CSV export as well.
 *
 * It is a filter for links, addresses and invisible characters, not a
 * profanity filter: a rude name made of plain words still passes.
 */

/** Longest name accepted, the same cap account settings applies when the name
 * is edited later, so a name taken at sign-up can always be saved again. */
export const DISPLAY_NAME_MAX = 100;

type NameProblem =
  | "empty"
  | "too_long"
  | "control"
  | "markup"
  | "email"
  | "link"
  | "formula";

export type NameCheck =
  | { ok: true; name: string }
  | { ok: false; problem: NameProblem };

/** C0 and C1 controls (newlines, tabs, NUL), zero-width space, word joiners,
 * the BOM, line and paragraph separators, and the bidi marks, embeddings,
 * overrides and isolates that make text read differently from how it is
 * stored. The zero-width joiner and non-joiner stay allowed: emoji sequences
 * and Persian or Indic names need them. */
const CONTROL_RE =
  /[\u0000-\u001F\u007F-\u009F\u200B\u200E\u200F\u2028\u2029\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/;

/** Angle brackets: no name needs them, and they are what markup is made of. */
const MARKUP_RE = /[<>]/;

const EMAIL_LIKE_RE = /[^\s@]+@[^\s@]+\.[^\s@]+/;

/** Endings a mail client turns into a link, or a spammer favours. Kept to
 * real top-level domains so "Dr. Smith" or "J.R.R. Tolkien" never match. */
const LINK_TLDS = `
  com net org info biz io co me ly gg tv cc ws to su ru cn tk ml ga cf gq pw
  top xyz site online shop store club live link click app dev vip win bet loan
  work icu buzz cyou sbs bond fun space website tech pro mobi eu uk us de fr it
  es nl pl tr br mx ar in id ph vn jp kr ca au ua
`
  .trim()
  .split(/\s+/)
  .join("|");

const LINK_RES = [
  // Any scheme: http://, https://, hxxp://, ftp://
  /[a-z][a-z0-9+.-]*:\/\//i,
  /(?:^|[^a-z0-9])www\d{0,3}\./i,
  // A host with a path: t.me/x, bit.ly/x
  /[a-z0-9-]+\.[a-z]{2,}\/\S/i,
  // A bare domain on a known ending: spam.com, deals.shop.xyz
  new RegExp(
    `(?:^|[^a-z0-9-])(?:[a-z0-9-]+\\.)*[a-z0-9-]{2,}\\.(?:${LINK_TLDS})(?![a-z0-9])`,
    "i",
  ),
];

/** A leading =, +, - or @ makes a spreadsheet read the cell as a formula when
 * the admin list is exported to CSV. No one's name starts with one. */
const FORMULA_RE = /^[=+\-@]/;

/** The local part of an address, which the app sends as the name when the
 * field is left empty. It belongs to the address owner, not to whoever filled
 * the form, so it skips the link checks ("ana.mx" is not an ad). */
const localPart = (email: unknown): string | null =>
  typeof email === "string"
    ? (email.trim().toLowerCase().split("@")[0] ?? null)
    : null;

/**
 * Trim and check a display name. Returns the trimmed name to store, or the
 * first problem found. `email` is the address it signs up with, if any.
 */
export const checkDisplayName = (raw: unknown, email?: unknown): NameCheck => {
  if (typeof raw !== "string") return { ok: false, problem: "empty" };
  const name = raw.trim();
  if (!name) return { ok: false, problem: "empty" };
  if (name.length > DISPLAY_NAME_MAX) return { ok: false, problem: "too_long" };
  if (CONTROL_RE.test(name)) return { ok: false, problem: "control" };
  if (MARKUP_RE.test(name)) return { ok: false, problem: "markup" };
  if (name.toLowerCase() === localPart(email)) return { ok: true, name };
  if (EMAIL_LIKE_RE.test(name)) return { ok: false, problem: "email" };
  if (LINK_RES.some((re) => re.test(name))) {
    return { ok: false, problem: "link" };
  }
  if (FORMULA_RE.test(name)) return { ok: false, problem: "formula" };
  return { ok: true, name };
};
