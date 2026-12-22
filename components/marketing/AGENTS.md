# Landing and app phones (`components/marketing`) — agent guide

The landing page, its app tour and the live phone mocks on the landing and the Download page.
Repo-wide rules: [root `AGENTS.md`](../../AGENTS.md); motion and open/close detail:
[`components/AGENTS.md`](../AGENTS.md). The Download page's buttons and APK link:
[`lib/releases/AGENTS.md`](../../lib/releases/AGENTS.md).

## Landing

- **`components/marketing/Home.tsx` is five beats, short on purpose** (owner's call, 2026-12-21:
  less scrolling, only what a first visit needs to decide; the detail lives in the pages it
  links): the hero and the two link strips (`Marquees`, every calculator and guide, the crawl
  path), try it now (`StartHere`: the live calculator), why trust it (`EvidenceSection`: three
  myths, each linking the guide section that answers it, then four ways in: calculators, guides,
  exercise library, knowledge check), the app (`AppTour`) and the close (`OwnershipSection`).
  Don't add a beat or a card: link the page that has it. A beat's copy is a heading and a
  one-line subtitle; anything longer belongs on its own page. Download sits in the hero and the
  close only (the tour flows straight into the close), and every cut subject stays one click
  away: the roadmap in the hero's links row, the guides in the nav and the strips.
- **Every evidence line links a real heading** (`evidence.ts`, held by its test in both
  locales): its claim is the guide's own, and a heading renamed in a guide moves its anchor.
- **The live calculator is the calculators' own** (`live-calcs.ts`, held by its test): popular
  ones (`POPULAR_CALC_IDS`, `lib/calculators/popular.ts`) with a live config, `LIVE_CALC_IDS` in
  tab order, each its registry config cut to the fields worth a tap, its `compute`, the shared
  `FieldInputs` and `ResultPanel` in their landing variants, and the calculator's share dialog.
  Its quick values live there, never in a config: the app mirrors the configs field for field. A
  field it leaves out keeps its default, and "Open the full calculator" carries every value.
- **It is one card, two zones and no box inside it** (owner's call, 2026-12-21): the fields and
  the readout, split by a hairline (side by side from `lg`, the readout held in view). The fields
  (`FieldInputs compact`) are a hairline list, a row a field, under a kicker and a small units
  toggle: a number's label with its quick values under it and one stepper pill (−, value, unit, +)
  on the right, so the value shows once; a select's options are chips, beside the label when
  there are two. The readout (`ResultPanel readout`) is flat: kicker, headline, note, chart, then
  rows as a hairline list, each number said once (`foldRows`, `lib/calculators/readout.ts`: a row
  a bar already shows names that bar, so TDEE's and 1RM's rows fold into their bars; a scale drops
  its gauge, the headline being the value). Inputs that give no result keep the defaults' result
  as a grey ghost, the same shape, so nothing moves. A calculator's own page keeps its panel.
- **One picker chooses it** (`CalcPicker`, one value, two layouts): from `sm`, a
  tablist of icon-over-label tiles (arrows, Home, End) with a lime bar gliding under the active
  one, CSS only; below `sm`, one pull-down button naming the current calculator, opening a
  non-modal `DropdownMenu` of radio items (the page keeps its scrollbar), the same bar under the
  name and the active row.
- **The landing leads with what Metri gives; the plans close it** (owner's calls, 2026-12-10 and
  2026-12-21): the ownership beat lists the promise a line each (offline, export, MIT), then two
  cards (`OwnershipSection`). The free one holds Local and the free account as the app's Plan
  screen names them (name, price, tagline, two lines of its feature list) and the two ways to
  start, Download and sign-up. Premium, a work in progress (a dashed card and a label, never a
  link), lists what it will add: sync, the web views and the monthly report (built, waiting on
  sync, so `SyncPausedNote` sits under them), then the planned perks, each tagged "Planned"
  (requests and questions first, future apps), and `PlansNote short`. A link row closes it: the
  About page's full comparison (`PlansSection`, `#plans`, where `BenefitsPanel` lists the same
  perk) and the source. The hero says nothing about Premium.
