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
- **The app runs the same prefill** (app `src/features/calculators/facts.ts`, `PREFILL` 1:1).
  An active cut OR bulk seeds the deficit calculator with its planned end weight (start + rate ×
  weeks) and its weekly rate, which that calculator reads as a deficit or a surplus; a maintain or
  recomp phase leaves both to the last saved deficit run. The app led with the bulk (2026-12-02)
  and this side mirrors it: change one, change both. The goal weight and the rate seed TOGETHER or
  not at all (`SEED_TOGETHER` in `prefill.ts`, the app's too): a bulk slower than the rate field's
  minimum (an advanced lifter's 0.07 kg a week) would otherwise land its end weight beside the
  default 0.5 and quote a made-up surplus. Two deliberate differences: the app reads weight and body
  fat from the profile first (there the profile takes "Save to my profile" and is never older than
  the logs), where this side puts a synced reading first; and this side snaps a seeded number to
  the field's step (its slider lives on that grid, so a 0.25 kg rate opens on 0.3) where the app
  keeps the fact as it is (its field takes any value in range).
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
- If the app has it, the same math and config there. If it doesn't, list it in `WEB_ONLY_CALCS`
  (`lib/calculators/groups.ts`): the app phones' Guides & tools draw only `APP_CALC_IDS`, and the
  app's docs generator skips any id its own `isCalcId` doesn't know.

## Web-only

- **The unit converter (`units`)** is this site's alone: mass and volume by their legal
  definitions (`AMOUNT_UNITS` in `lib/calculations/units.ts`), mass ↔ volume read as water and
  said so. The app has the lb ↔ kg converter, which stays mirrored; bring `units` to the app with
  the same factors if it ever gets one.
