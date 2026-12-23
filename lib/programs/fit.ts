import "server-only";

import { getDoc } from "@/lib/docs";
import type { Locale } from "@/lib/i18n/config";
import { routePath } from "@/lib/i18n/routes";

import type { FitTip } from "./data/program-fit";

/** The guide behind each thing "Find your plan" says to work on, the app's own picks. */
const GUIDES: Record<FitTip, string> = {
  pause: "choosing-your-program",
  lifts: "lifting-technique",
  reserve: "training-intensity",
};

/** Each guide's page and title in the reader's language; one not published yet is left out. */
export const fitGuides = (
  locale: Locale,
): Partial<Record<FitTip, { href: string; label: string }>> =>
  Object.fromEntries(
    Object.entries(GUIDES).flatMap(([tip, slug]) => {
      const doc = getDoc(locale, slug);
      return doc
        ? [
            [
              tip,
              {
                href: `${routePath("docs", locale)}/${slug}`,
                label: doc.meta.title,
              },
            ],
          ]
        : [];
    }),
  );
