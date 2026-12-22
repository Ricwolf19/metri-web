# Interface conventions (`components`) — agent guide

The detail behind the root's Interface rules: motion, open and close, loading, flows, menus,
narrow screens, scrollers and type. Repo-wide rules: [root `AGENTS.md`](../AGENTS.md). The landing
and the app phones have [their own guide](marketing/AGENTS.md).

## Motion

- **Hero copy and anything above the fold stay CSS-only** (`animate-rise`), the rotating
  headline included. The hero's one script is its sample-week map (`HeroWeekMap`, owner's call
  2026-12-21): server-rendered first frame, plays only on screen and unpaused, still under
  reduced motion, its cards draggable from `xl` but never by touch
  ([marketing guide](marketing/AGENTS.md)).
- **Below the fold**, reveal with `Reveal` (`components/motion/Reveal.tsx`) inside a
  `MotionProvider` (`components/motion/MotionProvider.tsx`); today the landing and the knowledge
  check's session load one. Animate with `m`; never import `motion` (the full component):
  `LazyMotion` is `strict`.
- **Glows**: behind a centred object use `.glow-orb` (it fades on every side). `.glow-brand` is
  top-anchored and shows a hard edge if its box starts inside the viewport.

## Open and close

- **Everything that opens animates in and out, in CSS only** (site chrome is on every page,
  outside any `MotionProvider`), and instantly under reduced motion.
- **Radix surfaces** take the shared `animate-pop` (menus, selects, dialogs, the palette, the nav
  panel) or `animate-fade` (scrims) from `app/globals.css`, keyed off `data-state`, so Radix keeps
  them mounted for the exit.
- **Sheets** keep their per-side slides in `components/ui/sheet.tsx`. A corner card (toast,
  cookie banner, install prompt) leaves with `animate-toast-out`.
- **A `<details>` is `Disclosure`** (`components/ui/disclosure.tsx`): its body eases open and
  shut, and it hides the browser's marker. Turn its chevron with `group-disclosure-open:`, not
  `group-open:`.
- **Keep it quick**: about 0.2 s in, a little less out, on transform and opacity only, apart from
  the disclosure's grid row and the desktop menu's frame, which eases to the next panel's size.

## Loading

- **A page or a whole form that is loading shows its skeleton** (`components/skeletons`, built
  from `components/ui/Skeleton.tsx`): the page's own layout in grey shapes, so nothing jumps when
  the data lands. That covers every `loading.tsx` and every Suspense fallback, down to a single
  admin card's body (`CardBody`, [admin guide](../app/admin/AGENTS.md)).
- **The calculator and contact fallbacks** are also what the prerendered HTML shows.
- **The step flows have no skeleton**: their fallback is their real intro (below).
- **A button that is waiting** shows `Button loading`: the spinner takes the label's place at the
  same size.

## Page frame

- **One side navigation**: `components/ui/SideNav.tsx` (docs, account settings, admin; an item's
  `items` are its subsections). Its optional `rail` makes it collapsible to an icon rail inside an
  element the `rail:` variant matches (`data-rail`, `globals.css`): only the admin uses it, and
  without it nothing changes. `RailTooltip` names an icon-only control while the rail is on.
