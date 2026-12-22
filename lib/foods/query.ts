/** The longest query passed on: a food's name, never a paragraph. */
export const MAX_QUERY = 60;
/** Pages past this are refused: nobody scrolls ten pages of a food search. */
export const MAX_PAGE = 9;

/** The words to search for, trimmed, spaces collapsed and capped; null when fewer than two characters. */
export const searchQuery = (raw: string | null): string | null => {
  const q = (raw ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_QUERY).trim();
  return q.length >= 2 ? q : null;
};

/** A page from 0 to `MAX_PAGE` (absent is 0); null for anything else. */
export const searchPage = (raw: string | null): number | null => {
  if (raw == null || raw === "") return 0;
  if (!/^\d{1,2}$/.test(raw)) return null;
  const page = Number(raw);
  return page <= MAX_PAGE ? page : null;
};

/** A USDA FoodData Central `fdcId` (digits only, no leading zero); null for anything else. */
export const foodId = (raw: string): string | null =>
  /^[1-9]\d{0,9}$/.test(raw) ? raw : null;
