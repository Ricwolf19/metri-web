import "server-only";

import { FIGURES, type Figure } from "@/lib/body/figure";
import { HIDDEN_REGIONS } from "@/lib/body/map";

/**
 * The box the drawn regions fill on the male front (traps to calves, arms
 * out), measured once from the paths with a margin: the hidden head, hands
 * and feet left only empty space around them, which the mock's small figure
 * cannot spare.
 */
const DRAWN_BOX = "116 270 497 972";

/**
 * The figure the phone mocks' body map draws (`MetricsScreen`): the app's
 * male front, without the regions no exercise trains (head, hands, feet…),
 * which the app hides too, framed on what is left. A page passes it down as
 * a prop, so the path data stays out of the client bundle like the account
 * map's.
 */
export const tourFigure = (): Figure => ({
  viewBox: DRAWN_BOX,
  regions: FIGURES.male_front.regions.filter(
    (r) => !HIDDEN_REGIONS.includes(r.slug),
  ),
});
