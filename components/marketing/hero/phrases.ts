import type { TranslationKey } from "@/lib/i18n/en";

/**
 * The hero's rotating headline, in order: phrase 1 is the real `<h1>`. All
 * six share one grid cell, so they must take the same number of lines or the
 * shorter leave a void under them. The headline's size follows its column
 * (`10cqi`, `Hero.tsx`), which holds the line at about 10em, some 21
 * characters: every phrase within `PHRASE_LENGTH` takes two lines at any
 * width. The band is the cheap guard (its test); the measurement is the
 * proof: after changing a phrase or the size, count each phrase's lines in
 * Playwright from 320 to 1920 px, in both locales.
 */
export const PHRASES = [
  "hero.phrase.1",
  "hero.phrase.2",
  "hero.phrase.3",
  "hero.phrase.4",
  "hero.phrase.5",
  "hero.phrase.6",
] as const satisfies readonly TranslationKey[];

/** Visible characters (the `*` marks dropped) a phrase may have. */
export const PHRASE_LENGTH = { min: 29, max: 36 } as const;

/** What a phrase reads as, without its `*starred*` marks. */
export const phraseText = (text: string) => text.replaceAll("*", "");
