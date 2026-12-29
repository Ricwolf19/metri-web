import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

/**
 * The docs point at code and at each other instead of restating either, so a
 * pointer that leads nowhere is the way they rot. This holds every link, every
 * heading it names, every repo path in backticks, and the layout the root
 * guide describes ("Where a fact lives"): one `AGENTS.md`, at the root, whose
 * table leads to every doc in `docs/`.
 * A path after the word "app" is in the mobile repo and is left alone.
 */
const ROOT = fileURLToPath(new URL("..", import.meta.url));

const tracked = execFileSync(
  "git",
  ["ls-files", "--cached", "--others", "--exclude-standard"],
  { cwd: ROOT, encoding: "utf8" },
)
  .split("\n")
  .filter((file) => file && existsSync(join(ROOT, file)));

/** `ATTRIBUTION.md` is the app's file, copied with the app's own links. */
const DOCS = tracked.filter(
  (file) => file.endsWith(".md") && !file.startsWith("lib/foods/data/"),
);
const RECORDS = DOCS.filter((file) => file.startsWith("docs/adr/"));
/** Everything in `docs/` but the decision records, which the area docs cite. */
const LISTED = DOCS.filter(
  (file) => file.startsWith("docs/") && !RECORDS.includes(file),
);
const CODE = tracked.filter((file) => /\.(ts|tsx|mjs)$/.test(file));

const read = (file: string) => readFileSync(join(ROOT, file), "utf8");
const withoutFences = (text: string) => text.replace(/^```[\s\S]*?^```/gm, "");

/** GitHub's heading id. */
const slug = (heading: string) =>
  heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");

const headings = (file: string) =>
  [...withoutFences(read(file)).matchAll(/^#+ (.+)$/gm)].map((m) => slug(m[1]));

const brokenLinks = (file: string) =>
  [
    ...withoutFences(read(file)).matchAll(
      /(?:\]\(|^\[[^\]]+\]: |(?:src|href)=")([^)\s"]+)/gm,
    ),
  ]
    .map((m) => m[1])
    .filter((target) => !/^[a-z]+:/.test(target))
    .filter((target) => {
      const [path, anchor] = target.split("#");
      const to = path ? join(dirname(file), path) : file;
      if (!existsSync(join(ROOT, to))) return true;
      return Boolean(anchor) && !headings(to).includes(anchor);
    });

const REPO_PATH =
  /(\bapp )?`((?:app|components|content|docs|drizzle|e2e|lib|public|scripts)\/[^`\s]*)`/g;

const missingPaths = (file: string) =>
  [...withoutFences(read(file)).replace(/\n/g, " ").matchAll(REPO_PATH)]
    .filter((m) => !m[1] && !/[*{<…]/.test(m[2]))
    .map((m) => m[2])
    .filter((path) => !existsSync(join(ROOT, path)));

describe("the agent docs", () => {
  it.each(DOCS)("%s points only at what exists", (file) => {
    expect({ links: brokenLinks(file), paths: missingPaths(file) }).toEqual({
      links: [],
      paths: [],
    });
  });

  it("load in Claude Code from the root", () => {
    expect(read("CLAUDE.md").trim()).toBe("@AGENTS.md");
  });

  it("hang off one AGENTS.md and one CLAUDE.md, at the root", () => {
    const nested = DOCS.filter((file) => /\/(AGENTS|CLAUDE)\.md$/.test(file));
    expect(nested).toEqual([]);
  });

  it("are all reachable from the root", () => {
    const root = read("AGENTS.md");
    const unlisted = [...LISTED, "GLOSSARY.md"].filter(
      (file) => !root.includes(`](${file})`),
    );
    expect(unlisted).toEqual([]);
  });

  it("cite every decision record, each with its own number", () => {
    const uncited = RECORDS.filter(
      (record) =>
        !["AGENTS.md", ...LISTED].some((file) =>
          read(file).includes(`adr/${basename(record)})`),
        ),
    );
    const numbers = RECORDS.map((file) => basename(file).slice(0, 4));
    expect(uncited).toEqual([]);
    expect(numbers.every((n) => /^\d{4}$/.test(n))).toBe(true);
    expect(new Set(numbers).size).toBe(numbers.length);
  });

  it("are where the code's comments say", () => {
    const broken = CODE.flatMap((file) =>
      [...read(file).matchAll(/(?<!app )`?\b((?:[\w-]+\/)+[\w-]+\.md)\b/g)]
        .map((m) => m[1])
        .filter((path) => /^(app|components|content|docs|lib)\//.test(path))
        .filter((path) => !existsSync(join(ROOT, path)))
        .map((path) => `${file}: ${path}`),
    );
    expect(broken).toEqual([]);
  });
});
