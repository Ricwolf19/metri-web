/**
 * Minimal markdown → HTML for release-please changelogs (the Download page's
 * notes; the release email shows `releaseHighlights` instead). Covers what
 * release-please emits — headings, `*`/`-` bullet lists (nesting flattened),
 * paragraphs, `[links](https://…)`, `**bold**` and `` `code` `` — and nothing
 * else. Every element can carry an inline style from `styles`, for surfaces
 * that strip `<style>`.
 *
 * Safety: the whole source is HTML-escaped BEFORE any markup is added, so raw
 * HTML in the changelog renders as text; links are only produced for http(s)
 * URLs, which the escaping has already made attribute-safe.
 *
 * `links: false` keeps the link text and drops the URL, and removes the
 * trailing `([sha](commit))` reference release-please appends to each bullet:
 * a compare link and a commit link per line would be the largest tappable
 * things on a phone, and every one of them leads to GitHub instead of our
 * download.
 *
 * `versionHeading: false` drops release-please's `## [1.2.0](…) (date)` line,
 * for a surface that already says which version this is.
 */

type Styles = Partial<
  Record<"h2" | "h3" | "p" | "ul" | "li" | "a" | "code", string>
>;

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const attr = (style: string | undefined): string =>
  style ? ` style="${style}"` : "";

type Options = { links?: boolean; versionHeading?: boolean };

// `([abc1234](https://…/commit/abc1234))` at the end of a bullet.
const COMMIT_REF_RE = /\s*\(\[[0-9a-f]{7,40}\]\(https?:\/\/[^\s)]+\)\)\s*$/;
// The URL excludes `<`, `*` and backticks so the code/bold passes can never
// splice markup into an href.
const LINK_RE = /\[([^\]]+)\]\((https?:\/\/[^\s)<*`]+)\)/g;

const VERSION_HEADING_RE = /^\[?\d+\.\d+\.\d+/;

const inline = (text: string, styles: Styles, { links = true }: Options) =>
  escapeHtml(links ? text : text.replace(COMMIT_REF_RE, ""))
    .replace(/`([^`]+)`/g, `<code${attr(styles.code)}>$1</code>`)
    .replace(LINK_RE, links ? `<a href="$2"${attr(styles.a)}>$1</a>` : "$1")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

const HEADING_RE = /^(#{1,6})\s+(.*)$/;
const ITEM_RE = /^\s*[*-]\s+(.*)$/;

export const renderReleaseNotes = (
  markdown: string,
  styles: Styles = {},
  options: Options = {},
): string => {
  const out: string[] = [];
  let list: string[] = [];
  let paragraph: string[] = [];

  const flushList = () => {
    if (list.length === 0) return;
    const items = list.map((item) => `<li${attr(styles.li)}>${item}</li>`);
    out.push(`<ul${attr(styles.ul)}>${items.join("")}</ul>`);
    list = [];
  };
  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    out.push(`<p${attr(styles.p)}>${paragraph.join(" ")}</p>`);
    paragraph = [];
  };

  for (const line of markdown.replace(/\r\n?/g, "\n").split("\n")) {
    const heading = HEADING_RE.exec(line);
    const item = ITEM_RE.exec(line);
    if (heading) {
      flushList();
      flushParagraph();
      if (
        options.versionHeading === false &&
        VERSION_HEADING_RE.test(heading[2])
      )
        continue;
      // h1–h2 → h2 and h3+ → h3: the email already owns the page title.
      const level = heading[1].length <= 2 ? "h2" : "h3";
      out.push(
        `<${level}${attr(styles[level])}>${inline(heading[2], styles, options)}</${level}>`,
      );
    } else if (item) {
      flushParagraph();
      list.push(inline(item[1], styles, options));
    } else if (line.trim() === "") {
      flushList();
      flushParagraph();
    } else {
      flushList();
      paragraph.push(inline(line.trim(), styles, options));
    }
  }
  flushList();
  flushParagraph();
  return out.join("\n");
};
