import { describe, expect, it } from "vitest";

import {
  APP_DEMO_COPY,
  APP_DEMO_IDS,
  appDemoCopy,
  isAppDemoId,
} from "./app-demos";
import {
  GUIDE_LOCALES,
  guideSources,
  guideTags,
  taggedGuides,
} from "./mdx-tags";

const sources = guideSources();
const byLocale = guideTags(sources, "AppDemo", "id");

describe("AppDemo ids", () => {
  // A contract with the app's `DEMO_IDS`: the app draws these, by name.
  it("holds the ids the app draws", () => {
    expect(APP_DEMO_IDS).toEqual([
      "set-row",
      "effort",
      "suggestion",
      "plates",
      "effort-check",
      "rest",
      "kcal-macros",
      "body-map",
      "trend",
    ]);
  });

  it.each(GUIDE_LOCALES)("gives every id its copy in %s", (locale) => {
    for (const id of APP_DEMO_IDS) {
      expect(APP_DEMO_COPY[id][locale].title, id).toBeTruthy();
      expect(APP_DEMO_COPY[id][locale].body, id).toBeTruthy();
    }
  });

  it("throws on an unknown id", () => {
    expect(() => appDemoCopy("no-such-demo", "en")).toThrow(/unknown demo/);
    expect(appDemoCopy("set-row", "es").title).toBe(
      APP_DEMO_COPY["set-row"].es.title,
    );
  });
});

describe("AppDemo in the guides", () => {
  it.each(GUIDE_LOCALES)("names only known demos in %s", (locale) => {
    for (const [slug, ids] of Object.entries(byLocale[locale]))
      for (const id of ids)
        expect(isAppDemoId(id), `${locale}/${slug}: ${id}`).toBe(true);
  });

  it("places the same demos in both languages", () => {
    expect(taggedGuides(byLocale.es)).toEqual(taggedGuides(byLocale.en));
  });

  // The app's converter matches the tag line by line.
  it.each(GUIDE_LOCALES)("keeps each on a line of its own in %s", (locale) => {
    for (const [slug, source] of Object.entries(sources[locale]))
      for (const line of source.split("\n"))
        if (line.includes("<AppDemo"))
          expect(line, `${locale}/${slug}`).toMatch(
            /^<AppDemo id="[^"]+" \/>$/,
          );
  });
});
