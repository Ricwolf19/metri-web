import { describe, expect, it } from "vitest";

import { ADMIN_NAV_GROUPS, ADMIN_PAGES, SECTION_PARAMS } from "./nav";

// One model for the sidebar, the phone menu and every page header: each link
// in the tree is a page with a header, each header has a link, and ids are
// unique (`SideNav` finds the link to put its pill on by id).
const sections = ADMIN_NAV_GROUPS.flatMap((g) => g.items);
const pages = sections.flatMap((s) => s.items ?? [s]);

describe("admin nav", () => {
  it("uses every id once across the tree", () => {
    const ids = sections.flatMap((s) => [
      s.id,
      ...(s.items ?? []).map((c) => c.id),
    ]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("links every page that has a header, and only those", () => {
    expect(pages.map((p) => p.id).sort()).toEqual(
      Object.keys(ADMIN_PAGES).sort(),
    );
  });

  it("lands a section on its first subsection", () => {
    for (const s of sections)
      if (s.items) expect(s.href, s.id).toBe(s.items[0]?.href);
  });

  it("carries params only between subsections", () => {
    for (const id of Object.keys(SECTION_PARAMS))
      expect(
        sections.find((s) => s.id === id)?.items?.length ?? 0,
        id,
      ).toBeGreaterThan(1);
  });
});
