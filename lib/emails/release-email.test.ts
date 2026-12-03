import { describe, expect, it } from "vitest";

import { NOTES_1_26_0 } from "@/lib/releases/fixtures";

import { renderReleaseEmail } from "./render";

// The release email as Gmail gets it: one card, explicit colours on every
// table and cell, a baked-in PNG logo, the release's highlights only, and a
// plain-text part written out. 1.26.0's real changelog is the input.

const RELEASE_URL =
  "https://github.com/Ricwolf19/metri-mobile/releases/tag/metri-v1.26.0";
const DOWNLOAD = "https://metrifitness.com/download";
const UNSUBSCRIBE = "https://metrifitness.com/unsubscribe?token=T";

const render = (kind: "apk" | "ota", locale: "en" | "es" = "en") =>
  renderReleaseEmail({
    locale,
    version: "1.26.0",
    kind,
    notes: NOTES_1_26_0,
    downloadPageUrl: DOWNLOAD,
    releaseUrl: RELEASE_URL,
    unsubscribeUrl: UNSUBSCRIBE,
  });

/** The visible text of the HTML, roughly: tags and the head dropped. */
const visibleText = (html: string) =>
  html
    .replace(/<head>[\s\S]*<\/head>/, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;|&#39;/g, "'");

describe("renderReleaseEmail", () => {
  it("declares a dark-only scheme and colours every table and cell", async () => {
    const { html } = await render("apk");
    expect(html).toContain('<meta name="color-scheme" content="dark"/>');
    expect(html).toContain(
      '<meta name="supported-color-schemes" content="dark"/>',
    );
    expect(html).toMatch(/:root \{ color-scheme: dark;/);
    expect(html).toMatch(/@media only screen and \(max-width: 520px\)/);
    for (const tag of html.match(/<(table|td)\b[^>]*>/g) ?? []) {
      expect(tag).toMatch(/bgcolor="#[0-9A-Fa-f]{6}"/);
      expect(tag).toMatch(/background-color:#[0-9A-Fa-f]{6}/);
    }
  });

  it("draws the logo as the PNG baked onto the card, never an SVG", async () => {
    const { html } = await render("apk");
    const img = html.match(/<img\b[^>]*>/g) ?? [];
    expect(img).toHaveLength(1);
    expect(img[0]).toMatch(/src="https:\/\/[^"]+\/brand\/email-mark\.png"/);
    expect(img[0]).toContain('width="40"');
    expect(img[0]).toContain('height="28"');
    expect(html).not.toContain(".svg");
  });

  it("leads an APK release with the download page, never the APK", async () => {
    const { html, subject } = await render("apk");
    expect(subject).toBe("Metri 1.26.0 is out");
    expect(html).toContain(`href="${DOWNLOAD}"`);
    expect(html).toContain("Download Metri 1.26.0");
    expect(html).not.toContain("/releases/download/");
  });

  it("shows five features and a fix, then links all 90 changes", async () => {
    const { html } = await render("apk");
    const text = visibleText(html);
    expect(text).toContain("Mirror training days as all-day events");
    expect(text).toContain("Name the dots body weight");
    // The sixth feature and the second fix stay on the release page.
    expect(text).not.toContain("Generate the guides from metri");
    expect(text).not.toContain("Quick values follow their field");
    expect(text).toContain("See all 90 changes");
    expect(html).toContain(`href="${RELEASE_URL}"`);
    // That page is the only GitHub link: no commit or compare links.
    expect(html.match(/github\.com/g)).toHaveLength(1);
    // The scope reads as a quiet label, not a "calculators:" prefix.
    expect(text).not.toMatch(/calculators:/i);
  });

  it("keeps Gmail from linking a bare metrifitness.com in a change", async () => {
    const { html } = await render("apk");
    expect(visibleText(html)).toContain(
      "Add metrifitness.​com's lb ↔ kg converter",
    );
    expect(visibleText(html)).not.toMatch(/metrifitness\.com's/);
  });

  it("says an OTA release installs itself, the download page only for a new phone", async () => {
    const { html, subject } = await render("ota");
    expect(subject).toBe("Metri 1.26.0 installs itself");
    const text = visibleText(html);
    expect(text).toContain(
      "Metri 1.26.0 installs itself the next time you open the app.",
    );
    expect(text).not.toContain("Download Metri 1.26.0");
    expect(text).toContain("Setting Metri up on another phone?");
    expect(html).toContain(`href="${DOWNLOAD}"`);
    // No lime fill: nothing here is the thing to tap first.
    expect(html).not.toMatch(/<td[^>]*bgcolor="#BEF82B"/);
  });

  it("speaks Spanish to a Spanish account", async () => {
    const apk = await render("apk", "es");
    expect(apk.subject).toBe("Ya salió Metri 1.26.0");
    expect(apk.html).toContain('lang="es"');
    expect(visibleText(apk.html)).toContain("Descargar Metri 1.26.0");
    expect(visibleText(apk.html)).toContain("Ver los 90 cambios");
    expect((await render("ota", "es")).subject).toBe(
      "Metri 1.26.0 se instala sola",
    );
  });

  it("writes a plain-text part with every link and no invisible characters", async () => {
    const { text } = await render("apk");
    expect(text).toContain(`Download Metri 1.26.0: ${DOWNLOAD}`);
    expect(text).toContain(
      "- Add metrifitness.com's lb ↔ kg converter (Calculators)",
    );
    expect(text).toContain(`See all 90 changes: ${RELEASE_URL}`);
    expect(text).toContain(`Unsubscribe from release emails: ${UNSUBSCRIBE}`);
    expect(text).toContain("Metri · open-source fitness, built for lifters.");
    expect(text).not.toContain("​");
    expect(text).not.toContain("<");
  });

  it("links the changelog without a count when it has no highlights", async () => {
    const { html, text } = await renderReleaseEmail({
      locale: "en",
      version: "1.26.1",
      kind: "ota",
      notes: "### Performance Improvements\n\n* faster charts",
      downloadPageUrl: DOWNLOAD,
      releaseUrl: RELEASE_URL,
      unsubscribeUrl: UNSUBSCRIBE,
    });
    expect(visibleText(html)).not.toContain("What's new");
    expect(text).toContain(`See what changed: ${RELEASE_URL}`);
  });
});
