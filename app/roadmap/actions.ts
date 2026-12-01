"use server";

import { getSession } from "@/lib/auth/session";
import { event } from "@/lib/log/logger";
import { parseRoadmap } from "@/lib/roadmap/state";
import { writeRoadmap } from "@/lib/roadmap/store";

// The page's read on load is `GET /api/me/roadmap` (`lib/roadmap/load.ts`),
// not an action: actions are for a person's clicks (`lib/account/read-own.ts`).

export type SaveRoadmapResult =
  | { ok: true }
  | { ok: false; reason: "unauthenticated" | "invalid" | "failed" };

/** Store the whole roadmap for the signed-in account. The state is parsed
 * again here: the client is only a browser. */
export const saveRoadmap = async (
  input: unknown,
): Promise<SaveRoadmapResult> => {
  const session = await getSession();
  if (!session) return { ok: false, reason: "unauthenticated" };
  const state = parseRoadmap(input);
  if (!state) return { ok: false, reason: "invalid" };
  try {
    await writeRoadmap(session.user.id, state);
    return { ok: true };
  } catch (error) {
    event.warn("roadmap.save-failed", { userId: session.user.id, error });
    return { ok: false, reason: "failed" };
  }
};