- **The skip link** lands on `<main>`, or on a page column past a navigation inside it
  (`CONTENT_ID`, `components/layout/skip-targets.ts`; the admin shell's).
- **Section pages open with `components/shared/PageHero.tsx`.**
- **A person's avatar is `components/ui/Avatar.tsx`** (photo, else initial). An email-verified
  account (`user.emailVerified`, the only "verified" there is) wears its corner check badge, named
  `account.verified` for screen readers.
- **The footer stays out of the way.** `main` is at least a screen tall. A flow whose height
  changes step to step (roadmap, quiz, contact) sits in `components/shared/Stage.tsx`, which
  reserves a full screen so a shorter step never pulls the footer into view. A page with little
  to say (404, offline, unsubscribe) centres itself in the first screen with `CenteredScreen`.

## Step flows

The knowledge check and the roadmap's questions. Their own rules: [quiz](../lib/quiz/AGENTS.md),
[roadmap](../lib/roadmap/AGENTS.md).

- **The intro is the fallback.** `QuizIntro` and `RoadmapIntro` (built from
  `components/shared/FlowIntro.tsx`) are the Suspense fallback, so the HTML carries the real page,
  and the flow renders the same intro until it knows the reader's state. Only Start waits
  (`FlowStartButton`, loading until the flow wraps the intro in a ready `FlowStart`).
- **The intro's entrance rises on a wrapper outside the Suspense**, so the fallback-to-flow swap
  never replays it.
- **Controls stay on top.** Progress and Back / Next live in `components/shared/FlowBar.tsx`,
  pinned under the header and rendered on every step (disabled, never hidden), so the buttons
  never move as a step grows or shrinks. Never put a flow's Next after the step's content.
- **A new step reads from its top.** The flow root carries `data-flow` (a 9rem focus scroll margin
  in `globals.css` clears the header and the bar), and a new step calls `rewindFlow`.

## Site menu

- **One model**: `components/layout/site-nav.ts`. Tools, Learn and App open a panel (`DesktopNav`,
  Radix Navigation Menu, from `md` up) or an accordion in the phone drawer (`MobileNav`); the
  roadmap is a direct link.
- **Contact sits in App**; About and GitHub live in the footer and the drawer's chips.
- **Tools** lists `CALC_GROUPS` ([calculators guide](../lib/calculators/AGENTS.md)); each
  calculator's menu name is its `h1`, passed from the root layout so the content module never
  ships to the client.
- **Learn mirrors Tools**: its topic columns, each opened by its library (food with nutrition,
  exercises with training), then the guides in `FEATURED_DOCS` (`lib/docs/featured.ts`, each held
  to both locales by its test, titles from the docs index via the root layout); the glossary and
  the knowledge check are quick links on the closing row, beside "All guides".
- **No "recommended" column: the most used entries are marked** (`popular` on a link, the
  `PopularMark` star, named "Popular" for screen readers, the same in the panels and the drawer):
  the two libraries, the glossary, the knowledge check, and in Tools the landing's live
  calculators: `POPULAR_CALC_IDS` (`lib/calculators/popular.ts`, the one popular list, also the tools index's and a calculator page's badge; ids only so the header never ships the calculator registry).
- **The desktop panel glides, as on stripe.com**: one frame for every section that moves under
  the hovered trigger (kept 1rem off the page edges) while it eases to the next panel's size, the
  next panel sliding in from the side you moved toward, a caret (`Nav.Indicator`) riding along.
  The glide runs only between two open panels (`data-glide`), so a first open lands in place.
  CSS only (`nav-panel`, `nav-caret` in `globals.css`), instant under reduced motion.
- **Public pages only**: the auth screens and `/admin` render no header, footer or search
  corner (`isChromelessPath`); the admin's shell brings its own sidebar
  ([admin guide](../app/admin/AGENTS.md)).
- **Two ways into the ⌘K palette, one per width**, both through `searchTrigger`
  (`components/command/trigger.ts`). Below `lg`, a search icon in the header before the locale
  switch (`SearchButton.tsx`, a 44 px tap area). From `lg` up the bar keeps its room (Spanish
  fills it): a quiet static pill with the shortcut in the top-right corner, just under the header
  (`SearchCorner.tsx`, mounted in the root layout, since a `fixed` child of the blurred header
  would be placed against the header). No ring animation, nothing to collapse.
- **The palette is warm before anyone asks.** `warmCommandPalette` loads its chunk on idle after
  load or when a pointer, focus or touch reaches the button, mounts it closed, and it stays
  mounted. Render it from the loaded module, never through `lazy`/`next/dynamic`: their Suspense
  reveal holds an open back by up to 300 ms. Closing returns focus to whatever opened it.

## Narrow screens and scrollers

- **A `Segmented` keeps every label on one line**: options share the width when they fit,
  otherwise the row scrolls sideways under `ScrollHint`'s fades and the chosen option scrolls clear
  of them. Calculator presets also keep one scrolling line under the fades.
- **A `Select` value truncates** and its list scrolls within the space left.
- **Choice cards and quiz options wrap** (`[overflow-wrap:anywhere]`).
- **Scrollers wrap in `components/ui/ScrollHint.tsx`**: the side nav's phone row, data tables,
  `Segmented`, calculator presets, the admin heatmaps; `axis="y"` for the command list and
  `StickyColumn`. An edge that still has content fades, never an arrow.
- **The fade is a mask on the scroller** (`.scroll-fade`), on only while there is more to see and
  lifted under keyboard focus, so it needs no background colour.
- **A row of choices stays on one line and scrolls** (`scrollbar-none`).
- **A ScrollHint root inside a flex item or an `auto` grid track gets `grid grid-cols-1`**, so the
  row scrolls instead of widening the page.
- **The command palette below `sm`** hangs from the top at full width and keeps its list above
  the on-screen keyboard (it sizes itself to the visual viewport, since `dvh` doesn't shrink for
  the keyboard); its rows are at least 44 px, and its close is a cross on touch, an Esc keycap
  with a keyboard.

## Type

- **Geist Sans for everything meant to be read**: headings, paragraphs, buttons, form labels.
- **JetBrains Mono (`font-mono`) is the machine voice**: nav links, kickers and eyebrows, section
  numbers, numeric values, badges, tab labels, hashes. Never set a paragraph or a button in mono.
- **Long-form copy** (guides, calculator explainers, legal) takes `longform` (1.7 line height,
  break-word, hyphens below `sm` by `<html lang>`) on the text itself, inside a `max-w-measure`
  column: 34rem ≈ 74 Geist characters. Never size it in `ch`: Geist's "0" is 0.66em.
- **Headings balance and paragraphs wrap `pretty`** from the base layer.
- **Reading text and form fields are never under 16px on phones** (iOS zooms into a smaller
  field), and a long-form h1 steps down to `text-3xl`.
- **Shortcuts show only through `ShortcutKeys`** (`components/ui/ShortcutKeys.tsx`): mono keycaps,
  `"mod"` is ⌘ on Apple platforms and Ctrl elsewhere, read after hydration (`useSyncExternalStore`,
  nothing on the server), hidden on touch-only devices (the `touch:` variant in `globals.css`).
  Never write "⌘K" into copy.
