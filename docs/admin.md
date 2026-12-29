# Admin (`/admin`)

The operator's console, in English only: `app/admin`, `components/admin`, `lib/analytics`,
`lib/social`, `lib/messages` and the `listkit` lists (`lib/lists`), which the account history shares.
Each module's header explains itself; these rules span files.

- **Grids declare `grid-cols-1` below their breakpoint**: an implicit `auto` column grows to its
  widest child and pushes the page past a phone's edge.
- **Changing an analytics query, window or limit changes its explainer**
  (`lib/analytics/explainers`), which tells the operator how the number is computed. No test sees
  that drift.
- **A framing header must let this site frame itself** (`SAMEORIGIN` / `'self'`). None is sent today;
  `DENY` would blank the heatmap preview, an iframe of the live page.

## Messages

Emails the operator writes to accounts go through Resend's sending API, not its Broadcasts
([why](adr/0005-messages-built-here.md)).

- **Opt-in, always**: the published guide (`content/docs/en/metri-web.mdx`) promises that news comes
  only to people who turned it on, so `messageAudience` holds even hand-picked addresses to that.
- **The daily run's hour is written twice**: `vercel.json` sets it, `RUN_TIME`
  (`lib/messages/words.ts`) tells the operator. Change both.
