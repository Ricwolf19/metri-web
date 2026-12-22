# Calculators (`lib/calculators`, `lib/calculations`, `components/calculators`)

Repo-wide rules: [root](../../AGENTS.md).

## Mirrored with the app

The math, the configs (fields, ranges, hints, notes), the plate racks and the prefill are the
app's 1:1 ([contracts](../../docs/two-repos.md#contracts)): change one, change both, or the two
quote different numbers for the same body. The app's `parity.test.ts` holds the configs.

**The prefill differs in two places on purpose**: here a synced reading beats the profile and a
seeded number snaps to the field's step (the slider lives on that grid); the app reads the profile
first and keeps the number as it is. Web-only extras, such as the landing's quick values, stay out
of the configs. The unit converter (`units`) is this site's alone.

## Behaviour

- **A field the formula ignores declares `usedWhen`** and renders disabled with its reason, never as
  an error.
- **Share, Save and Compare sit at the top** with fixed-width labels (`StableLabel`), so nothing
  moves while inputs change.
- **Prefill lands only on a fresh visit**, and an edit made before it arrives wins.
- **`saveCalculation` requires a session**: anonymous usage goes to PostHog, never to
  `calculation_log`.

## A new calculator

Done when it has: its id and EN/ES paths in `ROUTES` and `CALC_IDS`; its config in the registry;
its group in `CALC_GROUPS`; its Open Graph card; and either the same math and config in the app or a
place in `WEB_ONLY_CALCS`. The tests in `lib/calculators` and `lib/og` name whichever is missing.
