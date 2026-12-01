import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

import type TS from "typescript";
import { describe, expect, it } from "vitest";

import { EXPLAINER_IDS } from "@/lib/analytics/explainers";

// Every admin card and headline number explains itself (the ⓘ beside its
// title), and every explanation belongs to something on a page. The cards are
// found by parsing the dashboards' TSX rather than by regex: an opening tag's
// attributes hold arrow functions, so its first `>` is not where it ends.
// The compiler is loaded with Node's own require: through Vite's transform
// it takes seconds and warns about a source map the package doesn't ship.
const ts = createRequire(import.meta.url)("typescript") as typeof TS;

const ROOT = process.cwd();
const SCAN = [
  "app/admin",
  "components/admin/analytics",
  "components/admin/Overview.tsx",
];

const listTsx = (path: string): string[] => {
  const full = join(ROOT, path);
  if (full.endsWith(".tsx")) return [full];
  return readdirSync(full, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? listTsx(join(path, entry.name))
      : entry.name.endsWith(".tsx")
        ? [join(full, entry.name)]
        : [],
  );
};

const FILES = SCAN.flatMap(listTsx).map((file) => ({
  file: file.slice(ROOT.length + 1),
  source: ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  ),
}));

const walk = (node: TS.Node, visit: (node: TS.Node) => void) => {
  visit(node);
  node.forEachChild((child) => walk(child, visit));
};

/** The JSX elements named `tag`, opening or self-closing, in every file. */
const jsxUses = (tag: string) =>
  FILES.flatMap(({ file, source }) => {
    const found: { file: string; attributes: TS.JsxAttributes }[] = [];
    walk(source, (node) => {
      if (
        (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
        node.tagName.getText(source) === tag
      )
        found.push({ file, attributes: node.attributes });
    });
    return found;
  });

const hasAttribute = (attributes: TS.JsxAttributes, name: string) =>
  attributes.properties.some(
    (p) => ts.isJsxAttribute(p) && p.name.getText() === name,
  );

const ID = /^(overview|behavior|heatmaps|traffic|search|errors)\./;

/** Every string literal in the scanned files that names an explainer. */
const named = new Set(
  FILES.flatMap(({ source }) => {
    const ids: string[] = [];
    walk(source, (node) => {
      if (ts.isStringLiteral(node) && ID.test(node.text)) ids.push(node.text);
    });
    return ids;
  }),
);

describe("admin explainers in use", () => {
  it.each(["Card", "SourceCard", "DbCard", "Pulse"])(
    "every <%s> on a dashboard names its explainer",
    (tag) => {
      for (const { file, attributes } of jsxUses(tag))
        expect(hasAttribute(attributes, "info"), `${file}: <${tag}>`).toBe(
          true,
        );
    },
  );

  it("finds the dashboards, not an empty folder", () => {
    expect(jsxUses("SourceCard").length).toBeGreaterThanOrEqual(20);
    expect(jsxUses("StatGrid").length).toBeGreaterThanOrEqual(6);
  });

  it("names only explainers that exist", () => {
    for (const id of named) expect(EXPLAINER_IDS).toContain(id);
  });

  it("uses every explainer somewhere", () => {
    for (const id of EXPLAINER_IDS)
      expect(named.has(id), `${id} is not used by any card`).toBe(true);
  });
});
