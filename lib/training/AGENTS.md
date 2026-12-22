# Exercise catalog and library (`lib/training`, `components/exercises`) — agent guide

The app's built-in exercises: what the body map attributes a logged set to, and the public
exercise library (`/exercises`, `/es/ejercicios`). Repo-wide rules: [root `AGENTS.md`](../../AGENTS.md);
the pages' routes, metadata and cards follow [`app/AGENTS.md`](../../app/AGENTS.md).

## A port of the app's tables

- **The app is the source.** `catalog.ts` (app `exercises.seed.ts`), `exercise-names.ts` and
  `exercise-content.ts` (app `exercise-content.ts`) and `catalog-rest.ts` (app `catalog-rest.ts`)
  are its tables copied as they are, pictures left out. Change the app first and copy the change
  here, never the other way: a catalog edited only here drifts the body map and the library from
  what the app logs.
- **`catalog.test.ts` holds the port.** Every exercise has both names, a rest on a known tier, a
  category the index lists and known muscle heads; every cue is a line-for-line translation whose
  `**bold**` closes. When the app's checkout sits beside this one (`../metri-mobile`) it also
  compares every table to the app's and fails on any drift; CI has no checkout and skips that part,
  so run `bun run test` locally after the app's catalog moves.
- **Ids are a stored format** (root, Two repos): synced history names them, and so do the library's
  URLs. Never rename one.
- **The names and the cues are apart on purpose.** `exercise-names.ts` is light and reaches the
  client (the body map, the ⌘K palette); `exercise-content.ts` is `server-only`, rendered only by
  the exercise pages.

## The library

- **`library.ts` is the site's own part**: the index's category order, the labels, the related
  exercises (a shared main muscle first) and the guides and calculators an exercise links.
- **The index is the library frame the foods share** (`components/library`, described in
  [`lib/foods/AGENTS.md`](../foods/AGENTS.md#pages-and-their-urls)): a filter column (folding away
  on desktop, a sheet on phones) with the body part, the main muscle (as the app's library filters)
  and the kit, each option counting what it would leave with the other filters on; the search,
  the sort (by body part, in its sections, or one list by name or rest) and the active filters as
  chips. The filters live in the URL (`?q=`, `?category=`, `?muscle=`, `?equipment=`, `?sort=`,
  `exerciseFiltersFromParams` and `exerciseFiltersQuery` in `library.ts`) through the History
  API, and its Suspense fallback is the whole list, so the HTML links every exercise. An exercise
  page's breadcrumb opens the index on its body part (`exerciseCategoryPath`).
- **An exercise without cues still has its page** (muscles, kit, rest, the exercises that share
  its muscles), saying its own cues are not written yet. When the app writes them, they arrive with
  the next copy.
- **`EXERCISES_UPDATED_ON` is every exercise page's `<lastmod>`**: move it when a copy from the
  app changes what the pages say.
