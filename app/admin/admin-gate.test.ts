import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * Every admin page checks the admin itself. The layout's `requireAdmin` runs
 * when the admin shell loads, but a client navigation between admin pages
 * fetches only the page segment (Next's partial rendering), and a hand-made
 * request can claim the layout is already on screen. A page passes by calling
 * `requireAdmin()` or by reading through a helper that does. A server action
 * is a public POST endpoint whatever page it sits on, so each one checks the
 * caller with `requireAdminActor()` itself.
 */

const ROOT = join(process.cwd(), "app/admin");

/** Helpers that check the admin before any read, and how a page uses them. */
const GATED_HELPERS = [
  { file: "lib/analytics/request.ts", usage: "readAnalyticsRequest(" },
  { file: "components/admin/Overview.tsx", usage: "<Overview" },
] as const;

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

const files = readdirSync(ROOT, { recursive: true, encoding: "utf8" })
  .filter((path) => /\.tsx?$/.test(path))
  .map((path) => ({ path, source: read(join("app/admin", path)) }));

const pages = files.filter(({ path }) => path.endsWith("page.tsx"));

/** The admin's `"use server"` modules: the route's own and the shared one
 * behind the users list's row controls. */
const actionModules = [
  ...files.filter(({ path }) => /(^|\/)actions\.ts$/.test(path)),
  { path: "lib/admin/actions.ts", source: read("lib/admin/actions.ts") },
];

describe("admin pages check the admin", () => {
  it("finds the admin pages", () => {
    expect(pages.length).toBeGreaterThanOrEqual(9);
  });

  it.each(GATED_HELPERS)("$file calls requireAdmin", ({ file }) => {
    expect(read(file)).toMatch(/requireAdmin\(\)/);
  });

  it.each(pages)("$path calls requireAdmin or a gated helper", ({ source }) => {
    const gated =
      /requireAdmin\(\)/.test(source) ||
      GATED_HELPERS.some(({ usage }) => source.includes(usage));
    expect(gated).toBe(true);
  });
});

describe("admin server actions check the caller", () => {
  it("finds the action modules", () => {
    expect(actionModules.length).toBeGreaterThanOrEqual(4);
  });

  it.each(actionModules)(
    "$path checks requireAdminActor in every action",
    ({ source }) => {
      expect(source).toMatch(/^["']use server["'];/);
      const actions = source.match(/^export const \w+ = async\b/gm) ?? [];
      const checks = source.match(/await requireAdminActor\(\)/g) ?? [];
      expect(actions.length).toBeGreaterThan(0);
      expect(checks.length).toBeGreaterThanOrEqual(actions.length);
    },
  );
});
