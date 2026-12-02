/**
 * A release's highlights for the release email: a few clean lines out of a
 * release-please changelog, which runs to dozens of `* **scope:** subject
 * ([sha](url))` bullets. Pure and plain text: the template escapes and
 * styles it.
 *
 * Picks the first `features` "Features" bullets, then "Bug Fixes" while
 * there is room, then more features if fixes ran out, up to `max` lines.
 * Every top-level bullet in the notes counts towards `total`, so the email
 * can say how many it left out.
 */

export type HighlightGroup = "feature" | "fix";

export type Highlight = {
  group: HighlightGroup;
  /** The conventional-commit scope, capitalised ("Calculators"), or null. */
  scope: string | null;
  /** The subject, capitalised, without links, code ticks or commit refs. */
  text: string;
};

export type Highlights = { items: Highlight[]; total: number };

const HEADING_RE = /^#{1,6}\s+(.*)$/;
/** A top-level bullet; indented ones are details of the bullet above. */
const BULLET_RE = /^[*-]\s+(.*)$/;
// `([abc1234](https://…/commit/abc1234))`, and release-please's
// `, closes [#12](…)` after it.
const COMMIT_REF_RE = /\s*\(\[[0-9a-f]{7,40}\]\([^)]*\)\)/g;
const CLOSES_RE = /,?\s*closes\s+.*$/i;
const LINK_RE = /\[([^\]]+)\]\([^)]*\)/g;
const SCOPE_RE = /^\*\*([^*]+?)!?:\*\*\s*/;

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const groupOf = (heading: string): HighlightGroup | null =>
  /feature/i.test(heading) ? "feature" : /fix/i.test(heading) ? "fix" : null;

/** One bullet as a reader sees it; null when nothing is left of it. */
const cleanBullet = (raw: string): Pick<Highlight, "scope" | "text"> | null => {
  const scoped = SCOPE_RE.exec(raw);
  const scope = scoped ? scoped[1].trim() : null;
  const text = (scoped ? raw.slice(scoped[0].length) : raw)
    .replace(COMMIT_REF_RE, "")
    .replace(CLOSES_RE, "")
    .replace(LINK_RE, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return null;
  return { scope: scope ? capitalise(scope) : null, text: capitalise(text) };
};

export const releaseHighlights = (
  markdown: string,
  { max = 6, features = 5 }: { max?: number; features?: number } = {},
): Highlights => {
  const groups: Record<HighlightGroup, Highlight[]> = { feature: [], fix: [] };
  let group: HighlightGroup | null = null;
  let total = 0;
  for (const line of markdown.replace(/\r\n?/g, "\n").split("\n")) {
    const heading = HEADING_RE.exec(line);
    if (heading) {
      group = groupOf(heading[1]);
      continue;
    }
    const bullet = BULLET_RE.exec(line);
    if (!bullet) continue;
    total++;
    const clean = group ? cleanBullet(bullet[1]) : null;
    if (group && clean) groups[group].push({ group, ...clean });
  }

  // Two commits with one subject (a regenerated file, say) read as one line.
  const seen = new Set<string>();
  const items: Highlight[] = [];
  const take = (from: Highlight[], limit: number) => {
    for (const item of from) {
      if (items.length >= limit) return;
      const key = item.text.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      items.push(item);
    }
  };
  take(groups.feature, Math.min(features, max));
  take(groups.fix, max);
  take(groups.feature, max);
  // Features first, then fixes, whatever order the room was found in.
  items.sort((a, b) =>
    a.group === b.group ? 0 : a.group === "feature" ? -1 : 1,
  );
  return { items, total };
};
