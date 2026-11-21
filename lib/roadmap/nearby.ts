import type { NearbyPlace } from "@/lib/nearby";

import type { Answers } from "./diagnostic";

/**
 * The places the plan card points to (`NearbyLinks`): a dietitian always, and
 * first when `caution` is set, since that answer's reason already says to check
 * the plan with one; a gym only for someone not yet training consistently, who
 * may still need one. Never supplement stores: the plan doesn't call for any.
 */
export const nearbyFor = (answers: Answers): NearbyPlace[] => {
  const gym: NearbyPlace[] =
    answers.trainingNow === "consistent" ? [] : ["gym"];
  return answers.caution ? ["nutritionist", ...gym] : [...gym, "nutritionist"];
};
