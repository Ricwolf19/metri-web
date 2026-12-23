import { expect, test } from "@playwright/test";

import { createT, type Locale } from "../lib/i18n/config";
import { CALC_IDS, ROUTES, type RouteId } from "../lib/i18n/routes";
import { categoryPath, foodPath } from "../lib/foods/library";
import { programPath } from "../lib/programs/library";
import { exercisePath } from "../lib/training/library";

/**
 * Every public page, in both languages, on every browser in
 * `playwright.config.ts`: it must load, throw nothing and fit the screen, and
 * hand Googlebot its title, canonical and og:url in the HTML. The overflow
 * check is what catches a layout that only breaks on a phone.
 */

const PUBLIC_PAGES: RouteId[] = [
  "home",
  "tools",
  "docs",
  "exercises",
  "programs",
  "foods",
  "download",
  "about",
  "privacy",
  "terms",
  "contact",
  "quiz",
  "roadmap",
  "signIn",
  "signUp",
  ...CALC_IDS,
];

/** Public, but kept out of the index on purpose (and out of the sitemap). */
const NOINDEX_BY_DESIGN = new Set<string>(
  (["signIn", "signUp"] as const).flatMap((id) => [
    ROUTES[id].en,
    ROUTES[id].es,
  ]),
);

/** One page of each dynamic route the list above can't name: an exercise, a
 * program, a warm-up, a staple food, an FNDDS food (rendered on demand) and a food category. */
const SAMPLE_PAGES = (["en", "es"] as const).flatMap((locale) => [
  exercisePath("barbell-back-squat", locale),
  programPath("metri-progression", locale),
  programPath("warmup-general", locale),
  foodPath("rice-white-cooked", locale),
  foodPath("fndds-11100000", locale),
  categoryPath("dairy", locale),
]);

const paths = [
  ...PUBLIC_PAGES.flatMap((id) => [ROUTES[id].en, ROUTES[id].es]),
  ...SAMPLE_PAGES,
];

/** Googlebot runs JavaScript, so Next streams it dynamic metadata; the raw
 * HTML is what this checks. */
const GOOGLEBOT =
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

/** Vercel Analytics and Speed Insights only exist on a Vercel deployment. */
const VERCEL_ONLY = "/_vercel/";

for (const path of paths) {
  test(`loads cleanly: ${path}`, async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(`thrown: ${error.message}`));
    page.on("response", (response) => {
      if (response.status() >= 400 && !response.url().includes(VERCEL_ONLY))
        problems.push(`${response.status()}: ${response.url()}`);
    });
    page.on("console", (message) => {
      const text = message.text();
      // A failed load is already reported above, with its URL.
      if (
        message.type() !== "error" ||
        text.startsWith("Failed to load resource") ||
        text.includes(VERCEL_ONLY)
      )
        return;
      problems.push(`console: ${text}`);
    });

    const response = await page.goto(path, { waitUntil: "load" });
    expect(response?.status(), "HTTP status").toBeLessThan(400);
    await expect(page.locator("h1").first()).toBeVisible();

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow, "page wider than the screen").toBeLessThanOrEqual(1);
    expect(problems).toEqual([]);
  });

  test(`Googlebot gets title, canonical and og:url in the HTML: ${path}`, async ({
    request,
  }) => {
    const html = await (
      await request.get(path, { headers: { "user-agent": GOOGLEBOT } })
    ).text();
    const head = html.slice(0, html.indexOf("</head>"));
    expect(head).toMatch(/<title>[^<]+<\/title>/);
    // The root template adds " · Metri"; a title must not say it twice.
    expect(head).not.toMatch(/<title>[^<]*Metri · Metri/);
    const canonical = head.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    expect(canonical, "canonical").toBeDefined();
    if (NOINDEX_BY_DESIGN.has(path)) return;
    expect(head).not.toContain("noindex");
    // A page without its own `alternates` inherits the root layout's
    // canonical and tells Google it is a duplicate of the home page.
    expect(
      new URL(canonical ?? "").pathname,
      "self-referencing canonical",
    ).toBe(path);
    // Same for the share card: without its own social tags a page previews
    // as the home page (`socialMetadata`, `routeMetadata`).
    const ogUrl = head.match(/<meta property="og:url" content="([^"]+)"/)?.[1];
    expect(ogUrl, "og:url").toBeDefined();
    expect(new URL(ogUrl ?? "").pathname, "og:url is the page").toBe(path);
  });
}

test("old shared-result links keep working, out of the index", async ({
  page,
}) => {
  await page.goto(`${ROUTES.quiz.en}?r=2.4.0.1`);
  expect(new URL(page.url()).pathname).toBe(ROUTES.quizResult.en);
  expect(new URL(page.url()).searchParams.get("r")).toBe("2.4.0.1");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});

for (const locale of ["en", "es"] as const satisfies Locale[]) {
  test(`an older app build's Premium link opens the form on its default topic: ${locale}`, async ({
    page,
  }) => {
    // Premium is no topic any more, but the guides of older app builds still
    // link `?topic=premium` (`seededTopic`).
    const response = await page.goto(`${ROUTES.contact[locale]}?topic=premium`);
    expect(response?.status(), "HTTP status").toBeLessThan(400);
    await expect(page.locator("#contact-topic")).toContainText(
      createT(locale)("contact.topicFeedback"),
    );
  });
}
