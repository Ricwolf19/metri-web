import path from "node:path";

import { Font } from "@react-pdf/renderer";

const fontFile = (dir: string, file: string) =>
  path.join(process.cwd(), "node_modules/geist/dist/fonts", dir, file);

/**
 * Geist for every PDF. The TTFs come from the `geist` package (the renderer
 * can't read the WOFF2 the site serves), read from disk at runtime: a route
 * that renders a PDF needs them in `outputFileTracingIncludes`
 * (`next.config.ts`), or it only fails on Vercel.
 */
export const registerPdfFonts = () => {
  Font.register({
    family: "Geist",
    fonts: [
      { src: fontFile("geist-sans", "Geist-Regular.ttf"), fontWeight: 400 },
      { src: fontFile("geist-sans", "Geist-SemiBold.ttf"), fontWeight: 600 },
      { src: fontFile("geist-sans", "Geist-Bold.ttf"), fontWeight: 700 },
    ],
  });
  Font.register({
    family: "GeistMono",
    fonts: [
      { src: fontFile("geist-mono", "GeistMono-Regular.ttf"), fontWeight: 400 },
      { src: fontFile("geist-mono", "GeistMono-Bold.ttf"), fontWeight: 700 },
    ],
  });
  // Whole words only: mid-word hyphens read as errors in numbers and names.
  Font.registerHyphenationCallback((word) => [word]);
};
