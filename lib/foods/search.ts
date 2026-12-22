/**
 * The app's food search, ported (app `searchFoods` in
 * `src/features/nutrition/foods.ts`, catalogue foods only): every query word
 * must be in the name, folded (lower-case, accents dropped), a plural reading
 * as its singular. The name that IS the query comes first, then names starting
 * with it as whole words ("Agua tónica" for "agua"), then starting with it
 * inside a longer word ("Aguacate"), then names starting with its first word,
 * then a later word starting with it ("Brown rice" for "rice"), then the rest;
 * within a tier shorter names lead, then A to Z. A food also answers by its
 * name in the other language, after every match in the page's and only by
 * whole-word starts, so "egg" finds "Huevo" and "pan" never brings "Spanish
 * rice". Pure: the caller passes the list (the server's catalogue).
 */

/** What the search reads of a food: its name in the page's language and the other. */
export type Searchable = { name: string; alt: string };

const NON_ASCII = /[\u0080-￿]/;

/** "Plátano" → "platano" (app `fold`). */
export const fold = (s: string): string =>
  NON_ASCII.test(s)
    ? s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    : s.toLowerCase();

const WORD_SPLIT = /[\s,()/-]+/;

type Keys = {
  name: string;
  nameWords: readonly string[];
  alt: string;
  altWords: readonly string[];
};

const keysOf = (food: Searchable): Keys => {
  const name = fold(food.name);
  const alt = fold(food.alt);
  return {
    name,
    nameWords: name.split(WORD_SPLIT),
    alt,
    altWords: alt.split(WORD_SPLIT),
  };
};

/** A query word and the forms that also count as it (app `formsOf`). */
const formsOf = (word: string): string[] => {
  const out = [word];
  if (word.length > 4 && word.endsWith("ces"))
    out.push(`${word.slice(0, -3)}z`);
  if (word.length > 4 && word.endsWith("es")) out.push(word.slice(0, -2));
  if (word.length > 3 && word.endsWith("s")) out.push(word.slice(0, -1));
  return out;
};

const isWordChar = (ch: string | undefined): boolean =>
  ch !== undefined &&
  ch.length === 1 &&
  ((ch >= "a" && ch <= "z") || (ch >= "0" && ch <= "9"));

const matchTier = (
  name: string,
  nameWords: readonly string[],
  phrase: string,
  first: string,
): number => {
  if (name === phrase) return 0;
  if (name.startsWith(phrase)) return isWordChar(name[phrase.length]) ? 2 : 1;
  if (name.startsWith(first)) return 3;
  return nameWords.some((w) => w.startsWith(first)) ? 4 : 5;
};

/** A match through the other language's name ranks after every tier in the page's. */
const ALT_TIER = 6;

type Query = {
  words: readonly string[];
  phrase: string;
  forms: readonly (readonly string[])[];
  plural: boolean;
};

const tierOf = (
  name: string,
  nameWords: readonly string[],
  q: Query,
): number => {
  const typed = matchTier(name, nameWords, q.phrase, q.words[0]);
  if (!q.plural) return typed;
  let changed = false;
  const held = q.forms.map((f, i) => {
    const w = f.find((form) => name.includes(form)) ?? f[0];
    if (w !== q.words[i]) changed = true;
    return w;
  });
  return changed
    ? Math.min(typed, matchTier(name, nameWords, held.join(" "), held[0]))
    : typed;
};

const inName = (name: string, q: Query): boolean =>
  q.forms.every((f) => f.some((w) => name.includes(w)));

const inWords = (nameWords: readonly string[], q: Query): boolean =>
  q.forms.every((f) => f.some((w) => nameWords.some((p) => p.startsWith(w))));

const byText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

type Index<T> = {
  foods: readonly T[];
  keys: readonly Keys[];
  byName: readonly number[];
  byAlt: readonly number[];
};

const INDEX = new WeakMap<readonly Searchable[], Index<Searchable>>();

/** Each food's folded names, and the list in a tier's order by either name,
 * built once per list object. */
const indexOf = <T extends Searchable>(foods: readonly T[]): Index<T> => {
  let index = INDEX.get(foods) as Index<T> | undefined;
  if (!index) {
    const keys = foods.map(keysOf);
    const order = (nameOf: (k: Keys) => string): number[] =>
      keys
        .map((k, at) => ({ at, name: nameOf(k) }))
        .sort((a, b) => a.name.length - b.name.length || byText(a.name, b.name))
        .map((r) => r.at);
    index = {
      foods,
      keys,
      byName: order((k) => k.name),
      byAlt: order((k) => k.alt),
    };
    INDEX.set(foods, index as Index<Searchable>);
  }
  return index;
};

export const searchFoods = <T extends Searchable>(
  foods: readonly T[],
  query: string,
): T[] => {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const forms = words.map(formsOf);
  const q: Query = {
    words,
    phrase: words.join(" "),
    forms,
    plural: forms.some((f) => f.length > 1),
  };
  const index = indexOf(foods);
  const buckets: T[][] = Array.from({ length: 2 * ALT_TIER }, () => []);
  const hit = new Uint8Array(foods.length);
  for (const at of index.byName) {
    const k = index.keys[at];
    if (inName(k.name, q)) {
      hit[at] = 1;
      buckets[tierOf(k.name, k.nameWords, q)].push(foods[at]);
    }
  }
  for (const at of index.byAlt) {
    const k = index.keys[at];
    if (!hit[at] && inWords(k.altWords, q)) {
      hit[at] = 1;
      buckets[ALT_TIER + tierOf(k.alt, k.altWords, q)].push(foods[at]);
    }
  }
  return buckets.flat();
};