- **The hero says what the site is**: a mobile app and a website, built on published research
  (owner's call, 2026-12-21, the prototype's "week replay"). Copy on the left, a sample week on
  the body on the right; below `xl` the copy comes first (headline, lead, ways in, stats) and
  the map follows as you scroll. From `xl` it fills the first screen but for the header and the
  two strips (a `min-height` of `100svh - 12rem`, content centred), so both strips stay in view
  from 1280×800 up; a min-height, never a height: on a short screen the content wins. Below
  `xl`, as tall as its content, but for phones (owner's call, 2026-12-21): below `md` the copy
  alone fills the first screen (a min-height of `100svh - 7rem`, centred a little high), so the
  map waits under it and rises in as it scrolls into view (`.hero-map` in `globals.css`, a CSS
  scroll-driven animation, never a script; static without support, under reduced motion or the
  pause). The section clips with `overflow-clip`, never `hidden`: a scroll container would
  become that animation's view timeline, and it never scrolls.
- **Its ways in**: two buttons (the guide on why training matters, `WHY_TRAIN_SLUG`, lime; the
  Download page, secondary), a quiet links row (roadmap, calculators, exercise library), then
  one stats line. Counts come from data (`CALC_IDS`, the catalog, `GUIDE_FLOOR`), never typed
  into copy. All server HTML, links that work before hydration.
- **The headline rotates in CSS** (`.hero-phrase`, `globals.css`): `hero.phrase.1` is the real
  `<h1>`, the other five `aria-hidden` siblings in the same grid cell (6 s each, an ease in and
  out, no progress marks). Reduced motion and the landing's pause show phrase 1 alone. A
  phrase's `*starred*` words take the brand, one part each.
- **Every phrase takes the same lines** (two, at every width, EN and ES), or the shared cell
  leaves a void under the shorter. The headline's size follows its column (`10cqi` in an
  `@container`, a line about 10em), and each phrase stays within `PHRASE_LENGTH`
  (`hero/phrases.ts`, 29–36 characters, held by its test). The band is the guard, not the
  proof: after changing a phrase or the size, measure every phrase's lines (Playwright, each
  forced visible) at 320 to 1920 px in both locales.
- **The map is the hero's one script** (`hero/HeroWeekMap.tsx`), and its limits are these: the
  copy never waits on it (server HTML with `animate-rise`); its first frame, Sunday (the whole
  week), is rendered on the server and is what reduced motion and the pause hold; it plays only
  on screen in a visible tab, with a `MotionPauseButton`; no canvas, no WebGL, no library.
  Monday to Sunday plays at 1.3 s a day with a hold on Sunday, the day marked in the sets card.
- **Its numbers are the app's math on a sample week** (`lib/body/hero-week.ts`, server-only):
  invented sessions over the catalog's attribution, graded each evening by `muscleBalance`,
  `muscleFatigue` and `muscleStrength`, so the Balance colours, sets against the 10–20 target,
  fatigue % and last trained are what the Metrics tab would show. Labelled "Sample week"
  everywhere. Front and back come from `heroFigure` as a prop, like `tourFigure`.
- **It alternates the app's two figures** (owner's call, 2026-12-21): each loop, after Sunday's
  hold, the other sex cross-fades in (CSS opacity, instant under reduced motion) and the week
  replays on it. The server HTML draws the male figure alone; the female paths come as a prop and
  mount hidden and `inert` after hydration. Both figures share the region slugs, so one week
  paints either; the female keeps her hair as silhouette (her back view's only head). A
  Male / Female toggle (`SexTabs`, a radio group in `CalcPicker`'s look: icon over label, a lime
  bar gliding under the choice; Hombre / Mujer, the app's words) picks one and
  stops the alternation until reload. Reduced motion, the pause, or a muscle under the pointer or
  focus never switch on their own; the toggle always works. The app draws the profile's sex,
  never a toggle: the hero shows both because it has no profile.
- **A muscle** lights on hover with a card at the cursor, on keyboard focus with the card beside
  it (each muscle a focusable button with a visible ring); below `xl` a tap docks its card under
  the figure. One at a time: a click or tap pins its card and a second one unpins it, and
  reaching another muscle (pointer or keyboard) lets the pin go, so the card never jumps back to
  a muscle the reader left. A click's own focus never anchors the card (only `:focus-visible`
  does), or it would outlive the pin. A hidden list carries Sunday's numbers for screen readers.
- **The glass cards sit in a rail beside the body** (from `xl`, owner's call 2026-12-21): the
  map is two columns, the figure centred in its own and the sets card over the balance legend in
  a 15rem rail on the right, so neither card rests on the copy, a hand or the screen's edge. The
  map reaches into the page margin but stops 4rem from the screen's edge (a capped negative
  margin), and the figure's height (`--fig`) is the smaller of the screen's room and the width
  the rail leaves.
- **The glass cards move** (`hero/DragCard.tsx`), from `xl` only: mouse or pen anywhere on a
  card, or its grip from the keyboard (arrows, Shift for bigger steps, Escape puts it back,
  each move announced). Kept inside the hero, never stored: a reload puts them back. Touch never
  drags, so a swipe over a card scrolls the page. "Drag me" shows once, on the first hover or
  focus.

## App tour

- **It steps with scroll at every width** (`tour-scroll.ts`; the step and a tab's jump in
  `useTourStep`). Below `lg`, a stage of tabs, phone and copy (`TourStage`) pins under the header
  for 50svh per step, and a tab scrolls to its step. From `lg`, the phone pins beside the step
  cards (`TourCards`).
- **Its steps** (`TOUR_STEPS`, `lib/app-tour.ts`) are the app's four tabs in the app's order
  (app `src/app/(tabs)/_layout.tsx`), Train shown as a workout, then Guides & tools.
- **The pinned stage is CSS**: the `tour-pin` variant in `app/globals.css` (motion allowed,
  script on, at least 40rem tall) equals `TOUR_PIN_QUERY`; keep the two equal. Anywhere else the
  same markup is the tabbed layout.
- **Its parallax** (the phone drifts and swivels, the glow lags) is transform-only and rests under
  the motion pause and reduced motion.

## App phones

`components/marketing/tour`: live HTML mocks of the app, on the landing's tour and the Download
page's `LivePhone`.

- **Faithful to the app**: its four tabs in the docked tab bar; each tab's title row with the
  bell, book and gear; a nested screen's fixed top bar with no tab bar; each tab's sections in the
  app's order; its tokens; and its changelog's headline features. Nothing floats and nothing hides
  on scroll (`PhoneChrome`).
- **Containers follow the app's** (its `src/components/AGENTS.md`, "Containers"): one level,
  never a box inside a box (inside a card a sub-group is a `MockDivider` hairline, ink-700, or
  space); a heading's lone companion, and a page or sheet with one subject (the session's
  exercise), draw no card (`MockCard tone="flat"`). A control keeps its outline.
