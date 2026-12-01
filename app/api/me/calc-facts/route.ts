import { serveOwn } from "@/lib/account/serve-own";
import { readCalcFacts } from "@/lib/calculators/read-facts";

/**
 * What we know about the signed-in account, to seed calculator inputs
 * (`loadPrefillFacts`): null for a visitor. Read by the browser on load so
 * the calculator pages stay statically generated.
 */
export const GET = serveOwn(readCalcFacts, null);
