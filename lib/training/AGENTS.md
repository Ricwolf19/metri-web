# Exercise catalog and library (`lib/training`, `components/exercises`)

The app's built-in exercises: what the body map attributes a logged set to, and the public library
at `/exercises`. Repo-wide rules: [root](../../AGENTS.md); pages: [`app/AGENTS.md`](../../app/AGENTS.md).

- **The app is the source.** `catalog.ts`, `exercise-names.ts`, `exercise-content.ts` and
  `catalog-rest.ts` are its tables, copied by hand without the pictures: change the app first.
  `catalog.test.ts` compares them to the app's checkout, so run it locally after the catalog moves.
- **Ids are stored**: synced history and the library's URLs name them.
- **`exercise-names.ts` reaches the client; `exercise-content.ts` is `server-only`.** Keep the cues
  out of the light file.
- **An exercise without cues still has its page**, which says so.
- **Move `EXERCISES_UPDATED_ON`** when a copy changes what the pages say: it is their `<lastmod>`.
- **The index is the library frame foods use** (`components/library`): filters in the URL, and the
  whole list as the Suspense fallback, so the HTML links every exercise.
