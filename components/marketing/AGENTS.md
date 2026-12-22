# Landing and app phones (`components/marketing`)

The landing, its app tour, and the live phone mocks it shares with the Download page. Each
component's header says how it works; this is what they must keep true. Repo-wide rules:
[root](../../AGENTS.md); motion: [`components/AGENTS.md`](../AGENTS.md#motion).

## Landing

- **Five beats, short on purpose** (owner's call, 2026-12-21; `Home.tsx` names them). A beat is a
  heading, a one-line subtitle and its links: a new subject gets a link to its page, never a beat or
  a card. Download sits in the hero and the close only.
- **It leads with what Metri gives; the plans close it** (owner's calls, 2026-12-10 and 2026-12-21).
  The hero says nothing about Premium.
- **Counts come from data** (`CALC_IDS`, the catalog), never typed into copy.
- **Every evidence line links the guide section that backs it** (`evidence.ts`): a renamed heading
  moves its anchor.
- **The live calculator is the calculators' own config and `compute`**, cut to a few fields
  (`live-calcs.ts`). One card, no box inside it (owner's call, 2026-12-21).

## Hero

- **The copy never waits on the map**: it is server HTML, and its links work before hydration. The
  map is the hero's one script (no canvas, WebGL or library), and its server-rendered first frame is
  what reduced motion and the pause hold.
- **On phones the copy alone fills the first screen** (owner's call, 2026-12-21). Heights are a
  `min-height`: on a short screen the content wins.
- **The section clips with `overflow-clip`, never `hidden`**: a scroll container becomes the map
  animation's view timeline, and it never scrolls.
- **Every headline phrase takes the same number of lines in EN and ES**, or the shared cell leaves a
  void. `phrases.test.ts` holds the length band, but only measuring proves it: after changing a
  phrase or the size, check each phrase's lines in Playwright from 320 to 1920 px in both locales.
- **The numbers are the app's math on an invented week** (`lib/body/hero-week.ts`), labelled "Sample
  week" everywhere.
- **It alternates both figures** (owner's call, 2026-12-21), since it has no profile to read a sex
  from; the app draws the profile's.
- **A click's own focus never anchors a muscle's card** (only `:focus-visible` does), or the card
  outlives its pin.

## App tour

- **Its steps are the app's four tabs in the app's order** (app `src/app/(tabs)/_layout.tsx`), then
  Guides & tools.
- **`tour-pin` in `app/globals.css` equals `TOUR_PIN_QUERY`** (`tour-scroll.ts`): change both.

## App phones (`tour/`)

- **They show what the app ships**, screen by screen: its sections in its order, its tokens and text
  roles, its containers. Compare against the app's checkout and its changelog, not against memory;
  `mock-ui.tsx` holds the scale and the mapping.
- **The story stays consistent**: one persona in `demo.ts` (numbers only, words are `tour.mock.*`).
  No session runs on a tab, or that tab would carry the app's session bar.
- **While the app's `SYNC_PAUSED` holds, no sync line shows** on the tab bar.
- **The still frame is what the server renders, and must be complete.** One `useBeat` loop per
  screen, CSS only, snapping on beat 0, short enough for `LivePhone`'s dwell.
- **Every phone that moves sits next to a `MotionPauseButton`** (WCAG 2.2.2).
- **The body map's path data is server-only**, handed down as a prop.
