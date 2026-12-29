import { afterEach, describe, expect, it, vi } from "vitest";

import {
  applyFactsToValues,
  type CalcFacts,
  CALC_FACTS_PATH,
  loadPrefillFacts,
} from "./prefill";
import { CALCULATORS } from "./registry";
import { hasUrlState, readValues } from "./share";

/**
 * The calculator's prefill as the page runs it on load (Sentry METRI-WEB-B:
 * the old server action fired for every visitor and its failure surfaced as
 * an unhandled rejection). Nothing is requested for a visitor or a URL that
 * carries its own state, and a failed read resolves to null, which the
 * calculator takes as "leave the form as it is".
 */

const FACTS: CalcFacts = {
  sex: "female",
  age: 34,
  heightCm: 165,
  weightKg: 70,
  bodyFatPct: 26,
  activity: "moderate",
  bmrFormula: "katch",
  maintenanceKcal: 2100,
  restingHr: 58,
  waistCm: 74,
  neckCm: 32,
  hipsCm: 98,
  goal: "maintain",
  targetWeightKg: null,
  rateKgPerWeek: null,
  unitsPreference: "kg",
};

const stubFetch = (impl: () => Promise<Response>) => {
  const fetchMock = vi.fn<typeof fetch>(impl);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("loadPrefillFacts", () => {
  it("never sends a request for a signed-out visitor", async () => {
    const fetchMock = stubFetch(async () => Response.json(FACTS));
    await expect(
      loadPrefillFacts({ signedIn: false, urlHasState: false }),
    ).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("never sends a request when the URL carries a shared or edited state", async () => {
    const fetchMock = stubFetch(async () => Response.json(FACTS));
    await expect(
      loadPrefillFacts({ signedIn: true, urlHasState: true }),
    ).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reads the account's facts with a GET for a signed-in fresh visit", async () => {
    const fetchMock = stubFetch(async () => Response.json(FACTS));
    await expect(
      loadPrefillFacts({ signedIn: true, urlHasState: false }),
    ).resolves.toEqual(FACTS);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(CALC_FACTS_PATH);
  });

  it("resolves to null, never a rejection, when the read fails", async () => {
    stubFetch(async () => new Response("Method Not Allowed", { status: 405 }));
    await expect(
      loadPrefillFacts({ signedIn: true, urlHasState: false }),
    ).resolves.toBeNull();

    stubFetch(async () => {
      throw new TypeError("Load failed");
    });
    await expect(
      loadPrefillFacts({ signedIn: true, urlHasState: false }),
    ).resolves.toBeNull();
  });
});

describe("applyFactsToValues", () => {
  it("opens FFMI on the account's own sex, so a woman reads women's ranges", () => {
    const config = CALCULATORS.ffmi;
    const { values } = applyFactsToValues(
      config,
      readValues(config, () => null),
      FACTS,
    );
    expect(values).toEqual({
      sex: "female",
      weight: 70,
      height: 165,
      bodyFat: 26,
    });
  });
});

describe("hasUrlState", () => {
  const config = CALCULATORS.heartrate;
  const params = (query: string) => {
    const search = new URLSearchParams(query);
    return (key: string) => search.get(key);
  };

  it("is false for a bare link or one with only foreign params", () => {
    expect(hasUrlState(config, params(""))).toBe(false);
    expect(hasUrlState(config, params("utm_source=x&ref=y"))).toBe(false);
  });

  it("is true for a field, a compare flag or a packed B set", () => {
    const field = config.fields[0]?.name ?? "age";
    expect(hasUrlState(config, params(`${field}=40`))).toBe(true);
    expect(hasUrlState(config, params("compare=1"))).toBe(true);
    expect(hasUrlState(config, params(`b=${field}:40`))).toBe(true);
  });
});
