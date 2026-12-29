# Landing and app phones (`components/marketing`)

## Landing

The owner's calls:

- **Five beats, short on purpose** (2026-12-21; `Home.tsx` names them). A beat is a heading, a
  one-line subtitle and its links: a new subject gets a link to its page, never a beat or a card.
- **It leads with what Metri gives; the plans close it** (2026-12-10, 2026-12-21). The hero says
  nothing about Premium, and Download sits in the hero and the close only.
- **The live calculator is one card, no box inside it** (2026-12-21).
- **On phones the hero's copy alone fills the first screen** (2026-12-21).
- **The hero's map alternates both figures** (2026-12-21): it has no profile to read a sex from,
  where the app draws the profile's.

## App phones (`tour/`)

- **They show what the app ships**, screen by screen: its sections in its order, its tokens, text
  roles and containers. Compare against the app's checkout and changelog, never memory;
  `mock-ui.tsx` holds the scale and the mapping.
- **The tour's steps are the app's tabs in the app's order** (app `src/app/(tabs)/_layout.tsx`),
  then Guides & tools: `lib/app-tour.ts` and `PhoneChrome.tsx` each list them.