- **A tab with a jump row** (Metrics, Nutrition) draws it under the title (`PhoneChrome`'s
  `jump`): once scrolled it pins under the status bar and lights the section being read as the
  row's badge, its chevron saying a tap lists every section, as the app's does. Pinning is not
  floating.
- **A row that scrolls sideways is `MockScrollRow`**: an end fades only while it hides content.
- **Stats share a `MockStatRow`** (the app's `StatRow` gap); a label and a plain value shrink to
  one line (`MockStat`).
- **Section headings keep the app's room** (`SectionLabel`'s `mt-9`, `MockSection`'s `mt-6`).
- **A section with a manual** carries its "?" after the title (`MockSection`'s `info`).
- **Sheets are `MockSheet`**: a title, an X and, when the sheet can grow, a chevron; no grip. A
  sheet the app opens at its full stop (the session's weight sheet) is drawn `full`: a screen of
  its own under the status bar, square corners, its chevron turned down.
- **The workout is the app's session screen**: a nested screen with no session bar (the app
  hides it on the session's own route), the exercise straight on the screen with no card or
  title (the numbered chip strip names it), the rest docked above the ± bar while a set is open,
  and each exercise closing on its finish card, reached by a beat's `scroll`.
- **No session runs on a tab** in the story: Home offers the next training with Start, the
  workout is that training underway, and Metrics and Nutrition come after it. A tab with a
  running session would carry the app's session bar.
- **The search palette opens from a pull at the top of a tab** (`Spotlight.tsx`, end of Home's
  loop), never over a nested screen: Guides & tools and a workout have no pull. It is the only way
  in: Search left the gear's menu.
- **Text roles** follow the app's: a title or value `ink-50`, body `ink-200`, a hint or lead
  `ink-300`, meta `ink-400`. `ink-500` only dims what is not there yet (a future day, a pending
  set) or labels a chart's axis.
- **Guides & tools is a nested screen** (app `src/app/explore.tsx`), never a tab. Its tools are a
  card a line, name and tagline, as metrifitness.com's index.
- **No sync line on the tab bar's top hairline** while the app's `SYNC_PAUSED` holds (app
  `src/features/sync/paused.ts`): the app draws its line only while a sync runs or after one
  failed, never while paused.
- **Labels.** One the app fits to its box (`adjustsFontSizeToFit`) takes `fitFont` in a `FIT_BOX`
  (`mock-ui.tsx`), so the 16rem phone and Spanish never clip it; one the app wraps, wraps.
- **One persona tells one story on every screen**: `demo.ts` holds numbers only, words are
  `tour.mock.*`. The body map's muscle names and view words reuse the account map's `muscle.*`
  and `body.*` keys, and Nutrition's "Near you" strip (under Phase & targets, as the app's
  `NearbyLinks`) the site's `nearby.*`, all of which mirror the app.
- **Drawing**: `mock-ui.tsx` inside `PhoneChrome`, at about 0.7 px per dp. The app's nutrition
  series colours are tokens (`meal-*`, `macro-*`, `water` in `app/globals.css`).
- **The body map's path data is server-only** (`tourFigure`, `lib/body/tour-figure.ts`), handed to
  the phone as a prop through `MockFigureProvider`.
- **A beat scrolls a screen to a named anchor** (`PhoneChrome`'s `scroll`, a `MockScroll`;
  `data-anchor` on a `Rise` or `MockCard`), measured from the layout so it lands at every phone
  width.
- **One loop per screen**: each runs one `useBeat` loop (`live.tsx`) that plays only on screen,
  unpaused and without reduced motion. A loop fits `LivePhone`'s 7.5 s per screen.
- **The still frame is what the server renders and must be complete.** Animate with CSS only and
  snap on beat 0.
- **Every top-level card enters with `Rise`**, then gets a movement of its own.
- **Every phone that moves sits next to a `MotionPauseButton`.**
- **Claims stay true to the app** (root, Two repos): what the phones show is what the app ships.
