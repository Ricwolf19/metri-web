# Calculators (`lib/calculators`, `lib/calculations`) — agent guide

The calculators: their math, configs, inputs, prefill and saving, and what the app mirrors.
Repo-wide rules: [root `AGENTS.md`](../../AGENTS.md). UI pieces live in `components/calculators`.

## Mirrored with the app

- **`lib/calculations` is mirrored 1:1 in the app** (app `src/features/calculators/math`): change
  one, change both, or the two apps quote different numbers for the same body. The same rule as
  the sync contract. `lib/calculations/energy.test.ts` and `strength.test.ts` guard this side.
- **The plate calculator's racks** (`PLATE_SETS` in `lib/calculations/strength.ts`, kg and lb)
  come from the app's training `src/features/training/plate-math.ts`: lb gyms load lb plates.
- **The configs match too**: `lib/calculators/configs` ↔ app `src/features/calculators/configs`
  (the same fields, ranges, quick values, hints and notes, held by app
  `src/features/calculators/parity.test.ts`), by the ids in `CALC_IDS` (`lib/i18n/routes.ts`).
  The app groups them as `CALC_GROUPS` does (app `TOOL_GROUPS`,
  `src/features/explore/topics.ts`).

## Inputs

- **A field a formula ignores declares `usedWhen`** (`lib/calculators/types.ts`; TDEE body fat is
  Katch-McArdle only, Navy hip is women only) and renders disabled with its reason, never as an
  error.
- **Share / Save / Compare sit at the top** with fixed-width labels (`StableLabel`), so nothing
  above the inputs moves while they change.
- **Live calculators are not forms**: their state is the URL.

## Prefill (signed in)

- `PREFILL` (field → fact, `lib/calculators/prefill.ts`) over `buildCalcFacts`
  (`lib/calculators/facts.ts`): a synced reading beats the profile, the profile beats the user's
  last saved calculation, and a fact only lands if the field accepts it.
- It is read on load (`loadPrefillFacts` → `GET /api/me/calc-facts`, a page-load read: root,
  Data and accounts), only on a fresh visit, and an edit made before it lands wins.

## Saving

- **`saveCalculation` requires a session**: no anonymous rows in `calculation_log`; aggregate
  usage goes to PostHog, not the DB.

## A new calculator

- Its id and EN/ES paths in `ROUTES` and `CALC_IDS` (`lib/i18n/routes.ts`); the app's docs
  generator reads both.
- Its config in `lib/calculators/configs` and the registry (`lib/calculators/registry.ts`).
- Its menu group in `CALC_GROUPS` (`lib/calculators/groups.ts`; `groups.test.ts` lists every
  calculator exactly once). Its menu name is its `h1`, passed from the root layout so the content
  module never ships to the client.
- Its Open Graph card (`calcCard`; `lib/og/cards.test.ts` holds every calculator to one in both
  languages).
- If the app has it, the same math and config there.
