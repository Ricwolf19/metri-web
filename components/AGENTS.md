# Interface conventions (`components`)

What the interface promises everywhere, and the component that keeps each promise; its props and
numbers are in its file. Repo-wide rules: [root](../AGENTS.md). The landing and the app phones have
[their own guide](marketing/AGENTS.md).

## Motion

- **Above the fold is CSS-only** (`animate-rise`), so it paints before hydration. Below it, `Reveal`
  inside a `MotionProvider`, animating with `m`: `LazyMotion` is `strict`, so the full `motion`
  component throws.
- **Everything that opens animates in and out in CSS**, about 0.2 s, on transform and opacity, and
  instantly under reduced motion: site chrome sits outside any `MotionProvider`. Radix surfaces take
  `animate-pop` or `animate-fade`; a `<details>` is `Disclosure`.
- **Behind a centred object use `.glow-orb`**: `.glow-brand` shows a hard edge when its box starts
  inside the viewport.

## Loading and layout stability

- **Loading shows the page's own layout in grey** (`components/skeletons`), for every `loading.tsx`
  and Suspense fallback. A waiting button is `Button loading`.
- **The footer stays out of the way**: `main` is at least a screen tall, a flow whose height changes
  sits in `Stage`, a page with little to say in `CenteredScreen`.
- **Section pages open with `PageHero`**; every side navigation is `ui/SideNav.tsx`.

## Step flows (the knowledge check, the roadmap)

- **The intro is the Suspense fallback**, so the HTML carries the real page. Its entrance rises on
  a wrapper outside the Suspense, or the swap replays it.
- **Controls stay on top** in `FlowBar`, rendered on every step and disabled rather than hidden, so
  the buttons never move.
- **A new step reads from its top**: call `rewindFlow`.

## Site menu and search

- **One model**, `layout/site-nav.ts`, draws the desktop panels and the phone drawer. Public pages
  only (`isChromelessPath`).
- **Most-used entries are marked, never listed apart**; `POPULAR_CALC_IDS` is the one popular list.
- **Pass menu titles from the root layout**, so no content module ships to the client.
- **The ⌘K palette renders from its warmed module** (`warmCommandPalette`), never through `lazy` or
  `next/dynamic`: their Suspense reveal holds an open back by up to 300 ms.

## Narrow screens

- **A row of choices stays on one line and scrolls**; a `Select` value truncates; choice cards wrap.
- **Every scroller is wrapped in `ScrollHint`**: an edge fades while it hides content, never an
  arrow. Its root inside a flex item or an `auto` grid track needs `grid grid-cols-1`, or the row
  widens the page.
- **Reading text and form fields are at least 16px on phones**: iOS zooms into a smaller field.
- **`dvh` ignores the on-screen keyboard**: size to the visual viewport, as the palette does.

## Type

- **Geist Sans for everything meant to be read**, buttons and labels included. **`font-mono` is the
  machine voice**: nav links, kickers, numbers, badges, tab labels, hashes.
- **Long-form copy takes `longform` inside a `max-w-measure` column**; never size it in `ch`, since
  Geist's "0" is 0.66em.
- **Shortcuts show through `ShortcutKeys`**, so copy never spells "⌘K".
