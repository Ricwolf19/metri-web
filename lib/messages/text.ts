/**
 * The little markup a message's body takes, read into blocks the email and its
 * plain-text part both draw: a blank line starts a paragraph, lines opening
 * with "- " are a list, `**bold**`, and `[words](https://…)` or a site path
 * (`/programs`). Anything else is text as typed: no HTML gets through.
 */

export type Inline =
  | { type: "text"; text: string }
  | { type: "bold"; text: string }
  | { type: "link"; text: string; href: string };

export type Block =
  | { type: "paragraph"; content: Inline[] }
  | { type: "list"; items: Inline[][] };

/** A link an email may carry: https, or a path on this site. */
export const isMessageLink = (href: string): boolean => {
  // Not `//host` nor `/\\host`, which a browser reads as another site.
  if (/^\/(?![/\\])\S*$/.test(href)) return true;
  try {
    return new URL(href).protocol === "https:";
  } catch {
    return false;
  }
};

const INLINE = /\*\*([^*\n]+)\*\*|\[([^\]\n]+)\]\(([^)\s]+)\)/g;

const parseInline = (text: string): Inline[] => {
  const out: Inline[] = [];
  let at = 0;
  for (const m of text.matchAll(INLINE)) {
    const [whole, bold, label, href] = m;
    // A link that isn't one stays as typed, so the preview shows the mistake.
    if (href && !isMessageLink(href)) continue;
    if (m.index > at) out.push({ type: "text", text: text.slice(at, m.index) });
    out.push(
      bold ? { type: "bold", text: bold } : { type: "link", text: label, href },
    );
    at = m.index + whole.length;
  }
  if (at < text.length) out.push({ type: "text", text: text.slice(at) });
  return out;
};

export const parseBody = (body: string): Block[] =>
  body
    .replace(/\r\n?/g, "\n")
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .flatMap((chunk) => {
      const blocks: Block[] = [];
      for (const line of chunk.split("\n")) {
        const item = /^\s*[-•]\s+(.*)$/.exec(line)?.[1];
        const last = blocks.at(-1);
        if (item !== undefined) {
          if (last?.type === "list") last.items.push(parseInline(item));
          else blocks.push({ type: "list", items: [parseInline(item)] });
        } else if (last?.type === "paragraph") {
          last.content.push(...parseInline(` ${line.trim()}`));
        } else {
          blocks.push({ type: "paragraph", content: parseInline(line.trim()) });
        }
      }
      return blocks;
    });
