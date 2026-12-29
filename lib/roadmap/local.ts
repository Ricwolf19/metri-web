import { parseRoadmap, type RoadmapState } from "./state";

/** A visitor's roadmap, in this browser (an account's lives only in the
 * `roadmap` row). Same shape as the row, parsed on the way in. A signed-in
 * result is never written here, since a shared browser must not hand one
 * person's answers to the next; a visitor's found at sign-in is offered, never
 * saved on its own. */
const KEY = "metri_roadmap";

export const readLocalRoadmap = (): RoadmapState | null => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? parseRoadmap(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
};

export const writeLocalRoadmap = (state: RoadmapState | null): void => {
  try {
    if (state) localStorage.setItem(KEY, JSON.stringify(state));
    else localStorage.removeItem(KEY);
  } catch {}
};
