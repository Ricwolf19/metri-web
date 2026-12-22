import type { Locale } from "@/lib/i18n/config";

/**
 * The landing's evidence (`EvidenceSection`): the myths it answers, each
 * linking the guide section that backs it. A section's id is its heading's
 * rehype-slug id, which differs by locale, so each link names both (held by
 * `evidence.test.ts`). The copy is `evidence.myth.<id>.*`.
 */

type Anchor = { slug: string; id: Record<Locale, string> };

/** The guide the landing leads with (the hero's first way in): why training
 * is worth it at all. Held to both locales by `evidence.test.ts`. */
export const WHY_TRAIN_SLUG = "why-training-matters";

const anchor = (slug: string, en: string, es: string): Anchor => ({
  slug,
  id: { en, es },
});

export const MYTHS = [
  {
    id: "fasted",
    anchor: anchor(
      "fat-loss-myths",
      "fasted-cardio-does-not-burn-more-body-fat",
      "el-cardio-en-ayunas-no-quema-más-grasa-corporal",
    ),
  },
  {
    id: "nightCarbs",
    anchor: anchor(
      "insulin-sensitivity",
      "myths-worth-dropping",
      "mitos-que-conviene-soltar",
    ),
  },
  {
    id: "heavyBones",
    anchor: anchor(
      WHY_TRAIN_SLUG,
      "muscle-and-bone-that-last",
      "músculo-y-hueso-que-duran",
    ),
  },
] as const satisfies readonly { id: string; anchor: Anchor }[];

export type MythId = (typeof MYTHS)[number]["id"];
