# Exercises and programs (`lib/training`, `lib/programs`, `components/exercises`, `components/programs`)

The app's built-in training content: the exercises the body map attributes a logged set to, their
public library (`/exercises`), and the programs and warm-ups (`/programs`). Repo-wide rules: [root](../../AGENTS.md); pages: [`app/AGENTS.md`](../../app/AGENTS.md).

## Exercises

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

## Programs and warm-ups

- **The app is the source.** `lib/programs/data` is written by `bun scripts/sync-programs.ts`, and
  `lib/programs/library.test.ts` fails on drift. Move `PROGRAMS_UPDATED_ON` with a copy.
- **`catalog.ts` is the one reading** of a program: the page, the PDF, the spreadsheet and the text
  all print it, so a wording changes there once.
- **"Find your plan" runs the app's own rules** in the browser (`data/program-fit.ts`, which imports
  nothing, so no program's weeks come along). Its words are the app's `fit.*`: change both.
- **A program that names an exercise the catalog lacks fails the test**: copy the exercises first.
- **The PDF is for paper**: ink on white, a box per set. After changing its layout, look at every
  program in both languages; react-pdf throws on some page breaks that others survive.
- **Its fonts are traced by route** (`PDF_FONTS` in `next.config.ts`): a new route that renders a PDF
  joins it, or fails only on Vercel.
