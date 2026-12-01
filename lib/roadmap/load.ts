import "server-only";

import type { CalcFacts } from "@/lib/calculators/prefill";
import { readCalcFacts } from "@/lib/calculators/read-facts";
import { event } from "@/lib/log/logger";
import type { RoadmapState } from "@/lib/roadmap/state";
import { readRoadmap } from "@/lib/roadmap/store";

export type RoadmapLoad =
  | { signedIn: false }
  | {
      signedIn: true;
      roadmap: RoadmapState | null;
      /** The stored plan couldn't be read: never treat that as "none", or
       * the next save would overwrite it. */
      readFailed: boolean;
      /** Seeds the diagnostic (sex, body fat, weight) when starting over. */
      facts: CalcFacts | null;
    };

/**
 * Everything the roadmap page needs for a signed-in account, in one read:
 * the stored roadmap and the facts that prefill the diagnostic. Served by
 * `GET /api/me/roadmap` and read from the client, so the page itself stays
 * static, like the calculators. Server-only: callers pass the session's id.
 */
export const loadRoadmap = async (userId: string): Promise<RoadmapLoad> => {
  const [read, facts] = await Promise.all([
    readRoadmap(userId).then(
      (roadmap) => ({ roadmap, readFailed: false }),
      (error) => {
        event.warn("roadmap.read-failed", { userId, error });
        return { roadmap: null, readFailed: true };
      },
    ),
    readCalcFacts(userId).catch(() => null),
  ]);
  return { signedIn: true, ...read, facts };
};
