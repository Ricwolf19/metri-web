import { serveOwn } from "@/lib/account/serve-own";
import { loadRoadmap } from "@/lib/roadmap/load";

/**
 * The signed-in account's roadmap and the facts that seed its diagnostic
 * (`RoadmapSession`); `{ signedIn: false }` when the session is gone. Read by
 * the browser on load so the roadmap page stays static.
 */
export const GET = serveOwn(loadRoadmap, { signedIn: false });
