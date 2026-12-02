/**
 * Accent- and case-insensitive search helpers. Normalizing with NFD + stripping
 * combining marks means "imc" matches "IMC", "proteina" matches "proteína", and
 * "deficit" matches "déficit" — so people find things whether or not they type
 * the accents.
 */
const normalizeText = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** The query as `haystackMatches` compares it; "" matches everything. */
export const searchQuery = (query: string): string =>
  normalizeText(query.trim());

/** Every field normalized into one string. A list filtered on each keystroke
 * builds this once per item and matches it with `haystackMatches`, so no item
 * is normalized again while someone types. */
export const searchHaystack = (
  ...fields: (string | undefined | null)[]
): string => normalizeText(fields.filter(Boolean).join(" "));

/** True when a `searchQuery` appears in a `searchHaystack`. */
export const haystackMatches = (haystack: string, query: string): boolean =>
  !query || haystack.includes(query);

/** True when the (accent-insensitive) query appears in any of the fields. An
 * empty query matches everything. */
export const textMatches = (
  query: string,
  ...fields: (string | undefined | null)[]
): boolean => {
  const q = searchQuery(query);
  return !q || searchHaystack(...fields).includes(q);
};
