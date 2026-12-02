/**
 * Generate favicon/app-icon PNGs from app/icon.svg.
 * Run: bun run gen:favicons   (uses Node under the hood for sharp/libvips)
 *
 * The source SVG paints its own dark rounded background so the lime glyph stays
 * legible on light surfaces (browser tabs, bookmarks, Google results) — a bare
 * transparent glyph washed out against white.
 *
 * `square: true` flattens the rounded corners onto the same dark, because those
 * targets get masked by the platform: iOS rounds apple-icon itself (a rounded
 * source would be double-rounded) and PWA installers composite `purpose: "any"`
 * icons on their own surface.
 */
import { readFile } from "node:fs/promises";
import sharp from "sharp";

/** Brand ink — matches the manifest `background_color` / `theme_color`. */
const BG = "#0b0d12";

const svg = await readFile("app/icon.svg");

const targets = [
  { path: "app/apple-icon.png", size: 180, square: true },
  { path: "app/icon.png", size: 48, square: false },
  { path: "public/brand/icon-192.png", size: 192, square: true },
  { path: "public/brand/icon-512.png", size: 512, square: true },
];

for (const { path, size, square } of targets) {
  const img = sharp(svg, { density: 384 }).resize(size, size, {
    fit: "contain",
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  });
  await (square ? img.flatten({ background: BG }) : img).png().toFile(path);
  console.log("✓", path, `${size}×${size}`, square ? "(square)" : "(rounded)");
}

/**
 * The release email's mark: the glyph alone, cropped to it and baked onto
 * the email card's colour (`emailTheme.card`) with no transparency, at twice
 * the 40 × 28 it is drawn at. Gmail drops SVG, and a transparent PNG
 * showed a white square behind it in Gmail's Android dark mode.
 */
const EMAIL_CARD = "#15151a";
const EMAIL_MARK = "public/brand/email-mark.png";
await sharp(await readFile("public/brand/metri-mark.svg"), { density: 384 })
  .trim()
  .resize({ width: 80, height: 56, fit: "contain", background: EMAIL_CARD })
  .flatten({ background: EMAIL_CARD })
  .png()
  .toFile(EMAIL_MARK);
console.log("✓", EMAIL_MARK, "(on the email card)");
