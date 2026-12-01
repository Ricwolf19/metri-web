import "server-only";

import { BEHAVIOR_EXPLAINERS } from "./behavior";
import { ERRORS_EXPLAINERS } from "./errors";
import { HEATMAPS_EXPLAINERS } from "./heatmaps";
import { OVERVIEW_EXPLAINERS } from "./overview";
import { SEARCH_EXPLAINERS } from "./search";
import { TRAFFIC_EXPLAINERS } from "./traffic";
import type { Explainer } from "./types";

/**
 * What every admin card and headline number means, in plain words: the copy
 * behind each ⓘ on /admin (Overview and every analytics tab). One entry per
 * card or metric, keyed by a stable id the card names (`info="…"`), one file
 * per page.
 *
 * Server-only: `InfoTitle` (`components/admin/InfoTitle.tsx`, under every
 * `Card`, `SourceCard` and `StatGrid`) resolves an entry on the server and passes
 * its strings to the client `InfoHint`, so the registry is never bundled
 * whole into the browser.
 *
 * The rule: "How it's calculated" says what OUR reader really computes (the
 * HogQL, the GA4 metric, the Search Console query, the Sentry endpoint, the
 * window and its clock, what is left out). Change a reader or a window and
 * change its entry in the same commit. `explainers.test.ts` holds every entry
 * to the shape and length rules; `components/admin/explainers-usage.test.ts`
 * holds every card to an entry and every entry to a card.
 */
export const ADMIN_EXPLAINERS = {
  ...OVERVIEW_EXPLAINERS,
  ...BEHAVIOR_EXPLAINERS,
  ...HEATMAPS_EXPLAINERS,
  ...TRAFFIC_EXPLAINERS,
  ...SEARCH_EXPLAINERS,
  ...ERRORS_EXPLAINERS,
} as const satisfies Record<string, Explainer>;

export type ExplainerId = keyof typeof ADMIN_EXPLAINERS;

export const EXPLAINER_IDS = Object.keys(ADMIN_EXPLAINERS) as ExplainerId[];

export type { Explainer } from "./types";
